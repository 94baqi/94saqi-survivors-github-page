/* RO Survivors「手機倍速省電」MOD v1（MOD Loader 格式）
 *
 * 問題：2 倍速、3 倍速時，遊戲每秒要跑 2～3 倍的遊戲邏輯（3 倍速 = 每秒 180 次）。
 *      每一次邏輯運算裡，大約一半時間花在「更新怪物動畫、特效圖片」這類只跟畫面有關的工作，
 *      但一個畫面只會顯示最後一次的結果，前面幾次的畫面工作等於白做。
 *      低畫質只減少特效數量，減不到這部分，所以手機在倍速時還是很卡、很燙。
 * 做法（只在手機上、只在 2 倍速以上生效）：
 *   1. 同一個畫面裡的多次邏輯運算，只有最後一次更新畫面，前面幾次跳過畫面工作。
 *      這和官方伺服器驗證紀錄時用的「無畫面模式」是同一套開關，遊戲結果（傷害、掉寶、計時）完全不變。
 *   2. 倍速時把手機畫面更新上限降到每秒 30 張（可調），進一步省電降溫。
 *   1 倍速、電腦、爬塔、組隊都不受影響。
 * 想調整：改下面的「設定區」。停用：網址加 ?nomod=mobile-speed
 */
(function () {
  "use strict";
  // ───────────────────────── 設定區 ─────────────────────────
  var MOBILE_ONLY = true;   // true = 只有手機生效；false = 電腦也生效
  var SPEED_FPS = 30;       // 倍速時手機畫面每秒最多幾張；0 = 不限制（照遊戲設定）
  // ────────────────────────────────────────────────────────

  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);
  var sl = main.match(/soul_linker-[\w-]+\.js/);
  if (!sl) throw new Error("遊戲主程式找不到技能模組（遊戲更新過，此 MOD 需要更新）");
  var slPath = "build/" + sl[0];

  // 從主程式找出「無畫面模式」旗標在主程式裡的名字（每次官方更新可能不同）
  var alias = (main.match(/\bei as (\w+)\b/) || [])[1];
  if (!alias) throw new Error("主程式找不到無畫面模式旗標（遊戲更新過，此 MOD 需要更新）");
  var H = "globalThis.__roHeadless";

  // ── 技能模組：無畫面模式旗標改成可以切換；被跳過的動畫時間累積起來，下次一起補上 ──
  var slEdits = [
    ["const Qp=!!globalThis.__roHeadless", "let Qp=(globalThis.__roSetQp=v=>{Qp=!!v||!!globalThis.__roHeadless},!!globalThis.__roHeadless)"],
    ["if(this.stateTime+=e,Qp){this.flash>0&&(this.flash-=e),", "if(this.stateTime+=e,Qp){this.__sk=(this.__sk||0)+e,this.flash>0&&(this.flash-=e),"],
    ["!o&&this.stunUntil<=a&&this.sprite.update(e)", "!o&&this.stunUntil<=a&&this.sprite.update(e+(this.__sk||0)),this.__sk=0"]
  ];

  // ── 主程式 ──
  var mainEdits = [
    // 倍速的邏輯迴圈：同一個畫面裡，除了最後一次，其餘都用無畫面模式
    ["  while (this.stepAcc >= Co.STEP * .999) {\n    this.stepAcc -= Co.STEP;\n    this.tick(Co.STEP);\n  }",
     "  const roSkip = pace > 1 && globalThis.__roSetQp && window.__roSpeedSkip && window.__roSpeedSkip();\n" +
     "  try {\n  while (this.stepAcc >= Co.STEP * .999) {\n    this.stepAcc -= Co.STEP;\n" +
     "    if (roSkip) globalThis.__roSetQp(this.stepAcc >= Co.STEP * .999);\n    this.tick(Co.STEP);\n  }\n" +
     "  } finally { if (roSkip) globalThis.__roSetQp(false); }"],
    // 下面幾處不是每次運算的畫面工作（載入圖片、場景氣氛、介面），維持原本的判斷，不受切換影響
    ["swapSheets(e,t){var n;if(" + alias + ")return;", "swapSheets(e,t){var n;if(" + H + ")return;"],
    ["render(){" + alias + "||this.drawQueued", "render(){" + H + "||this.drawQueued"],
    ["if(g&&!" + alias + "){", "if(g&&!" + H + "){"],
    ["setStageMood(e){var i,r,l;if(" + alias + ")return;", "setStageMood(e){var i,r,l;if(" + H + ")return;"],
    // 倍速時限制手機畫面張數
    ["Es.ticker.maxFPS!==m&&(Es.ticker.maxFPS=m)",
     "(window.__roSpeedFps?window.__roSpeedFps(m,W&&!ce?qc:1):m)!==Es.ticker.maxFPS&&(Es.ticker.maxFPS=window.__roSpeedFps?window.__roSpeedFps(m,W&&!ce?qc:1):m)"]
  ];

  var js = "(" + function (MOBILE_ONLY, SPEED_FPS) {
    function on() { return !MOBILE_ONLY || document.documentElement.classList.contains("touch"); }
    window.__roSpeedSkip = on;
    window.__roSpeedFps = function (m, pace) {
      if (!(pace > 1) || !(SPEED_FPS > 0) || !on()) return m;
      return m > 0 ? Math.min(m, SPEED_FPS) : SPEED_FPS;
    };
  }.toString() + ")(" + (MOBILE_ONLY ? "true" : "false") + "," + (Number(SPEED_FPS) || 0) + ");";

  var files = {}; files[slPath] = { edits: slEdits };
  ROMODS.register({ id: "mobilespeed", name: "手機倍速省電", version: "1", data: { files: files, main: mainEdits, js: js } });
})();
