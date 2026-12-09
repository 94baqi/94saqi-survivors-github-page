// 單元測試：RO_GAME_DIR=<前端資料夾> node --test test/ip-party.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dir = process.env.RO_GAME_DIR;
const skip = !dir;
const mem = new Map();
globalThis.sessionStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const mod = skip ? {} : await import(pathToFileURL(path.join(dir, 'standalone-ip-party.js')).href);
const { PARTY_VERSION } = skip ? {} : await import(pathToFileURL(path.join(dir, 'standalone-party-protocol.js')).href);

test('位址正規化：網域走 https，本機走 http，拒絕不安全與夾帶資訊的位址', { skip }, () => {
  const n = mod.normalizePartyAddress;
  assert.equal(n('party.example.com'), 'https://party.example.com/');
  assert.equal(n('https://party.example.com:8443/v2'), 'https://party.example.com:8443/v2/');
  assert.equal(n('localhost:8787'), 'http://localhost:8787/');
  assert.equal(n('127.0.0.1:8787'), 'http://127.0.0.1:8787/');
  for (const bad of ['', '   ', 'http://party.example.com', 'ftp://x.com', 'https://u:p@x.com', 'https://x.com/?a=1', 'https://x.com/#h', 'x'.repeat(300)]) {
    assert.throws(() => n(bad), undefined, bad);
  }
});

test('位址只存在 sessionStorage，可清除；邀請參數可往返', { skip }, () => {
  assert.equal(mod.getPartyServer(), null);
  assert.deepEqual(mod.partyServerInviteParam(), {});
  mod.setPartyServer('https://party.example.com');
  assert.equal(mod.getPartyServer(), 'https://party.example.com/');
  const { srv } = mod.partyServerInviteParam();
  assert.match(srv, /^[A-Za-z0-9_-]+$/);
  assert.equal(Buffer.from(srv, 'base64url').toString(), 'https://party.example.com/');
  mod.setPartyServer(null);
  assert.equal(mod.getPartyServer(), null);
});

test('連線測試：版本相符才通過；連不上、非戰鬥服務、版本不同各有明確錯誤', { skip }, async () => {
  const reply = (status, body) => async () => ({ ok: status < 400, json: async () => body });
  const info = await mod.probePartyServer('https://x.example/', reply(200, { ok: true, v: PARTY_VERSION, limit: 3 }));
  assert.equal(info.ok, true);
  await assert.rejects(mod.probePartyServer('https://x.example/', reply(200, { ok: true, v: PARTY_VERSION + 1 })), /version/);
  await assert.rejects(mod.probePartyServer('https://x.example/', reply(200, { hello: 1 })), /unreachable/);
  await assert.rejects(mod.probePartyServer('https://x.example/', async () => { throw new Error('net'); }), /unreachable/);
});
