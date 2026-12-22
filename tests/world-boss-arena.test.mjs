// The shared world boss map: the packets, Maya's server-side behaviour, her
// bar and bonus, and the socket in the battle service.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { WebSocket } from "ws";
import * as P from "../ro-survivors-frontend-2026-12-02/standalone-world-boss-arena-protocol.js";
import { createWorldBossArena, arenaWalkable } from "../server/world-boss-arena.mjs";
import { createWorldBoss } from "../server/world-boss.mjs";
import { createPartyServer } from "../server/party-server.mjs";

const NOON = Date.UTC(2026, 11, 22, 4, 5);
const look = { job: "knight", gender: "m", hair: 1, hairColor: 0, cloth: 0, equip: {} };
const HOME = { x: P.ARENA_HOME[0] * P.ARENA_CELL, y: P.ARENA_HOME[1] * P.ARENA_CELL };

function setup({ cap = 100, maxMaps = 10, firstPool = 90000, random = Math.random } = {}) {
  const clock = { at: NOON };
  const worldBoss = createWorldBoss({ now: () => clock.at, times: "always", minutes: 30, firstPool });
  const arena = createWorldBossArena({ worldBoss, now: () => clock.at, random, cap, maxMaps });
  const enter = (key, name = key) => {
    const client = { texts: [], frames: [], closed: null };
    const result = arena.join({ key, profile: { name, look },
      send: data => typeof data === "string" ? client.texts.push(JSON.parse(data)) : client.frames.push(P.decodeArenaFrame(data)),
      close: reason => { client.closed = reason; if (client.player) arena.leave(client.player); } });
    client.player = result.player; client.error = result.error;
    client.at = (x, y, extra = {}) => arena.input(client.player, { x, y, face: 0, state: 0, hp: 1, points: 0, ...extra });
    client.of = type => client.texts.filter(m => m.t === type);
    return client;
  };
  const run = (ticks, each) => { for (let i = 0; i < ticks; i++) { clock.at += P.ARENA_TICK_MS; each?.(i); arena.tick(); } };
  return { clock, worldBoss, arena, enter, run };
}

test("packets survive a round trip and reject malformed data", () => {
  const rows = [{ slot: 99, x: 5184, y: 4320, face: 7, state: 2, hp: .5 }, { slot: 0, x: 0, y: 9599, face: 0, state: 1, hp: 0 }];
  const data = P.encodeArenaFrame({ x: 5000, y: 4000, bar: .25, share: .5, phase: 3, hidden: true, active: true, target: 99, players: 100, rows });
  assert.equal(data.length, 14 + 2 * 7);
  const frame = P.decodeArenaFrame(data);
  assert.deepEqual([frame.x, frame.y, frame.phase, frame.hidden, frame.active, frame.target, frame.players], [5000, 4000, 3, true, true, 99, 100]);
  assert.ok(Math.abs(frame.bar - .25) < 1e-4 && Math.abs(frame.share - .5) < 1e-4);
  assert.deepEqual(frame.rows.map(({ hp, ...row }) => row), rows.map(({ hp, ...row }) => row));
  assert.equal(P.decodeArenaFrame(data.slice(0, -1)), null);
  // A Node buffer is a window into a larger pool.
  const input = P.decodeArenaInput(Buffer.from(P.encodeArenaInput({ x: 10, y: 20, face: 3, state: 1, hp: 1, points: 123.45 })));
  assert.deepEqual(input, { x: 10, y: 20, face: 3, state: 1, hp: 1, points: 123.4 });
  assert.equal(P.decodeArenaInput(new Uint8Array(11)), null);
  assert.deepEqual(P.validArenaAct(["bash", 5, [1, 2, 99999 % 65536]]), ["bash", 5, [1, 2, 1000]]);
  for (const bad of [["<b>", 1, 0], ["bash", 0, 0], ["bash", 1, [1, 2]], ["bash", 1, "x"], "bash", ["bash", 1, [-1, 0, 0]]]) assert.equal(P.validArenaAct(bad), null);
});

