/* RO Survivors「燈籠節扭蛋購買」MOD v1（MOD Loader 格式）
 * 在節慶主持人的「扭蛋」分頁，每種扭蛋旁新增「買×9」按鈕，用卡普拉點數購買：
 *   節慶扭蛋(紅) 10 萬點 / 白素貞扭蛋(白) 100 萬點 / 蛇王扭蛋(綠) 1000 萬點，每次 9 顆。
 * 只限單機／訪客存檔；線上帳號不顯示按鈕。 */
(function () {
  "use strict";
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);
  function cap(re, name) { var m = main.match(re); if (!m) throw new Error("遊戲主程式找不到「" + name + "」（遊戲更新過，此 MOD 需要更新）"); return m; }
  var qw = cap(/function (\w+)\(a\)\{const e=(\w+)\(\);e\.kafra=Math\.max\(0,Math\.round\(e\.kafra\+a\)\),(\w+)\(e\)\}/, "卡普拉點數扣款函式");
  var QW = qw[1], PT = qw[2], YO = qw[3];
  var FC = cap(/const ballId=(\w+)\[ball\];/, "扭蛋道具表")[1];
  if (main.indexOf("const localFestivalControls={") < 0) throw new Error("找不到單機節慶服務");

  var btn = '×${em}</button>${a===localFestivalControls?`<button class="ro-btn small fe-buy" data-buy="${z}"${i?" disabled":""} title="卡普拉點數：${' + PT + '().kafra??0}">買×9 · ${["10萬","100萬","1000萬"][z]}點</button>`:""}';
  var handler = 'qa("fe-gacha").querySelectorAll("[data-open]").forEach(z=>{z.onclick=()=>void D(Number(z.dataset.open),Number(z.dataset.n)||1)});' +
    'qa("fe-gacha").querySelectorAll("[data-buy]").forEach(z=>{z.onclick=()=>{const b=Number(z.dataset.buy),P=[1e5,1e6,1e7][b];if(i||a!==localFestivalControls||!(P>0))return;const st=' + PT + '();if((st.kafra??0)<P){r=`<span class="err">卡普拉點數不足（需要 ${P.toLocaleString()}，目前 ${(st.kafra??0).toLocaleString()}）</span>`;m();return}' +
    QW + '(-P);const mt={...' + PT + '().materials};mt[' + FC + '[b]]=(mt[' + FC + '[b]]??0)+9;' + YO + '({...' + PT + '(),materials:mt});r=`<span class="fe-hint">已用 ${P.toLocaleString()} 點購買 9 顆（剩 ${' + PT + '().kafra.toLocaleString()} 點）</span>`;try{H.ui("ef_coin",.4)}catch(_){}a.info().then(y=>{n={...n,balls:y.balls,frags:s(),incense:y.incense??0};c();m()})}})';
  var edits = [
    ["×${em}</button>", btn],
    ['qa("fe-gacha").querySelectorAll("[data-open]").forEach(z=>{z.onclick=()=>void D(Number(z.dataset.open),Number(z.dataset.n)||1)})', handler]
  ];
  edits.forEach(function (e) { var c = main.split(e[0]).length - 1; if (c !== 1) throw new Error("主程式錨點出現 " + c + " 次（需恰好 1 次）：" + e[0].slice(0, 40)); });
  ROMODS.register({ id: "festivalbuy", name: "燈籠節扭蛋購買", version: "1", data: { main: edits, css: ".gc-ball-btns{flex-wrap:wrap;justify-content:flex-end}.fe-buy{white-space:nowrap}" } });
})();
