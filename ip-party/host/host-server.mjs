// 房主執行：同一個連接埠同時提供「訪客地圖大廳」(/ws) 與「三人組隊戰鬥」(遊戲原本的 server/party-server.mjs)。
// 在遊戲 repo 根目錄：ALLOWED_ORIGINS=https://94baqi.github.io node ip-party/host/host-server.mjs
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createPartyServer, partyOriginMatcher } from '../../server/party-server.mjs';
import { createPlaza, PLAZA_PATH } from './plaza.mjs';

const origins = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean);
const allowLocal = process.env.NODE_ENV !== 'production';
const listed = partyOriginMatcher(origins);
const allowed = origin => listed(origin) || (allowLocal && /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(origin ?? ''));

export async function startHost({ port = 0, host = '127.0.0.1', maxRooms = 32, log = () => {} } = {}) {
  const party = createPartyServer({ origins, allowLocal, maxRooms, log });
  const plaza = createPlaza({ allowedOrigin: allowed });
  const original = party.server.listeners('upgrade');
  party.server.removeAllListeners('upgrade');
  party.server.on('upgrade', (req, socket, head) => {
    if (new URL(req.url, 'http://x').pathname === PLAZA_PATH) return plaza.upgrade(req, socket, head);
    for (const listener of original) listener.call(party.server, req, socket, head);
  });
  const url = await party.listen(port, host);
  return { url, party, plaza, async close() { plaza.close(); await party.close(); } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const app = await startHost({ port: Number(process.env.PORT ?? 8787), host: process.env.HOST ?? '127.0.0.1', maxRooms: Number(process.env.MAX_ROOMS ?? 32), log: m => console.log(m) });
  console.log(`房主服務已啟動：${app.url}（訪客大廳 ${PLAZA_PATH}、組隊戰鬥、健康檢查 /health）`);
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => app.close().then(() => process.exit(0)));
}