test("the arena's skill table matches Maya's skills in the game", () => {
  const main = readFileSync(new URL("../ro-survivors-frontend-2026-12-02/build/main-B5fPZH1M.js", import.meta.url), "utf8");
  const line = main.split("\n").find(text => /^  maya:\[K\(/.test(text));
  const skills = [...line.matchAll(/K\("[^"]+",(\d+),(\d+),/g)].map(([, cd, range]) => [Number(cd), Number(range)]);
  assert.deepEqual(P.ARENA_SKILLS.map(({ cd, range }) => [cd, range]), skills);
  const gates = [...line.matchAll(/antQueenFrom\((\d)/g)].map(match => Number(match[1]));
  assert.deepEqual(P.ARENA_SKILLS.map(skill => skill.phase).filter(phase => phase > 1), gates);
});

test("a hundred players share one map and the next one opens another", () => {
  const { arena, enter } = setup();
  const crowd = Array.from({ length: 100 }, (_, i) => enter("anon:" + i));
  assert.equal(new Set(crowd.map(c => c.player.slot)).size, 100);
  assert.deepEqual(arena.status(), { cap: 100, maps: 1, players: 100 });
  const extra = enter("anon:extra");
  assert.equal(extra.player.map, 2);
  // A free seat on the busiest map is filled before the quiet one.
  arena.leave(crowd[7].player);
  const late = enter("anon:late");
  assert.deepEqual([late.player.map, late.player.slot], [1, 7]);
  arena.leave(extra.player);
  assert.equal(arena.status().maps, 1);
});

test("the roster stays right when a seat is reused within one tick", () => {
  const { arena, enter, run } = setup();
  const a = enter("anon:a"), b = enter("anon:b"), names = client => {
    const map = new Map();
    for (const m of client.texts) {
      for (const [slot, name] of m.players ?? m.p ?? []) map.set(slot, name);
      for (const slot of m.s ?? []) map.delete(slot);
    }
    return [...map.values()].sort();
  };
  run(1);
  arena.leave(b.player);
  const c = enter("anon:c"), d = enter("anon:d");
  arena.leave(c.player);
  const e = enter("anon:e");
  run(1);
  assert.deepEqual(names(a), ["anon:d", "anon:e"]);
  assert.deepEqual(names(d), ["anon:a", "anon:e"]);
  assert.deepEqual(names(e), ["anon:a", "anon:d"]);
  assert.ok(!JSON.stringify(e.texts).includes('"key"'), "player keys are never shared");
});

test("Maya chases inside her chamber, casts for everyone, and ignores the dead", () => {
  const { enter, run, arena } = setup();
  const a = enter("anon:a"), b = enter("anon:b");
  const spot = { x: HOME.x - 500, y: HOME.y + 60 };
  assert.ok(arenaWalkable(spot.x, spot.y));
  run(100, () => { a.at(spot.x, spot.y); b.at(spot.x + 10, spot.y, { state: P.ARENA_DEAD }); });
  const last = a.frames.at(-1);
  assert.equal(last.target, a.player.slot);
  assert.ok(Math.hypot(last.x - spot.x, last.y - spot.y) < 300, "she walked to the living player");
  const casts = a.of("cast");
  assert.ok(casts.length >= 3);
  assert.deepEqual(casts, b.of("cast"), "everyone sees the same casts");
  assert.ok(casts.every(c => c.i < 4 && c.to[0] === a.player.slot), "no eggs or charge in phase one");
  assert.ok(arenaWalkable(108 * 32, 156 * 32));
  // Far down a tunnel nobody can pull her out.
  run(100, () => { a.at(108 * 32, 156 * 32); b.at(108 * 32, 156 * 32, { state: P.ARENA_DEAD }); });
  const { maya } = arena.maps.get(1);
  assert.equal(a.frames.at(-1).target, P.ARENA_NO_TARGET);
  assert.ok(Math.hypot(maya.x - HOME.x, maya.y - HOME.y) < 40, "she went home");
});

test("a crowd draws several tremors at once", () => {
  const { enter, run } = setup();
  const crowd = Array.from({ length: 60 }, (_, i) => enter("anon:" + i));
  run(150, () => crowd.forEach((c, i) => c.at(HOME.x - 200 + i * 4, HOME.y + 40)));
  const tremors = crowd[0].of("cast").filter(c => c.i === 1);
  assert.ok(tremors.length && tremors.every(c => c.to.length === 5 && new Set(c.to).size === 5));
});

test("her bar scales with the fighters and pays each one a fifth of their part", () => {
  const { clock, arena, enter, run } = setup();
  const a = enter("anon:a"), b = enter("anon:b"), idle = enter("anon:idle");
  let points = 0;
  const step = () => { points += 25; a.at(HOME.x, HOME.y + 60, { points }); b.at(HOME.x, HOME.y + 60, { points: points / 5 }); idle.at(HOME.x, HOME.y + 60); };
  run(1, step);
  while (!a.of("burrow").length && clock.at < NOON + 60000) run(1, step);
  const [first] = a.of("burrow"), [second] = b.of("burrow");
  // Two fighters: a bar of about two thousand points between them.
  const total = (first.bonus + second.bonus) / P.ARENA_BONUS_SHARE;
  assert.ok(Math.abs(total - 2000) < 60, String(total));
  assert.ok(Math.abs(first.bonus / second.bonus - 5) < .2);
  assert.equal(idle.of("burrow")[0].bonus, 0);
  run(1);
  assert.equal(a.frames.at(-1).hidden, true);
  assert.equal(a.frames.at(-1).bar, 1);
  run(12, step);
  assert.equal(a.frames.at(-1).hidden, false);
  // Impossible damage cannot empty the bar in one packet.
  const before = arena.maps.get(1).maya.bar;
  a.at(HOME.x, HOME.y + 60, { points: 1e6 });
  assert.ok(before - arena.maps.get(1).maya.bar <= .31);
});

test("phases follow the shared pool, and the end reaches everyone once", () => {
  const { clock, worldBoss, arena, enter, run } = setup({ firstPool: 3000 });
  const a = enter("anon:a");
  const report = (seq, points) => worldBoss.report({ key: "anon:a", name: "a", job: "knight", run: "run-0001", seq, points });
  let seq = 0;
  const pool = worldBoss.view().event.max;
  while (worldBoss.view().event.share > .3) { clock.at += 2000; report(++seq, 1e6); }
  run(6, () => a.at(HOME.x, HOME.y + 60));
  assert.equal(a.frames.at(-1).phase, 3);
  assert.ok(pool > 0);
  while (worldBoss.view().active) { clock.at += 2000; report(++seq, 1e6); }
  run(10, () => a.at(HOME.x, HOME.y + 60));
  assert.deepEqual(a.of("event"), [{ t: "event", result: "defeated" }]);
  assert.equal(enter("anon:b").error, "closed");
  assert.equal(a.closed, null);
  run(320, () => a.closed ?? a.at(HOME.x, HOME.y + 60));
  assert.equal(a.closed, "ended");
  assert.equal(arena.status().maps, 0);
});

test("nearby players update on every tick and distant ones twice a second", () => {
  const { enter, run } = setup();
  const a = enter("anon:a"), near = enter("anon:near"), far = enter("anon:far");
  const spots = [];
  for (let y = 0; y < 300 && spots.length < 4; y++) for (let x = 0; x < 300 && spots.length < 4; x++)
    if (arenaWalkable(x * 32, y * 32) && Math.hypot(x * 32 - HOME.x, y * 32 - HOME.y) > P.ARENA_NEAR_RANGE + 200) spots.push([x * 32, y * 32]);
  let i = 0;
  const move = () => { i++; a.at(HOME.x, HOME.y + 60); near.at(HOME.x + i % 20, HOME.y + 60); far.at(...spots[i % 4]); };
  run(10, move);
  a.frames.length = 0;
  run(20, move);
  const seen = slot => a.frames.filter(f => f.rows.some(r => r.slot === slot)).length;
  assert.equal(seen(near.player.slot), 20);
  assert.equal(seen(far.player.slot), 4);
});

test("the battle service serves the arena, replaces a second tab, and refuses bad hellos", async t => {
  const worldBoss = createWorldBoss({ times: "always", minutes: 60 });
  const service = createPartyServer({ worldBoss, worldBossArena: createWorldBossArena({ worldBoss }) });
  const url = await service.listen();
  t.after(() => service.close());
  const view = await fetch(url + "/world-boss").then(r => r.json());
  assert.deepEqual(view.arena, { cap: 100, maps: 0, players: 0 });
  const open = hello => new Promise((resolve, reject) => {
    const ws = new WebSocket(url.replace("http", "ws") + "/world-boss/socket", { origin: "http://localhost:1" });
    const client = { ws, texts: [], frames: 0, closed: new Promise(done => ws.on("close", (code, reason) => done(String(reason)))) };
    ws.on("open", () => ws.send(JSON.stringify(hello)));
    ws.on("message", (raw, binary) => {
      if (binary) { client.frames++; return; }
      const m = JSON.parse(raw); client.texts.push(m); if (m.t === "welcome" || m.t === "error") resolve(client);
    });
    ws.on("error", reject);
  });
  const hello = (id, name) => ({ t: "hello", v: P.ARENA_PROTOCOL, kind: "anon", id, profile: { name, look } });
  const id = "a".repeat(20);
  const first = await open(hello(id, "First"));
  assert.equal(first.texts[0].me, 0);
  first.ws.send(P.encodeArenaInput({ ...HOME, face: 0, state: 0, hp: 1, points: 0 }));
  const second = await open(hello("b".repeat(20), "Second"));
  second.ws.send(P.encodeArenaInput({ ...HOME, face: 0, state: 0, hp: 1, points: 0 }));
  first.ws.send(JSON.stringify({ t: "acts", a: [["bash", 5, "m"]] }));
  await new Promise(resolve => setTimeout(resolve, 900));
  assert.ok(first.frames > 4);
  first.ws.send(JSON.stringify({ t: "acts", a: [["bash", 5, "m"]] }));
  await new Promise(resolve => setTimeout(resolve, 300));
  assert.deepEqual(second.texts.find(m => m.t === "acts")?.a, [[0, "bash", 5, "m"]]);
  const again = await open(hello(id, "First"));
  assert.equal(await first.closed, "replaced");
  assert.equal(service && (await fetch(url + "/health").then(r => r.json())).worldBossArena.players, 2);
  for (const [bad, error] of [[{ ...hello(id, "x"), v: 9 }, "version"], [hello("short", "Name"), "bad_request"], [hello("c".repeat(20), "<b>"), "bad_request"]])
    assert.equal((await open(bad)).texts[0].error, error);
  again.ws.close(); second.ws.close();
});

test("a burst after a network stall keeps the seat, a flood does not", async t => {
  const worldBoss = createWorldBoss({ times: "always", minutes: 60 });
  const service = createPartyServer({ worldBoss, worldBossArena: createWorldBossArena({ worldBoss }) });
  const url = await service.listen();
  t.after(() => service.close());
  const ws = new WebSocket(url.replace("http", "ws") + "/world-boss/socket", { origin: "http://localhost:1" });
  const closed = new Promise(done => ws.on("close", (code, reason) => done(String(reason))));
  await new Promise(resolve => {
    ws.on("open", () => ws.send(JSON.stringify({ t: "hello", v: P.ARENA_PROTOCOL, kind: "anon", id: "a".repeat(20), profile: { name: "First", look } })));
    ws.on("message", (raw, binary) => { if (!binary && JSON.parse(raw).t === "welcome") resolve(); });
  });
  const input = P.encodeArenaInput({ ...HOME, face: 0, state: 0, hp: 1, points: 0 });
  const players = () => fetch(url + "/health").then(r => r.json()).then(v => v.worldBossArena.players);
  // Twenty seconds of a player's messages at once: ten inputs and three skill lists a second.
  for (let i = 0; i < 20; i++) {
    for (let k = 0; k < 10; k++) ws.send(input);
    for (let k = 0; k < 3; k++) ws.send(JSON.stringify({ t: "acts", a: [["bash", 5, "m"]] }));
  }
  await new Promise(resolve => setTimeout(resolve, 300));
  assert.equal(ws.readyState, WebSocket.OPEN);
  assert.equal(await players(), 1);
  for (let i = 0; i < 1000; i++) ws.send(input);
  assert.equal(await closed, "rate");
  assert.equal(await players(), 0);
});
