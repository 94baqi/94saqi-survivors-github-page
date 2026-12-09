// 訪客地圖大廳端對端：房主服務 + 兩個瀏覽器，用標題畫面「加入 IP」後以訪客身分進入普隆德拉廣場。
// 用法（在遊戲 repo 內）：RO_GAME_DIR=<前端資料夾> node ip-party/test/plaza-e2e.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { startHost } from '../host/host-server.mjs';

const dir = process.env.RO_GAME_DIR; if (!dir) { console.log('SKIP 未設定 RO_GAME_DIR'); process.exit(0); }
const host = await startHost({ port: 0 });
const web = spawn('python3', ['-m', 'http.server', '0', '--bind', '127.0.0.1', '--directory', dir]);
const base = await new Promise((res, rej) => { let o = ''; const t = setTimeout(() => rej(new Error('http timeout')), 10000); const on = c => { o += c; const m = o.match(/port (\d+)/); if (m) { clearTimeout(t); res(`http://127.0.0.1:${m[1]}/`); } }; web.stdout.on('data', on); web.stderr.on('data', on); });
const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader', '--use-gl=swiftshader'] });
let ok = true; const errors = [];
const check = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) ok = false; };

async function player(name, address) {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 540 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('#sp-play')?.disabled, null, { timeout: 300000 });
  if (address) {
    await page.locator('[data-sp-tab="ip"]').click();
    await page.fill('#sp-ip-address', address);
    await page.click('#sp-ip-form button[type=submit]');
    await page.waitForFunction(() => !document.getElementById('sp-ip-ok')?.hidden, null, { timeout: 15000 });
    await page.locator('[data-sp-tab="guest"]').click();
  }
  await page.locator('#sp-play').click();                          // 訪客模式 Play!
  await page.locator('#charselect:not(.hidden)').waitFor({ timeout: 30000 });
  await page.locator('#btn-create').click();
  await page.locator('#cc-name').fill(name);
  await page.locator('#charcreate [data-gender="m"]').click();
  await page.locator('#cc-ok').click();
  await page.locator('#charselect:not(.hidden)').waitFor();
  await page.locator('#btn-play').click();
  await page.waitForFunction(() => document.body.classList.contains('in-lobby') || document.getElementById('lobby-online')?.textContent !== undefined && document.getElementById('lobby-ui') && !document.getElementById('loading')?.classList.contains('hidden') === false, null, { timeout: 240000 });
  await page.locator('#loading').waitFor({ state: 'hidden', timeout: 240000 });
  return page;
}
const online = p => p.evaluate(() => document.getElementById('lobby-online')?.textContent ?? '');
try {
  const solo = await player('單機甲', null);                          // 對照組：沒輸入位址，維持原本單機
  await solo.waitForTimeout(3000);
  check(!/Channel/.test(await online(solo)), '沒輸入位址：維持原本的單機（不連線）');
  await solo.context().close();

  const a = await player('私服甲', host.url);
  await a.waitForFunction(() => /Channel 1 · 1 player/.test(document.getElementById('lobby-online')?.textContent), null, { timeout: 60000 });
  check(true, '甲以訪客身分進入噴泉廣場，連上房主大廳（狀態列顯示 Channel 1 · 1 player）');
  const b = await player('私服乙', host.url);
  await Promise.all([a, b].map(p => p.waitForFunction(() => /2 players/.test(document.getElementById('lobby-online')?.textContent), null, { timeout: 60000 })));
  check(true, '兩邊都顯示同一個大廳內有 2 位玩家');
  check(host.plaza.players.size === 2, '房主大廳確實有 2 位玩家');
  const label = await a.evaluate(() => [...document.querySelectorAll('.lobby-name.other')].map(e => e.textContent));
  check(label.includes('私服乙'), '甲在地圖上看得到乙的名字');

  await a.locator('#chat-input').fill('你好，噴泉廣場');
  await a.locator('#chat-input').press('Enter');
  await b.waitForFunction(() => document.body.innerText.includes('你好，噴泉廣場'), null, { timeout: 20000 });
  check(true, '乙收到甲在廣場的聊天訊息');
  const shown = await a.evaluate(() => document.querySelector('#lobby-ui').innerText);
  check(!/\d{1,3}(\.\d{1,3}){3}/.test(shown) && !shown.includes('127.0.0.1'), '大廳畫面不顯示任何 IP');
  await b.context().close();
  await a.waitForFunction(() => /1 player/.test(document.getElementById('lobby-online')?.textContent), null, { timeout: 30000 });
  check(true, '乙離開後，甲的在線人數回到 1');
} catch (e) { console.error(e); ok = false; }
if (errors.length) { console.error('PAGE ERRORS', errors.slice(0, 5)); ok = false; }
await browser.close(); await host.close(); web.kill();
process.exit(ok ? 0 : 1);
