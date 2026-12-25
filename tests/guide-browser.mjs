// Ask the librarian at the south gate and open the Wiki from the answer.
// The guide server is real; a scripted reply stands in for the AI provider.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createGuideModel } from "../server/guide-model.mjs";
import { createGuideServer } from "../server/guide-server.mjs";
import { townRealtimeFixture } from "./fixtures/town-realtime.mjs";

const repo = new URL("../", import.meta.url), game = new URL("ro-survivors-frontend-2026-12-02/", repo);
const results = fileURLToPath(new URL("test-results/guide/", repo));
await mkdir(results, { recursive: true });
const main = await readFile(new URL("build/main-B5fPZH1M.js", game), "utf8");
const town = JSON.parse(await readFile(new URL("standalone-town-config.json", game), "utf8"));
town.room += "-guide-test-" + crypto.randomUUID().slice(0, 8);
delete town.chatRelay;

// Each reply cites the entries it names, so real evidence has to be there.
const replies = {
  "精煉有什麼風險？": [
    { text: "精煉失敗時，裝備和上面的卡片會一起消失。+4 以前一定成功，可以放心強化。", items: [], from: "精煉（鐵匠忽克連）" },
    { title: "開始前先確認", text: "", items: ["備好對應的礦石與卡普拉點數", "想保留的裝備停在 +4", "重要的卡片先別插進要衝高的裝備"], from: "精煉（鐵匠忽克連）" },
    { title: "一次精煉多級", text: "鐵匠也能連續精煉，途中失敗就會停下。", items: [], from: "連續精煉" }],
  "我現在能打哪些關卡？": [
    { text: "你的 GS 是 0，目前可以挑戰普隆德拉原野。", items: [], from: "目前角色存檔" },
    { title: "下一個目標", text: "普隆德拉地下水道還需要：", items: ["GS 20", "擊敗波利之王"], from: "普隆德拉地下水道" }],
  "暴風雪天賦怎麼點": [{ text: "先在巫師的天賦樹學會暴風雪，再選擇分支。", items: [], from: "talents" }],
};
const requests = [];
let broken = false;
const generate = createGuideModel({ endpoint: "https://model.invalid/", model: "test-ai", async fetcher(url, { body }) {
  if (broken) return new Response("", { status: 500 });
  const { messages } = JSON.parse(body), input = JSON.parse(messages[1].content);
  let value = { inScope: true, grounded: true, answersQuestion: true };
  if (input.evidence && !input.draft) {
    requests.push(input);
    await new Promise(resolve => setTimeout(resolve, 300));
    const reply = replies[input.originalQuestion];
    value = !reply ? { status: "unknown", paragraphs: [] } : { status: "answered", paragraphs: reply.map(({ from, title = "", ...block }) => {
      const source = input.evidence.find(source => source.title === from || source.section === from);
      assert.ok(source, `${from} is missing from ${input.evidence.map(source => source.title)}`);
      return { title, ...block, citations: [{ sourceId: source.id, quoteId: source.quotes[0].id }] };
    }) };
  }
  return Response.json({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify(value) } }] });
} });
const corpus = JSON.parse(await readFile(new URL("server/guide-corpus.json", repo), "utf8"));
const guide = createGuideServer({ corpus, generate, allowLocalhost: true });
await new Promise(resolve => guide.listen(0, "127.0.0.1", resolve));
const bus = await townRealtimeFixture();
const server = spawn("python3", ["serve_local.py", "--no-browser", "--port", "0", "--guide-server", `http://127.0.0.1:${guide.address().port}/`], { cwd: repo });
const chrome = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
let browser;
try {
  const url = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error("Server startup timeout")), 10000);
    let output = "";
    server.stdout.on("data", data => {
      const match = (output += data).match(/http:\/\/127\.0\.0\.1:\d+\//);
      if (match) { clearTimeout(timeout); resolve(match[0]); }
    });
    server.once("error", reject);
  });
  browser = await chromium.launch({ ...(existsSync(chrome) ? { executablePath: chrome } : {}),
    args: ["--enable-unsafe-swiftshader", "--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets"] });
  const hook = `
    Be.fpsCap=true;Be.fpsLimit=15;
    window.guideTest = {
      make() {
        io({...OI("swordsman"), id:"guide", name:"問答測試", slot:0, job:"swordsman", look:{gender:"f",hair:1,hairColor:0,cloth:0},
          record:II(), createdAt:Date.now(), level:12, jobLevel:9});
        window.dispatchEvent(new Event("ro-local-save-imported"));
      },
      wiki:()=>i3(), player:()=>({x:ce.player.x,y:ce.player.y}), character:()=>characterSummary(st("guide")),
    };`;

  async function enter(name, { language = "zh-TW", query = "", ...options }) {
    const context = await browser.newContext({ serviceWorkers: "block", locale: "zh-TW", ...options });
    await context.grantPermissions(["local-network-access"]);
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(30000);
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(lang => localStorage.setItem("ro-survivors:settings", JSON.stringify({ lang, muted: true })), language);
    await page.route("**/build/main-B5fPZH1M.js", route => route.fulfill({ contentType: "text/javascript", body: main + hook }));
    await page.route("**/standalone-town-config.json", route => route.fulfill({ json: town }));
    await page.route("**/cloud-save-config.json", route => route.fulfill({ json: {} }));
    await page.route("**/vendor/supabase-client.js", route => route.fulfill({ contentType: "text/javascript", body: bus.vendorSource }));
    await page.route(url + query, async route => {
      const response = await route.fetch(), headers = { ...response.headers() };
      headers["content-security-policy"] = headers["content-security-policy"].replace("connect-src 'self'", `connect-src 'self' ${bus.address}`);
      await route.fulfill({ response, headers });
    });
    await page.goto(url + query, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => window.guideTest && !document.querySelector("#sp-play").disabled, null, { timeout: 90000 });
    await page.locator("#sp-play").click();
    await page.locator("#charselect:not(.hidden)").waitFor();
    await page.evaluate(() => guideTest.make());
    await page.locator("#btn-town").click();
    await page.locator('#south-gate-town[data-connection="online"]').waitFor({ timeout: 90000 });
    await page.locator("#loading").waitFor({ state: "hidden", timeout: 90000 });
    const last = page.locator(".guide-librarian").last();
    const ask = async question => {
      await page.locator("#guide-panel textarea").fill(question);
      await page.keyboard.press("Enter");
      await page.locator(".guide-librarian[data-status]", { hasNot: page.locator(".guide-wait") }).last().waitFor();
      await page.locator(".guide-wait").waitFor({ state: "detached" });
    };
    return { page, errors, last, ask, shot: part => page.screenshot({ path: `${results}${name}-${part}.png` }) };
  }

  async function desktop() {
    const { page, errors, last, ask, shot } = await enter("desktop", { viewport: { width: 1280, height: 850 } });
    await shot("town");
    await page.locator("#guide-open").click();
    assert.ok(await page.locator("#guide-panel textarea").evaluate(el => el === document.activeElement));
    await shot("welcome");
    // The window's own example.
    await page.locator(".guide-examples button", { hasText: "精煉" }).click();
    await page.locator(".guide-block").first().waitFor();
    assert.equal(await last.locator(".guide-block").count(), 3);
    assert.deepEqual(await last.locator("h4").allTextContents(), ["開始前先確認", "一次精煉多級"]);
    assert.equal(await last.locator("li").count(), 3);
    assert.deepEqual(await last.locator(".guide-link b").allTextContents(), ["精煉（鐵匠忽克連）", "連續精煉"], "an entry is linked once");
    await shot("answer");
    // A link opens the Wiki at that entry; closing returns to the conversation.
    await last.locator(".guide-link").first().click();
    await page.locator("#wiki .wk-found").waitFor();
    assert.match(await page.locator("#wiki .wk-found").innerText(), /^精煉（鐵匠忽克連）/);
    assert.equal(await page.locator('#wk-nav [aria-current="page"]').getAttribute("data-sec"), "gear");
    assert.ok(await page.locator("#wiki .wk-found").evaluate(el => {
      const entry = el.getBoundingClientRect(), view = document.querySelector("#wk-detail").getBoundingClientRect();
      return entry.bottom > view.top && entry.top < view.bottom;
    }), "the entry is scrolled into view");
    // Opened from an answer or by the librarian himself, the window sits the same.
    const frame = () => page.locator("#wiki .wiki-window").evaluate(el => { const { x, right, y, bottom } = el.getBoundingClientRect(); return { x, right, y, bottom, scroll: [el.parentElement.scrollLeft, el.scrollLeft, el.querySelector(".wiki-body").scrollLeft] }; });
    await page.waitForTimeout(900);
    await shot("wiki");
    const opened = await frame();
    assert.ok(opened.x >= 0 && opened.right <= 1280 && opened.y >= 0 && opened.bottom <= 850, "the whole window is on screen");
    await page.keyboard.press("Escape");
    await page.locator("#wiki").waitFor({ state: "hidden" });
    await page.evaluate(() => guideTest.wiki());
    await page.locator("#wk-search:enabled").waitFor();
    await page.waitForTimeout(900);
    assert.deepEqual(await frame(), opened);
    await page.keyboard.press("Escape");
    await page.locator("#wiki").waitFor({ state: "hidden" });
    assert.ok(await page.locator("#guide-panel").isVisible());

    // An entry in a lazily built tab.
    await ask("暴風雪天賦怎麼點");
    await last.locator(".guide-link").first().click();
    await page.locator("#wiki .wk-found").waitFor();
    assert.match(await page.locator("#wiki .wk-found").innerText(), /暴風雪/);
    await page.keyboard.press("Escape");

    // The save is read for the question, without the character's name.
    await ask("我現在能打哪些關卡？");
    assert.equal(await last.locator(".guide-save").innerText(), "依據目前角色存檔");
    const save = requests.at(-1).evidence.find(source => source.id === "save:current").text;
    assert.match(save, /Base Lv 12，Job Lv 9/);
    assert.match(save, /可進入的關卡：普隆德拉原野/);
    assert.ok(!JSON.stringify(requests).includes("問答測試"));
    await shot("save-answer");

    // No answer still leads somewhere; a failure can be retried.
    await ask("波利卡片哪裡掉？");
    assert.equal(await last.getAttribute("data-status"), "unknown");
    assert.equal(await last.locator(".guide-link b").first().innerText(), "波利卡片");
    await ask("幫我寫程式");
    assert.equal(await last.getAttribute("data-status"), "refused");
    broken = true;
    await ask("精煉有什麼風險？");
    assert.match(await last.innerText(), /暫時無法使用/);
    broken = false;
    await shot("error");
    await last.locator("button", { hasText: "再問一次" }).click();
    await last.locator(".guide-block").first().waitFor();

    // Typing stays in the window: no walking, no shortcuts.
    const before = await page.evaluate(() => guideTest.player());
    await page.locator("#guide-panel textarea").focus();
    await page.keyboard.type("wasd c", { delay: 60 });
    assert.equal(await page.locator("#guide-panel textarea").inputValue(), "wasd c");
    assert.deepEqual(await page.evaluate(() => guideTest.player()), before);
    assert.equal(await page.locator(".overlay:not(.hidden)").count(), 0);
    await page.keyboard.press("Escape");
    assert.ok(await page.locator("#guide-panel").isHidden());
    await page.evaluate(() => document.activeElement.blur());
    await page.keyboard.down("a");
    await page.waitForFunction(({ x, y }) => { const now = guideTest.player(); return Math.hypot(now.x - x, now.y - y) > 20; }, before);
    await page.keyboard.up("a");
    // Leaving the south gate takes the librarian along.
    await page.locator("#town-exit").click();
    await page.locator("#guide-open").waitFor({ state: "detached", timeout: 60000 });
    assert.equal(await page.locator("#guide-panel").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Desktop: answers, Wiki links, save, retry and keys work.");
  }

  async function phone() {
    const { page, errors, last, ask, shot } = await enter("phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await shot("town");
    const covered = await page.locator("#guide-open").evaluate(button => {
      const a = button.getBoundingClientRect();
      const inside = document.elementFromPoint(a.x + a.width / 2, a.y + a.height / 2) === button;
      const over = [...document.querySelectorAll("#lobby-ui button, #lobby-ui input, #lobby-chat, .touch-stick")].filter(el => el !== button && !button.contains(el)).filter(el => {
        const b = el.getBoundingClientRect();
        return b.width && b.right > a.left && b.left < a.right && b.bottom > a.top && b.top < a.bottom && getComputedStyle(el).visibility !== "hidden";
      }).map(el => el.id || el.className);
      return { inside, over };
    });
    assert.deepEqual(covered, { inside: true, over: [] });
    await page.locator("#guide-open").tap();
    await ask("精煉有什麼風險？");
    assert.ok(await page.locator(".guide-log").evaluate(el => el.scrollWidth <= el.clientWidth));
    await shot("answer");
    await last.locator(".guide-link").first().tap();
    await page.locator("#wiki .wk-found").waitFor();
    await page.waitForTimeout(500);
    await shot("wiki");
    assert.deepEqual(errors, []);
    console.log("Phone: the button is free, the answer fits and opens the Wiki.");
  }

  async function absent() {
    for (const options of [{ language: "en" }, { query: "?nomod=guide" }]) {
      const { page, errors } = await enter("absent", { viewport: { width: 1000, height: 700 }, ...options });
      await page.waitForTimeout(500);
      assert.equal(await page.locator("#guide-open").count(), 0);
      assert.deepEqual(errors, []);
      await page.context().close();
    }
    console.log("Other languages and ?nomod=guide show no button.");
  }
  const only = process.argv[2];
  for (const [name, run] of Object.entries({ desktop, phone, absent })) if (!only || only === name) await run();
} catch (error) {
  for (const context of browser?.contexts() ?? []) for (const page of context.pages()) await page.screenshot({ path: `${results}failed.png` }).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  server.kill();
  await bus.close();
  await new Promise(resolve => guide.close(resolve));
}
