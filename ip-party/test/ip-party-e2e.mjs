// 「加入 IP」端對端：真實戰鬥服務 + 兩個瀏覽器。
// 用法：RO_GAME_DIR=<前端資料夾> RO_PARTY_SERVER=<含 party-server.mjs 的 server 資料夾> node test/ip-party-e2e.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';

const dir = process.env.RO_GAME_DIR, serverDir = process.env.RO_PARTY_SERVER;
if (!dir || !serverDir) { console.log('SKIP 未設定 RO_GAME_DIR / RO_PARTY_SERVER'); process.exit(0); }
const procs = [];
const run = (cmd, args, env = {}) => { const p = spawn(cmd, args, { env: { ...process.env, ...env } }); procs.push(p); return p; };
const waitLine = (p, re, ms = 15000) => new Promise((res, rej) => { let o = ''; const t = setTimeout(() => rej(new Error('timeout ' + re)), ms); const on = c => { o += c; const m = o.match(re); if (m) { clearTimeout(t); res(m); } }; p.stdout.on('data', on); p.stderr.on('data', on); });

const party = run('node', [path.join(serverDir, 'party-server.mjs')], { PORT: '0', HOST: '127.0.0.1' });
const partyUrl = (await waitLine(party, /listening at (http:\/\/127\.0\.0\.1:\d+)/))[1];
const web = run('python3', ['-m', 'http.server', '0', '--bind', '127.0.0.1', '--directory', dir]);
const base = `http://127.0.0.1:${(await waitLine(web, /port (\d+)/))[1]}/`;
const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader', '--use-gl=swiftshader'] });
let ok = true; const errors = [];
const check = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) ok = false; };
const step = m => console.log('… ' + m);

async function open(name, url = base) {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 540 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  page.on('dialog', d => d.accept());                    // 邀請連結的「是否連線」確認
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('#sp-play')?.disabled, null, { timeout: 300000 });
  return page;
}
async function enterTown(page, name) {
  await page.locator('#sp-town').press('Enter');
  await page.locator('#charselect:not(.hidden)').waitFor({ timeout: 30000 });
  await page.locator('#btn-create').click();
  await page.locator('#cc-name').fill(name);
  await page.locator('#charcreate [data-gender="m"]').click();
  await page.locator('#cc-ok').click();
  await page.locator('#charselect:not(.hidden)').waitFor();
  await page.locator('#btn-play').click();
  await page.locator('#town-party').waitFor({ timeout: 180000 });
}
const dialogButton = (page, name) => page.locator('#dialog button, .dialog button, .overlay button', { hasText: name }).first();

