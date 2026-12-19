/* RO Survivors「地面範圍技能：範圍內全部受傷」MOD v1（MOD Loader 格式）
 *
 * 問題：隕石、暴風雪、怒雷強擊這類技能，是在範圍內「隨機落點」，每個落點只打中落點周圍一小圈的敵人。
 *      落點比範圍小很多，所以範圍內大部分敵人（單體靶更是）一次施放只被打到 1～2 下，傷害很低。
 * 做法：被列在 FULL_SKILLS 的技能，每一個落點（每一擊）改成打到「整個施放範圍內」的所有敵人。
 *      落點的特效不變，只改誰會受傷。每一下傷害數字不變，只是不再漏打。
 * ⚠ 這會大幅提高這些技能的傷害（單體靶約 5～8 倍）。裝了之後，請重新量各技能 DPS 再校準。
 * 想調整：改下面的「設定區」。停用：網址加 ?nomod=fullarea
 */
(function () {
  "use strict";
  // ───────────────────────── 設定區 ─────────────────────────
  var FULL_SKILLS = ["storm_gust", "lord_of_vermilion", "meteor_storm"]; // 要改成「範圍內全受傷」的技能id（可再加，如 "heavens_drive"）
  var COVER = 1.0;   // 覆蓋程度：1 = 整個施放範圍；0.5 = 一半半徑；0 = 等於不改
  // ────────────────────────────────────────────────────────
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);
  var sl = main.match(/soul_linker-[\w-]+\.js/);
  if (!sl) throw new Error("遊戲主程式找不到技能模組（遊戲更新過，此 MOD 需要更新）");
  var slPath = "build/" + sl[0], slText = get(slPath);
  var OLD = "for(const C of a.enemiesInRadius(y,M,u)){let E=h;g&&!g.has(C)&&(g.add(C),E=v),a.damageEnemy(C,m,{fromX:y,fromY:M,...E})}";
  if (slText.split(OLD).length - 1 !== 1) throw new Error("技能模組找不到落點傷害程式（遊戲更新過，此 MOD 需要更新）");
  var NEW = "for(const C of (window.__roFull?window.__roFull(a,this.id,i,l,c,u,y,M):a.enemiesInRadius(y,M,u))){let E=h;g&&!g.has(C)&&(g.add(C),E=v),a.damageEnemy(C,m,{fromX:y,fromY:M,...E})}";

  var js = "(" + function (LIST, COVER) {
    var set = Object.create(null);
    LIST.forEach(function (id) { set[id] = 1; });
    // game, 技能id, 施放中心 cx,cy, 範圍半徑 area, 落點半徑 tr, 本次落點 tx,ty
    window.__roFull = function (game, id, cx, cy, area, tr, tx, ty) {
      if (!set[id] || COVER <= 0) return game.enemiesInRadius(tx, ty, tr);
      var R = Math.max(tr, (area + tr) * COVER);
      return game.enemiesInRadius(cx, cy, R);
    };
  }.toString() + ")(" + JSON.stringify(FULL_SKILLS) + "," + COVER + ");";

  var files = {}; files[slPath] = { edits: [[OLD, NEW]] };
  ROMODS.register({ id: "fullarea", name: "地面範圍技能：範圍內全受傷", version: "1", data: { files: files, js: js } });
})();
