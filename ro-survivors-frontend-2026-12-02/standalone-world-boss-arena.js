// The shared world boss map in the browser: everyone's Maya moves, casts and
// burrows as the battle service says (server/world-boss-arena.mjs), and the
// other players appear around her. Small monsters, loot and level-ups stay
// personal, and damage still counts through the normal hunt reports. Without a
// connection the player simply goes on against their own copy of the queen.
import {
  ARENA_PROTOCOL, ARENA_NEAR, ARENA_INPUT_MS, ARENA_IDLE_INPUT_MS, ARENA_MAX_ACTS, ARENA_SKILLS, ARENA_ALIVE, ARENA_DEAD, ARENA_BUSY,
  decodeArenaFrame, encodeArenaInput,
} from "./standalone-world-boss-arena-protocol.js";
import { WORLD_BOSS_PACE } from "./standalone-world-boss-protocol.js";

export const ARENA_TOUCH_AVATARS = 15;
const STALE_MS = 5000, ACTS_MS = 200, PICK_MS = 500, TREMOR_VIEW = 1000, MAYA_NID = 1;
// After these the service would only refuse again.
const FINAL = new Set(["replaced", "version", "closed", "ended", "full", "unauthorized", "bad_request"]);

export function worldBossArenaUrl(endpoint) {
  try {
    const url = new URL(endpoint);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    url.pathname += "/socket";
    return url.href;
  } catch { return null; }
}

// The service checks names like a party does.
export function arenaName(name) {
  const clean = String(name ?? "").replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 16).trim();
  return clean.length >= 2 ? clean : "Hunter " + clean;
}

