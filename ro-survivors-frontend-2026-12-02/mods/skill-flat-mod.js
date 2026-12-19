/* RO Survivors「二轉／進階二轉技能加成」MOD v3（MOD Loader 格式）
 * v3 改成「倍率」：全職業二轉技能 +SECOND_BONUS、進階二轉技能 +ADVANCED_BONUS（乘在每一下傷害上）。
 *  - 隨「該技能已抽的升級卡張數」成長：0 張拿 SHARE0，抽到 FULL_CARDS 張拿滿。
 *  - 倍率會跟著你的裝備／卡片一起變強，不會像固定底傷那樣被放大幾百倍。
 *  - 多段打擊技能（暴風雪、怒雷強擊…）每一下都吃到加成。
 *  - SKILL_MULT：個別技能再額外乘上去（例：暴風雪）。數字 1 = 不額外加；小於 1 會把該技能加成壓低（0.5 = 少一半）。
 *  - 只動記憶體裡的遊戲，不改任何遊戲檔案；只在單機／訪客本機戰鬥生效。
 * 停用：網址加 ?nomod=skillflat */
(function () {
  "use strict";
  var SECOND_BONUS = 1.0;     // 二轉技能滿加成 +100% 傷害
  var ADVANCED_BONUS = 2.0;   // 進階二轉技能滿加成 +200% 傷害
  var SHARE0 = 0.2;          // 0 張卡時拿到的比例
  var FULL_CARDS = 10;       // 抽到幾張卡拿滿
  var SKILL_RATIO = { storm_gust: 0.5 }; // 個別技能再乘（暴風雪原本太弱，0.5 倍）；格式 技能id: 倍數
  var AREA_RATIO = 1;        // 保留參數：範圍技能比例（1=不分）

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

  var js = "(" + function (SECOND, ADV, SH0, FULLC, AREAR, SKR) {
    var S = window.__roFlat = window.__roFlat || {};
    S.hook = function (W) {
      if (!W || W.__roFlatHooked || typeof W.damageEnemy !== "function") return;
      W.__roFlatHooked = true;
      var orig = W.damageEnemy.bind(W), cache = Object.create(null);
      function flatOf(src) {
        var v = cache[src];
        if (v !== undefined) return v;
        v = 0;
        if (String(src).indexOf("advanced_") === 0) v = ADV;
        else { var set = window.__roSJ; if (set && set.has(src)) v = SECOND; }
        return (cache[src] = v);
      }
      W.damageEnemy = function (e, t, s) {
        try {
          var src = s && s.src;
          if (src && t > 0 && !s.final && e && !e.dead) {
            var bonus = flatOf(src), extra = SKR[src];
            if (bonus > 0 || (extra != null && extra !== 1)) {
              var w = null, ws = W.weapons || [];
              for (var i = 0; i < ws.length; i++) if (ws[i].id === src) { w = ws[i]; break; }
              var cards = Math.max(0, ((w && (w.rank || w.level)) || 1) - 1);
              var share = SH0 + (1 - SH0) * Math.min(1, cards / FULLC);
              var mult = 1 + bonus * share;
              if (extra != null) mult *= 1 + (extra - 1) * share;
              t = t * mult;
            }
          }
        } catch (_) {}
        return orig(e, t, s);
      };
    };
  }.toString() + ")(" + SECOND_BONUS + "," + ADVANCED_BONUS + "," + SHARE0 + "," + FULL_CARDS + "," + AREA_RATIO + "," + JSON.stringify(SKILL_RATIO) + ");";

  var files = {}; files[slPath] = { edits: [[A1, "const SECOND_JOB_SKILL_IDS = (globalThis.__roSJ = new Set());"]] };
  ROMODS.register({ id: "skillflat", name: "二轉/進階二轉技能加成", version: "3", data: { files: files, js: js, main: [[A2, A2 + "window.__roFlat&&window.__roFlat.hook(W),"]] } });
})();
