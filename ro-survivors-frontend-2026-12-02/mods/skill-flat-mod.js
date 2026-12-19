/* RO Survivors「二轉／進階二轉技能固定底傷」MOD v2（MOD Loader 格式）
 * 全職業「二轉技能」每次施放、每個目標額外 +SECOND_FLAT 底傷；「進階二轉技能」額外 +ADVANCED_FLAT。
 *  - 「每次施放加一次」：同一技能在同一目標身上，一個冷卻時間內只加一次（多段、持續跳傷的技能不會每一下都加）。
 *  - 加在傷害公式的「底傷」上（還會被爆擊、加傷、BOSS 倍率等乘算），不是最後的固定數字。
 *  - 只動記憶體裡的遊戲，不改任何遊戲檔案；只在單機／訪客本機戰鬥生效。
 *  - v2：加成隨「該技能已抽的升級卡張數」成長：0 張只拿 SHARE0（15%），抽到 +10 張時拿滿；範圍技能只拿 AREA_RATIO（50%），避免範圍技搶過單體技。
 * 想調數字：改下面兩行常數，或加 ?nomod=skillflat 暫時停用。 */
(function () {
  "use strict";
  var SECOND_FLAT = 300;     // 二轉技能「滿加成」時每次施放的固定底傷（+10 張卡時）
  var ADVANCED_FLAT = 600;   // 進階二轉技能「滿加成」時每次施放的固定底傷
  var SHARE0 = 0.15;         // 0 張卡時拿到的比例
  var FULL_CARDS = 10;       // 抽到幾張卡拿滿
  var SKILL_RATIO = { jupitel_thunder: 0.4 }; // 個別技能再縮放（雷鳴術本身單體已很強，只給 40%）；想改別的技能照格式加
  var AREA_RATIO = 0.5;      // 範圍技能的比例（單體技能 = 1）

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
            var flat = flatOf(src);
            if (flat > 0) {
              var w = null, ws = W.weapons || [];
              for (var i = 0; i < ws.length; i++) if (ws[i].id === src) { w = ws[i]; break; }
              var cards = Math.max(0, ((w && w.level) || 1) - 1);
              var share = SH0 + (1 - SH0) * Math.min(1, cards / FULLC);
              if (w && w.castKind && w.castKind !== "single") share *= AREAR;
              if (SKR[src] != null) share *= SKR[src];
              flat = flat * share;
              var win = Math.max(0.25, ((w && w.cdTotal > 0) ? w.cdTotal : 1) * 0.9);
              var m = e.__roFlat || (e.__roFlat = {});
              if (m[src] === undefined || W.time - m[src] >= win) { m[src] = W.time; t = t + flat; }
            }
          }
        } catch (_) {}
        return orig(e, t, s);
      };
    };
  }.toString() + ")(" + SECOND_FLAT + "," + ADVANCED_FLAT + "," + SHARE0 + "," + FULL_CARDS + "," + AREA_RATIO + "," + JSON.stringify(SKILL_RATIO) + ");";

  var files = {}; files[slPath] = { edits: [[A1, "const SECOND_JOB_SKILL_IDS = (globalThis.__roSJ = new Set());"]] };
  ROMODS.register({ id: "skillflat", name: "二轉/進階二轉固定底傷", version: "2", data: { files: files, js: js, main: [[A2, A2 + "window.__roFlat&&window.__roFlat.hook(W),"]] } });
})();
