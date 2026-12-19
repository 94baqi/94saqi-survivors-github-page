/* RO Survivors「二轉／進階二轉技能對齊」MOD v6（MOD Loader 格式）
 *
 * 目標：二轉單體 DPS ≈ 冰箭、進階二轉 > 冰箭；不靠聚怪、不動冰箭。
 *
 * ═══ 用法（3 步）═══
 *  1. 先停用本 MOD（網址加 ?nomod=skillflat），在技能測試場「單體、同一組寶箱、同樣 15 張卡」把每個技能各測一次，
 *     記下每個技能的 DPS；冰箭的 DPS 填進 TARGET_DPS。
 *  2. 把每個技能量到的 DPS 填進下面 MEASURED_DPS（格式「技能id: DPS」）。技能 id 見「技能ID對照表.txt」。
 *  3. 存檔、上傳覆蓋、Ctrl+F5。MOD 會自動算：倍率 = TARGET_DPS × 比例 ÷ 你量到的 DPS。
 *     沒填的技能，走原本的「固定加成」（SECOND_BONUS / ADVANCED_BONUS）。
 *  倍率會隨該技能的升級卡張數成長（0 張只拿 20%、抽滿 10 張拿滿），所以前期不會太誇張。
 *  只動記憶體裡的遊戲，不改任何遊戲檔案；單機／訪客本機戰鬥生效。停用：?nomod=skillflat */
(function () {
  "use strict";
  // ───────────────────────── 設定區（只改這裡）─────────────────────────
  var TARGET_DPS = 60000;        // 冰箭在你測試條件下的單體 DPS
  var SECOND_RATIO = 1.0;        // 二轉技能目標 = 冰箭 × 1.0
  var ADVANCED_RATIO = 1.25;     // 進階二轉技能目標 = 冰箭 × 1.25（要「高於冰箭」）
  var MEASURED_DPS = {           // 你量到的「未加成」單體 DPS，填了就自動對齊
    // lord_of_vermilion: 21000,
    // jupitel_thunder: 30000,
    // storm_gust: 9000,
    // advanced_magic_crasher: 45000,
  };
  var SHARE0 = 0.2;              // 0 張升級卡時拿到的比例
  var FULL_CARDS = 10;           // 抽到幾張升級卡時拿滿
  var SECOND_BONUS = 0.5;        // 沒填 MEASURED_DPS 的二轉技能：滿加成 +50%
  var ADVANCED_BONUS = 1.0;      // 沒填 MEASURED_DPS 的進階二轉技能：滿加成 +100%
  var GLOBAL_MULT = 1.0;         // 全體再乘一個倍數（1 = 不動）
  var SKILL_FIXED = {            // 單獨再微調：技能id: 倍數（一轉技能也可以）
    // coldbolt: 1.0,
  };
  // ─────────────────────────────────────────────────────────────────────
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);
  var sl = main.match(/soul_linker-[\w-]+\.js/);
  if (!sl) throw new Error("遊戲主程式找不到技能模組（遊戲更新過，此 MOD 需要更新）");
  var slPath = "build/" + sl[0], slText = get(slPath);
  var A1 = "const SECOND_JOB_SKILL_IDS = new Set();";
  if (slText.split(A1).length - 1 !== 1) throw new Error("技能模組找不到二轉技能名單（遊戲更新過，此 MOD 需要更新）");
  var A2 = "W.standaloneParty=localParty,";
  if (main.split(A2).length - 1 !== 1) throw new Error("主程式錨點不是恰好 1 次：" + A2);

  var js = "(" + function (CFG) {
    var S = window.__roFlat = window.__roFlat || {};
    S.hook = function (W) {
      if (!W || W.__roFlatHooked || typeof W.damageEnemy !== "function") return;
      W.__roFlatHooked = true;
      var orig = W.damageEnemy.bind(W), cache = Object.create(null);
      function kindOf(src) {
        var v = cache[src];
        if (v !== undefined) return v;
        v = 0; // 0 = 不處理, 1 = 二轉, 2 = 進階二轉
        if (String(src).indexOf("advanced_") === 0) v = 2;
        else { var set = window.__roSJ; if (set && set.has(src)) v = 1; }
        return (cache[src] = v);
      }
      // 每個技能的「對齊倍數」（目標 DPS ÷ 你量到的 DPS），開機時算好
      var align = Object.create(null);
      for (var id in CFG.measured) {
        var m = +CFG.measured[id];
        if (m > 0) { var k = id.indexOf("advanced_") === 0 ? CFG.advRatio : CFG.secondRatio; align[id] = CFG.target * k / m; }
      }
      W.damageEnemy = function (e, t, s) {
        try {
          var src = s && s.src;
          if (src && t > 0 && !s.final && e && !e.dead) {
            var kind = kindOf(src), fixed = CFG.fixed[src];
            if (kind > 0) {
              var w = null, ws = W.weapons || [];
              for (var i = 0; i < ws.length; i++) if (ws[i].id === src) { w = ws[i]; break; }
              var cards = Math.max(0, ((w && (w.rank || w.level)) || 1) - 1);
              var share = CFG.share0 + (1 - CFG.share0) * Math.min(1, cards / CFG.fullCards);
              var mult;
              if (align[src] != null) mult = 1 + (align[src] - 1) * share;          // 對齊模式
              else mult = 1 + (kind === 2 ? CFG.advBonus : CFG.secondBonus) * share; // 一般加成
              t = t * mult * CFG.global;
            }
            if (fixed != null && fixed !== 1) t = t * fixed;
          }
        } catch (_) {}
        return orig(e, t, s);
      };
    };
  }.toString() + ")(" + JSON.stringify({ measured: MEASURED_DPS, target: TARGET_DPS, secondRatio: SECOND_RATIO, advRatio: ADVANCED_RATIO,
    secondBonus: SECOND_BONUS, advBonus: ADVANCED_BONUS, share0: SHARE0, fullCards: FULL_CARDS, global: GLOBAL_MULT, fixed: SKILL_FIXED }) + ");";

  var files = {}; files[slPath] = { edits: [[A1, "const SECOND_JOB_SKILL_IDS = (globalThis.__roSJ = new Set());"]] };
  ROMODS.register({ id: "skillflat", name: "二轉/進階二轉技能加成", version: "6", data: { files: files, js: js, main: [[A2, A2 + "window.__roFlat&&window.__roFlat.hook(W),"]] } });
})();
