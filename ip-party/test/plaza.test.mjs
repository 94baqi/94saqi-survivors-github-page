// 房主服務：訪客大廳協定 + 與組隊服務共用同一個連接埠。需在遊戲 repo 內執行（找得到 ../../server/party-server.mjs）。
import test from 'node:test';
import assert from 'node:assert/strict';
import { startHost } from '../host/host-server.mjs';
import { cleanLook } from '../host/plaza.mjs';

const look = { job: 'swordsman', gender: 'm', hair: 1, hairColor: 0, cloth: 0, equip: { weapon: 1101 } };
const wait = (f, ms = 3000) => new Promise((res, rej) => { const t0 = Date.now(); const i = setInterval(() => { const v = f(); if (v) { clearInterval(i); res(v); } else if (Date.now() - t0 > ms) { clearInterval(i); rej(new Error('wait timeout')); } }, 10); });
async function client(url, name, extra = {}) {
  const ws = new WebSocket(url.replace('http', 'ws') + '/ws?l=1', { headers: { origin: 'http://127.0.0.1:1' } });
  const got = []; ws.onmessage = e => got.push(JSON.parse(e.data));
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('open failed')); });
  ws.send(JSON.stringify({ t: 'hello', v: 1, name, look, x: 100, y: 100, f: 0, cn: 'tw', ...extra }));
  const welcome = await wait(() => got.find(m => m.t === 'welcome'));
  return { ws, got, id: welcome.id, welcome, send: m => ws.send(JSON.stringify(m)) };
}

test('外觀驗證：只接受已知形狀', () => {
  assert.ok(cleanLook(look));
  for (const bad of [null, {}, { ...look, job: '../../x' }, { ...look, gender: 'x' }, { ...look, hair: -1 }, { ...look, equip: { '../x': 1 } }, { ...look, equip: { weapon: 'a' } }, { ...look, pet: 'A B' }])
    assert.equal(cleanLook(bad), null, JSON.stringify(bad));
});

test('兩位玩家：互相看見、位置、聊天（含自己）、密語、表情、離開', async () => {
  const host = await startHost({ port: 0 });
  try {
    const a = await client(host.url, '小甲');
    assert.deepEqual(a.welcome.players, []);
    const b = await client(host.url, '小乙');
    assert.equal(b.welcome.players.length, 1);
    assert.equal(b.welcome.players[0].name, '小甲');
    await wait(() => a.got.some(m => m.t === 'join' && m.p.name === '小乙'));

    a.send({ t: 'move', x: 150, y: 160, f: 3 });
    const moves = await wait(() => b.got.find(m => m.t === 'moves'));
    assert.deepEqual(moves.m, [[a.id, 150, 160, 3]]);
    assert.equal(a.got.some(m => m.t === 'moves'), false, '自己的移動不回傳給自己');

    a.send({ t: 'chat', ch: 'local', text: '大家好' });
    await wait(() => b.got.some(m => m.t === 'chat' && m.text === '大家好' && m.name === '小甲'));
    await wait(() => a.got.some(m => m.t === 'chat' && m.id === a.id));   // 遊戲靠這個回傳顯示自己的訊息

    b.send({ t: 'whisper', to: '小甲', text: '悄悄話' });
    await wait(() => a.got.some(m => m.t === 'whisper' && m.out === false && m.name === '小乙'));
    await wait(() => b.got.some(m => m.t === 'whisper' && m.out === true && m.name === '小甲'));
    b.send({ t: 'whisper', to: '不存在', text: 'x' });
    await wait(() => b.got.some(m => m.t === 'whisperErr'));

    a.send({ t: 'emote', e: 5 });
    await wait(() => b.got.some(m => m.t === 'emote' && m.id === a.id && m.e === 5));
    a.send({ t: 'look', look: { ...look, hair: 9 } });
    await wait(() => b.got.some(m => m.t === 'look' && m.look.hair === 9));

    a.ws.close();
    await wait(() => b.got.some(m => m.t === 'leave' && m.id === a.id));
    b.ws.close();
  } finally { await host.close(); }
});

test('拒絕不合法的 hello、過長或帶控制字元的聊天、未知頻道；同埠仍提供組隊服務', async () => {
  const host = await startHost({ port: 0 });
  try {
    const bad = new WebSocket(host.url.replace('http', 'ws') + '/ws', { headers: { origin: 'http://127.0.0.1:1' } });
    await new Promise(res => { bad.onopen = () => bad.send(JSON.stringify({ t: 'hello', name: '<script>', look, x: 0, y: 0 })); bad.onclose = res; });
    const a = await client(host.url, '小甲'), b = await client(host.url, '小乙');
    a.send({ t: 'chat', ch: 'party', text: 'nope' });
    a.send({ t: 'chat', ch: 'local', text: 'x'.repeat(500) + '\u202e' });
    const long = await wait(() => b.got.find(m => m.t === 'chat'));
    assert.equal(long.text.length, 160);
    assert.equal(b.got.filter(m => m.t === 'chat').length, 1);
    const health = await (await fetch(host.url + '/health')).json();
    assert.equal(health.ok, true);
    a.ws.close(); b.ws.close();
  } finally { await host.close(); }
});
