// 訪客地圖（普隆德拉噴泉廣場）的連線大廳。實作遊戲內建大廳客戶端（standalone 版被關閉的那一套）
// 所使用的訊息：hello/welcome、join/leave、move/moves、look、chat、whisper、emote。
// 不寫入任何存檔、不記錄聊天內容、不轉送或顯示玩家 IP；好友、交易、檢視裝備等功能不提供。
import { WebSocketServer, WebSocket } from 'ws';

export const PLAZA_PATH = '/ws';
const NAME = /^[\p{L}\p{N} _-]{1,16}$/u;
const CHANNELS = new Set(['local', 'general', 'trade']);
const isRecord = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const control = /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g;
const text = (v, n) => typeof v === 'string' ? Array.from(v.normalize('NFC').replace(control, ' ').trim()).slice(0, n).join('') : '';
const slug = v => typeof v === 'string' && /^[a-z0-9_]{1,32}$/.test(v);

// 外觀資料會被其他玩家的遊戲直接用來載入圖檔，只接受已知形狀。
export function cleanLook(look) {
  if (!isRecord(look) || JSON.stringify(look).length > 1200) return null;
  if (!slug(look.job) || !['m', 'f'].includes(look.gender)) return null;
  const out = { job: look.job, gender: look.gender };
  for (const key of ['hair', 'hairColor', 'cloth']) if (look[key] !== undefined) { if (!isInt(look[key], 0, 999)) return null; out[key] = look[key]; }
  if (look.promotion !== undefined) { if (!slug(look.promotion)) return null; out.promotion = look.promotion; }
  if (look.peco !== undefined) out.peco = look.peco === true;
  if (look.pet !== undefined && look.pet !== null) { if (!slug(look.pet)) return null; out.pet = look.pet; }
  if (look.equip !== undefined) {
    if (!isRecord(look.equip) || Object.keys(look.equip).length > 16) return null;
    out.equip = {};
    for (const [k, v] of Object.entries(look.equip)) {
      if (!/^[A-Za-z]{1,16}$/.test(k)) return null;
      if (!isInt(v, 0, 9999999)) return null;
      out.equip[k] = v;
    }
  }
  return out;
}

export function createPlaza({ allowedOrigin = () => true, maxPlayers = 64, tickMs = 100, msgPerSecond = 60 } = {}) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 8192, perMessageDeflate: false });
  const players = new Map();      // id -> player
  const moved = new Set();
  let nextId = 1;

  const send = (p, m) => { if (p.ws.readyState === WebSocket.OPEN && p.ws.bufferedAmount < (1 << 20)) p.ws.send(JSON.stringify(m)); };
  const everyone = (m, except = 0) => { for (const p of players.values()) if (p.id !== except) send(p, m); };
  const pub = p => ({ id: p.id, name: p.name, look: p.look, x: p.x, y: p.y, f: p.f });

  wss.on('connection', ws => {
    let me = null;
    const hello = setTimeout(() => { if (!me) ws.close(1008, 'hello'); }, 10000);
    let tokens = msgPerSecond, last = Date.now(), chatAt = 0, chatBurst = 0;
    const alive = { v: true };
    ws.on('pong', () => { alive.v = true; });
    ws.on('message', raw => {
      const now = Date.now(); tokens = Math.min(msgPerSecond, tokens + (now - last) * msgPerSecond / 1000); last = now;
      if (--tokens < 0) return ws.close(1008, 'rate');
      let m; try { m = JSON.parse(raw.toString()); } catch { return; }
      if (!isRecord(m) || typeof m.t !== 'string') return;
      if (!me) {
        if (m.t !== 'hello') return;
        const name = text(m.name, 16);
        const look = cleanLook(m.look);
        if (!NAME.test(name) || !look || !isInt(m.x, -100000, 100000) || !isInt(m.y, -100000, 100000) || !isInt(m.f ?? 0, 0, 511)) return ws.close(1008, 'hello');
        if (players.size >= maxPlayers) return ws.close(1013, 'full');
        clearTimeout(hello);
        me = { id: nextId++, ws, name, look, x: m.x, y: m.y, f: m.f ?? 0, cn: text(typeof m.cn === 'string' ? m.cn : '', 8) || undefined };
        send(me, { t: 'welcome', id: me.id, players: [...players.values()].map(pub), gm: false, channel: 1 });
        players.set(me.id, me);
        everyone({ t: 'join', p: pub(me) }, me.id);
        return;
      }
      switch (m.t) {
        case 'move':
          if (!isInt(m.x, -100000, 100000) || !isInt(m.y, -100000, 100000) || !isInt(m.f, 0, 511)) return;
          me.x = m.x; me.y = m.y; me.f = m.f; moved.add(me.id); return;
        case 'look': {
          const look = cleanLook(m.look); if (!look) return;
          me.look = look; everyone({ t: 'look', id: me.id, look }, me.id); return;
        }
        case 'chat': {
          const body = text(m.text, 160);
          if (!body || !CHANNELS.has(m.ch)) return;
          if (now - chatAt > 5000) { chatAt = now; chatBurst = 0; }
          if (++chatBurst > 8) return;                       // 5 秒最多 8 句
          everyone({ t: 'chat', ch: m.ch, name: me.name, text: body, id: me.id, c: me.cn, gm: false });
          return;
        }
        case 'whisper': {
          const body = text(m.text, 160), to = text(m.to, 16).toLowerCase();
          if (!body || !to) return;
          const target = [...players.values()].find(p => p.id !== me.id && p.name.toLowerCase() === to);
          if (!target) return send(me, { t: 'whisperErr', name: text(m.to, 16) });
          send(target, { t: 'whisper', out: false, name: me.name, text: body, id: me.id, c: me.cn, gm: false });
          send(me, { t: 'whisper', out: true, name: target.name, text: body, id: target.id, c: target.cn, gm: false });
          return;
        }
        case 'emote':
          if (isInt(m.e, 0, 200)) everyone({ t: 'emote', id: me.id, e: m.e });
          return;
        case 'inspect':
          send(me, { t: 'profile', id: m.id, p: null }); return;   // 不提供裝備檢視
        default: return;
      }
    });
    ws.on('close', () => {
      clearTimeout(hello);
      if (me && players.get(me.id) === me) { players.delete(me.id); moved.delete(me.id); everyone({ t: 'leave', id: me.id }); }
    });
    ws.on('error', () => ws.terminate());
    ws.alive = alive;
  });

  const tick = setInterval(() => {
    if (!moved.size) return;
    const batch = [...moved].map(id => players.get(id)).filter(Boolean).map(p => [p.id, p.x, p.y, p.f]);
    moved.clear();
    for (const p of players.values()) {
      const mine = batch.filter(entry => entry[0] !== p.id);
      if (mine.length) send(p, { t: 'moves', m: mine });
    }
  }, tickMs);
  const beat = setInterval(() => { for (const ws of wss.clients) { if (ws.alive && !ws.alive.v) { ws.terminate(); continue; } if (ws.alive) ws.alive.v = false; ws.ping(); } }, 25000);
  tick.unref(); beat.unref();

  return {
    players,
    upgrade(req, socket, head) {
      if (!allowedOrigin(req.headers.origin)) { socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return socket.destroy(); }
      wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
    },
    close() { clearInterval(tick); clearInterval(beat); for (const ws of wss.clients) ws.terminate(); wss.close(); },
  };
}