// native: the game's own avatars, labels and boss casts (build/main).
export function mountWorldBossArena({ game: g, boss, run, endpoint, look, native, touch = false, WebSocketImpl = globalThis.WebSocket, clock = () => performance.now() }) {
  const people = new Map(), byNid = new Map([[MAYA_NID, boss]]), limit = touch ? ARENA_TOUCH_AVATARS : ARENA_NEAR;
  const url = worldBossArenaUrl(endpoint);
  let ws = null, me = null, destroyed = false, final = false, failures = 0, retry = 0, placed = false;
  let frame = null, frameAt = -Infinity, points = 0, acts = [], actsAt = -Infinity, sentAt = -Infinity, sentKey = "", pickedAt = -Infinity;
  let burrows = [], phasesDone = 0;
  boss.nid = MAYA_NID;

  const live = () => !destroyed && me !== null && frame?.active === true && clock() - frameAt < STALE_MS;
  const status = () => live() ? "live" : final || destroyed ? "off" : me === null && !failures ? "joining" : "lost";

  function forget(person) {
    person.avatar?.destroy(); person.label?.remove();
    person.avatar = person.label = null;
  }
  function clear() { for (const person of people.values()) forget(person); people.clear(); }
  function meet([slot, name, look]) {
    if (slot === me) return;
    const old = people.get(slot);
    if (old) forget(old);
    people.set(slot, { slot, name, look, x: 0, y: 0, face: 0, state: ARENA_ALIVE, hp: 1, seen: false, avatar: null, label: null });
  }

  function connect() {
    if (destroyed || final || !url) return;
    let socket;
    try { socket = new WebSocketImpl(url); } catch { return again(); }
    ws = socket;
    socket.binaryType = "arraybuffer";
    socket.onopen = () => socket.send(JSON.stringify({ t: "hello", v: ARENA_PROTOCOL, kind: "anon", id: run.pid, profile: { name: arenaName(run.name), look } }));
    socket.onmessage = event => {
      if (ws !== socket || destroyed) return;
      if (typeof event.data !== "string") { const next = decodeArenaFrame(event.data); if (next) receiveFrame(next); return; }
      let message; try { message = JSON.parse(event.data); } catch { return; }
      receive(message);
    };
    socket.onclose = event => {
      if (ws !== socket) return;
      ws = null; me = null; frame = null; clear();
      if (FINAL.has(event.reason)) final = true;
      again();
    };
  }
  function again() {
    if (destroyed || final) return;
    failures++;
    clearTimeout(retry);
    retry = setTimeout(connect, Math.min(15000, 1000 * 2 ** (failures - 1)) * (.75 + Math.random() * .5));
  }

  function receive(message) {
    if (message.t === "welcome") {
      clear(); me = message.me; failures = 0; sentKey = ""; run.arenaMap = message.map;
      message.players.forEach(meet);
      phasesDone = g.bossBrains.get(boss)?.phase ?? phasesDone;
      if (!placed) { placed = true; spread(); }
    } else if (me === null) return;
    else if (message.t === "join") message.p.forEach(meet);
    else if (message.t === "leave") for (const slot of message.s) { const person = people.get(slot); if (person) { forget(person); people.delete(slot); } }
    else if (message.t === "cast") cast(message);
    else if (message.t === "burrow") burrows.push(message.bonus);
    else if (message.t === "acts") for (const [slot, ...act] of message.a) show(people.get(slot), act);
    // Everyone hears the end at the same moment, not at their next report.
    else if (message.t === "event") run.flush();
  }

  // A hundred players start on the same cell. Step aside before the fight.
  function spread() {
    if (g.time > 5 || g.player.dead) return;
    const angle = Math.random() * Math.PI * 2, distance = 60 + Math.random() * 260;
    const x = g.player.x + Math.cos(angle) * distance, y = g.player.y + Math.sin(angle) * distance * .7;
    if (!g.walk?.walkable(x, y) || !g.walk.lineClear(g.player.x, g.player.y, x, y)) return;
    g.player.x = x; g.player.y = y; g.movePath = null;
    g.walk.updateFlow(x, y); g.updateCamera();
  }

  function receiveFrame(next) {
    const at = clock(), secs = (at - frameAt) / 1000;
    // Speeds in game seconds, like the party host's.
    const steady = frame && secs > .03 && secs < .5 && Math.hypot(next.x - frame.x, next.y - frame.y) < 120;
    boss.netVx = steady ? (next.x - frame.x) / secs / WORLD_BOSS_PACE : 0;
    boss.netVy = steady ? (next.y - frame.y) / secs / WORLD_BOSS_PACE : 0;
    boss.netX = next.x; boss.netY = next.y; boss.netAge = 0; boss.netMine = false;
    const moved = frame?.bar !== next.bar;
    frame = next; frameAt = at;
    // The others hurt her too, so her bar moves without this player's hits.
    if (moved && !boss.dead && !boss.removed) g.events.onBosses(g.bosses);
    for (const row of next.rows) {
      const person = people.get(row.slot);
      if (!person) continue;
      Object.assign(person, row, { seen: true });
      person.avatar?.push(row.x, row.y, row.face);
    }
  }

  const spot = slot => {
    if (slot === me) return () => g.player;
    const person = people.get(slot), last = person ? { x: person.x, y: person.y } : { x: boss.x, y: boss.y };
    return () => people.get(slot) === person && person ? person : last;
  };
  // Choosing a card does not stop the fight. Only a pause or a hidden tab does.
  const active = () => g.state === "playing" || g.state === "levelup";
  const watching = () => active() && !boss.dead && !boss.removed && !(boss.hiddenUntil > g.time);
  function cast({ i, seed, x, y, to }) {
    // Nothing can land on a player who has paused or finished.
    if (!watching() || !ARENA_SKILLS[i]) return;
    boss.x = boss.netX = x; boss.y = boss.netY = y; boss.netVx = boss.netVy = 0;
    const spread = ARENA_SKILLS[i].spread;
    to.forEach((slot, n) => {
      const aim = spot(slot);
      if (n && (!spread || Math.hypot(aim().x - g.player.x, aim().y - g.player.y) > TREMOR_VIEW)) return;
      native.cast(boss, i, seed + n, aim);
    });
  }
  function show(person, [skill, level, shot]) {
    const player = person?.avatar?.player;
    if (!player || player.dead || person.state !== ARENA_ALIVE || !active()) return;
    player.attack();
    if (shot === 0 || !native.room()) return;
    person.avatar.cast([skill, level, shot === "m" ? { e: [MAYA_NID] } : Array.isArray(shot) ? { x: shot[0], y: shot[1], r: shot[2] } : { r: shot }], byNid);
  }

  const onSkillCast = g.onSkillCast.bind(g);
  g.onSkillCast = weapon => {
    onSkillCast(weapon);
    if (!live() || g.player.dead || acts.length >= ARENA_MAX_ACTS) return;
    const act = native.act(weapon);
    if (act) acts.push(act);
  };

  // Draw the closest players. A little slack keeps two of them from swapping
  // places at the edge of the limit on every check.
  function pick() {
    const near = [...people.values()].filter(p => p.seen).sort((a, b) => Math.hypot(a.x - g.player.x, a.y - g.player.y) - Math.hypot(b.x - g.player.x, b.y - g.player.y));
    near.forEach((person, rank) => {
      if (person.avatar && rank >= limit * 1.2) forget(person);
      else if (!person.avatar && rank < limit) {
        const label = document.createElement("div"), name = document.createElement("b"), bar = document.createElement("i");
        label.className = "run-mate hunt-mate";
        name.textContent = person.name;
        bar.append(document.createElement("span"));
        label.append(name, bar);
        document.getElementById("run-labels").append(label);
        person.label = label;
        person.avatar = native.avatar({ id: person.slot + 1, name: person.name, look: person.look, x: person.x, y: person.y, f: person.face }, label);
      }
    });
  }

  function send(at) {
    if (me === null || ws?.readyState !== 1) return;
    const state = g.player.dead ? ARENA_DEAD : active() ? ARENA_ALIVE : ARENA_BUSY;
    const input = { x: g.player.x, y: g.player.y, face: native.face(g.player), state, hp: g.hp / g.stats.maxHp, points };
    const key = [Math.round(input.x), Math.round(input.y), input.face, state, Math.round(input.hp * 50), Math.floor(points)].join();
    if (at - sentAt >= (key === sentKey ? ARENA_IDLE_INPUT_MS : ARENA_INPUT_MS)) { sentAt = at; sentKey = key; ws.send(encodeArenaInput(input)); }
    if (acts.length && at - actsAt >= ACTS_MS) { actsAt = at; ws.send(JSON.stringify({ t: "acts", a: acts })); acts = []; }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    clearTimeout(retry);
    clear();
    const socket = ws;
    ws = null;
    socket?.close(1000);
  }

  connect();
  return {
    live, status, destroy,
    get count() { return frame?.players ?? 0; },
    get share() { return frame?.share ?? 1; },
    // Hunt points this player just dealt, for the bar everyone sees.
    dealt(amount) { points += amount; },
    takeBurrows() { const list = burrows; burrows = []; return list; },
    // Her own HP keeps a reserve until the service says she burrowed, so a strong
    // hit on a nearly empty bar still counts in full. The HUD shows bar.
    get bar() { return frame?.bar ?? 1; },
    hp: maxHp => Math.max(.4, frame?.bar ?? 1) * maxHp,
    // Called for each enemy on every game step; true when the service moves it.
    follow(enemy, dt, ms) {
      if (enemy !== boss || !live()) return false;
      if (phasesDone < frame.phase - 1 && watching() && !(boss.busyUntil > g.time)) {
        native.cast(boss, -1 - phasesDone, 1, spot(frame.target));
        phasesDone++;
        const brain = g.bossBrains.get(boss);
        // If the connection drops, her own brain goes on from this phase.
        if (brain) { brain.phase = phasesDone; if (phasesDone === 2) brain.haste = .7; }
      }
      // Back from a pause or a hidden tab: she has long moved on.
      if (Math.hypot(boss.x - boss.netX, boss.y - boss.netY) > 500 && !(boss.busyUntil > g.time)) { boss.x = boss.netX; boss.y = boss.netY; }
      g.followHost(boss, dt);
      boss.updateView(ms, g.time);
      return true;
    },
    // Called on every drawn frame, also while the player's own game is paused.
    update(dt) {
      if (destroyed) return;
      if (run.finished || run.closed) return destroy();
      // Levels gained while a chest was open are offered as soon as it closes.
      if (g.state === "playing" && g.pendingLevelUps > 0 && !g.player.dead && !g.banking) g.openLevelUp();
      const at = clock();
      if (at - pickedAt >= PICK_MS) { pickedAt = at; pick(); }
      for (const person of people.values()) {
        const { avatar, label } = person;
        if (!avatar) continue;
        avatar.update(dt);
        if (avatar.player) {
          const dead = person.state === ARENA_DEAD;
          if (dead && !avatar.player.dead) avatar.player.die();
          else if (!dead && avatar.player.dead) avatar.player.revive();
        }
        label.classList.toggle("away", person.state !== ARENA_ALIVE);
        label.querySelector("span").style.width = Math.round(person.hp * 100) + "%";
        native.place(avatar);
      }
      send(at);
    },
    drawMinimap(ctx, project, scale) {
      ctx.save();
      ctx.fillStyle = "#8fd6ff";
      for (const person of people.values()) {
        if (!person.seen || person.state === ARENA_DEAD) continue;
        const [x, y] = project(person.x, person.y);
        ctx.beginPath(); ctx.arc(x, y, 1.8 * scale, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    },
  };
}