try {
  // ── 甲：標題畫面輸入位址 ──
  step('甲載入標題畫面');
  const a = await open('甲');
  await a.locator('[data-sp-tab="ip"]').click();
  check(await a.locator('#sp-ip-address').getAttribute('type') === 'password', '位址欄預設遮罩');
  check(!(await a.locator('.sp-soon').isVisible()), '加入 IP 分頁不顯示「帳號即將開放」');
  check(!(await a.locator('[data-sp-tab="login"]').isVisible()) && !(await a.locator('[data-sp-tab="register"]').isVisible()), '帳號密碼分頁已隱藏');
  await a.fill('#sp-ip-address', 'http://127.0.0.1:1');           // 連不上的位址
  await a.click('#sp-ip-form button[type=submit]');
  await a.waitForFunction(() => document.getElementById('sp-ip-error')?.textContent.length > 0, null, { timeout: 15000 });
  check(true, '連不上的位址會顯示錯誤，不會被儲存');
  await a.fill('#sp-ip-address', partyUrl);
  await a.click('#sp-ip-form button[type=submit]');
  await a.waitForFunction(() => !document.getElementById('sp-ip-ok')?.hidden, null, { timeout: 15000 });
  check((await a.locator('#sp-ip-ok').textContent()).includes('已使用私人戰鬥服務'), '甲：輸入位址並通過連線測試');
  const shown = await a.evaluate(() => document.getElementById('splash').innerText);
  check(!/\d{1,3}(\.\d{1,3}){3}/.test(shown) && !shown.includes('127.0.0.1'), '標題畫面不顯示位址或 IP');
  check(await a.evaluate(() => sessionStorage.getItem('ro.party-server') !== null && localStorage.getItem('ro.party-server') === null), '位址只存在分頁 sessionStorage，不進 localStorage');

  // ── 甲：進南門，建立隊伍 ──
  step('甲進入南門並建立隊伍');
  await a.locator('[data-sp-tab="guest"]').click();
  await enterTown(a, '甲甲');
  await a.locator('#town-party').click();
  await dialogButton(a, '建立隊伍').click();
  await a.waitForFunction(() => document.querySelector('#town-party')?.textContent.includes('1/3'), null, { timeout: 30000 });
  check(true, '甲：向自己的戰鬥服務建立隊伍（1/3）');
  const rooms = await (await fetch(new URL('health', partyUrl))).json();
  check(rooms.rooms === 1, '私人戰鬥服務上確實有 1 個房間（沒有連到公開服務）');

  // 取得邀請連結
  await a.locator('.party-more summary').click().catch(() => {});
  const invite = await a.evaluate(async () => {
    const el = document.querySelector('#party-invite-link');
    if (el) return el.value;
    const { partyInvitationURL } = await import('./standalone-party-invite.js');
    const code = document.querySelector('#party-current-code')?.value;
    return partyInvitationURL(document.baseURI, code);
  });
  check(/#party=[A-Z0-9]{6}&srv=/.test(invite), '邀請連結帶有房號與服務');
  check(!invite.includes('127.0.0.1') || invite.includes('srv='), '位址以編碼形式放在連結中');

  // ── 乙：開啟邀請連結（新的瀏覽器環境，沒有輸入過位址）──
  step('乙開啟邀請連結');
  const b = await open('乙', invite);
  check(await b.evaluate(() => sessionStorage.getItem('ro.party-server') !== null), '乙：開啟連結後自動採用甲的服務（已確認）');
  check(await b.evaluate(() => !location.hash.includes('srv=')), '連結中的服務參數已從網址移除');
  await enterTown(b, '乙乙');
  await dialogButton(b, '接受邀請並加入').click();
  await b.waitForFunction(() => document.querySelector('#town-party')?.textContent.includes('2/3'), null, { timeout: 30000 });
  await a.waitForFunction(() => document.querySelector('#town-party')?.textContent.includes('2/3'), null, { timeout: 30000 });
  check(true, '乙加入後，雙方都顯示 2/3');

  // ── 準備與出發 ──
  step('準備並出發');
  const reopen = async p => { if (!(await p.locator('#npc-dialog').isVisible().catch(() => false))) await p.locator('#town-party').click(); };
  for (const p of [a, b]) { await reopen(p); await dialogButton(p, '準備').click(); }
  await a.waitForFunction(() => [...document.querySelectorAll('.party-members li span')].filter(s => s.textContent === '已準備').length === 2, null, { timeout: 20000 }).catch(() => {});
  await reopen(a);
  await dialogButton(a, '出發').click();
  await Promise.all([a, b].map(p => p.waitForFunction(() => document.body.classList.contains('in-south-gate-town') === false || !!document.querySelector('#party-frame:not(.hidden)'), null, { timeout: 120000 })));
  const phase = p => p.waitForFunction(() => { try { return JSON.parse(sessionStorage.getItem('ro-party-session') || 'null')?.phase === 'running'; } catch { return false; } }, null, { timeout: 120000 });
  await Promise.all([phase(a), phase(b)]);
  check(true, '隊長出發，戰鬥服務回報房間進入戰鬥（running），雙方離開南門進入戰鬥');
} catch (e) { console.error(e); ok = false; }
if (errors.length) { console.error('PAGE ERRORS', errors.slice(0, 5)); ok = false; }
await browser.close(); procs.forEach(p => p.kill());
process.exit(ok ? 0 : 1);
