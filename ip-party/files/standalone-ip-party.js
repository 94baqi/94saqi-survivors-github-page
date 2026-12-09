// 「加入 IP」：標題畫面取代原本帳號密碼分頁的入口。玩家輸入房主架設的戰鬥服務位址，
// 之後南門「組隊」使用該服務建立／加入隊伍；南門本身（聊天、玩家列表）完全不變。
//
// 做法：不改任何南門檔案。組隊介面每次開啟時會讀取 standalone-party-config.json，
// 這裡在該請求上回傳「使用玩家輸入的服務」，位址只存在這個分頁的 sessionStorage，畫面不顯示。
import { PARTY_VERSION } from "./standalone-party-protocol.js";

const KEY = "ro.party-server";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const store = () => { try { return globalThis.sessionStorage ?? null; } catch { return null; } };
const fail = (code, hint) => Object.assign(new Error(code), { hint });

// 規則與 standalone-party-client.js 的 partyServerURL 相同：https，或本機的 http。
export function normalizePartyAddress(input) {
  let text = String(input ?? "").trim();
  if (!text || text.length > 200) throw fail("empty", "請輸入房主提供的位址。");
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    const host = text.split(/[/:?#]/)[0].toLowerCase();
    text = (LOCAL_HOSTS.includes(host) ? "http://" : "https://") + text;
  }
  let url;
  try { url = new URL(text); } catch { throw fail("bad", "位址格式不正確。"); }
  if (url.username || url.password || url.search || url.hash) throw fail("bad", "位址格式不正確。");
  if (!(url.protocol === "https:" || (url.protocol === "http:" && LOCAL_HOSTS.includes(url.hostname)))) {
    throw fail("insecure", "遊戲網頁是 HTTPS，只能連 https 位址（本機測試除外）。請房主用網域與 TLS 提供服務。");
  }
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url.href;
}

export function getPartyServer() {
  try { const value = store()?.getItem(KEY); return value ? normalizePartyAddress(value) : null; } catch { return null; }
}
export function setPartyServer(address) {
  try { address ? store()?.setItem(KEY, normalizePartyAddress(address)) : store()?.removeItem(KEY); } catch {}
  refresh();
}

const toB64 = text => btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64 = text => { const pad = text.replace(/-/g, "+").replace(/_/g, "/"); return atob(pad + "=".repeat((4 - pad.length % 4) % 4)); };
// 邀請連結帶上目前使用的服務，朋友開啟連結時會先詢問是否連線。
export const partyServerInviteParam = () => { const server = getPartyServer(); return server ? { srv: toB64(server) } : {}; };

// ---- 攔截設定檔：使用玩家輸入的服務 ----
const nativeFetch = globalThis.fetch?.bind(globalThis);
if (nativeFetch && !globalThis.__roIpPartyFetch) {
  globalThis.__roIpPartyFetch = true;
  globalThis.fetch = (input, init) => {
    const server = getPartyServer();
    if (server) {
      let url = "";
      try { url = typeof input === "string" ? input : input instanceof URL ? input.href : input?.url ?? ""; } catch {}
      if (/\/standalone-party-config\.json(?:[?#]|$)/.test(url)) {
        return Promise.resolve(new Response(JSON.stringify({ enabled: true, serverUrl: server }), { status: 200, headers: { "content-type": "application/json" } }));
      }
    }
    return nativeFetch(input, init);
  };
}

// ---- 訪客地圖大廳：遊戲內建的大廳客戶端在單機版被關閉，這裡把房主的 ws 位址提供給它 ----
globalThis.__roPlazaUrl = lobbyId => {
  const server = getPartyServer();
  if (!server) return null;
  const url = new URL("ws", server);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("l", String(lobbyId || 1));
  return url.href;
};

export async function probePartyServer(base, fetchImpl = nativeFetch) {
  let response, info;
  try {
    response = await fetchImpl(new URL("health", base), { credentials: "omit", signal: AbortSignal.timeout(8000) });
    info = await response.json();
  } catch { throw fail("unreachable", "連不上這個位址。請確認房主服務已啟動，且位址正確。"); }
  if (!response.ok || info?.ok !== true) throw fail("unreachable", "這個位址不是戰鬥服務。");
  if (info.v !== PARTY_VERSION) throw fail("version", "房主的服務版本與你的遊戲不同，請雙方更新到相同版本。");
  return info;
}

// ---- 邀請連結：#party=房號&srv=服務 ----
function takeInviteServer() {
  if (typeof location === "undefined") return;
  let params;
  try { params = new URLSearchParams(location.hash.slice(1)); } catch { return; }
  const raw = params.get("srv");
  if (raw === null) return;
  params.delete("srv");
  let base = null;
  try { base = normalizePartyAddress(fromB64(raw)); } catch {}
  const approved = base && base !== getPartyServer()
    ? confirm(`這個邀請要連到私人戰鬥服務「${new URL(base).host}」。\n只有信任發出邀請的人時，才選「確定」。`)
    : !!base;
  if (approved && base) setPartyServer(base);
  else params.delete("party");           // 拒絕時一併丟掉房號，避免拿房號去公開服務碰運氣
  const url = new URL(location.href); url.hash = params.toString();
  history.replaceState(history.state, "", url.href);
}
takeInviteServer();
globalThis.addEventListener?.("hashchange", takeInviteServer);

// ---- 標題畫面分頁 ----
function refresh() {
  if (typeof document === "undefined") return;
  const ok = document.getElementById("sp-ip-ok"), reset = document.getElementById("sp-ip-reset");
  if (!ok) return;
  const on = !!getPartyServer();
  ok.hidden = !on; ok.textContent = on ? "已使用私人戰鬥服務 ●" : "";
  if (reset) reset.hidden = !on;
  document.getElementById("splash")?.classList.toggle("sp-ip-on", on);
}
function bind() {
  const form = document.getElementById("sp-ip-form");
  if (!form || form.dataset.bound) return;
  form.dataset.bound = "1";
  const input = document.getElementById("sp-ip-address"), error = document.getElementById("sp-ip-error"), show = document.getElementById("sp-ip-show");
  const submit = form.querySelector("button[type=submit]"), reset = document.getElementById("sp-ip-reset");
  show.onchange = () => { input.type = show.checked ? "text" : "password"; };
  reset.onclick = () => { setPartyServer(null); error.textContent = ""; input.value = ""; };
  form.onsubmit = async event => {
    event.preventDefault(); event.stopPropagation();
    if (submit.disabled) return;
    error.textContent = ""; submit.disabled = true; submit.textContent = "連線測試中…";
    try {
      const base = normalizePartyAddress(input.value);
      await probePartyServer(base);
      setPartyServer(base); input.value = "";
    } catch (reason) { error.textContent = reason.hint ?? "無法使用這個位址。"; }
    finally { submit.disabled = false; submit.textContent = "連線"; }
  };
  refresh();
}
if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind, { once: true }); else bind(); }
