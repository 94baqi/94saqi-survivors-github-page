/* RO Survivors「珠寶商大量製作」MOD v2（MOD Loader 格式）
 * 在珠寶商的「製作」分頁加入「製作數量」：可直接輸入數量，或用 －／＋／+10／最大 按鈕調整，
 * 下方即時顯示這次會消耗的寶石粉與卡普拉點數（以及目前持有量，不夠時標紅並提示最多可做幾顆）。
 * 數量大於 1 時，按「製作 ×N」會先跳出確認框（寶石名稱、數量、消耗與剩餘），按「確認製作」才會真的製作；
 *   改數量或按取消都不會扣任何東西。做完顯示各品質各做出幾顆。
 * 單機存檔：一次結算、只寫一次存檔，機率與原本單顆製作完全相同（35／30／20／11.5／3.5%）。
 * 線上帳號：逐顆送給伺服器製作，中途失敗會停下並顯示已完成的數量。 */
(function () {
  "use strict";
  var MAXQ = 9999;

  /* ---- 以下兩段會被原樣插入遊戲主程式的珠寶商視窗中（使用主程式內的變數） ---- */
  var jwQ = (F, ht) => {
    const row = Dt("jw-qtyrow"), cost = Dt("jw-costq");
    if (!row || !cost) return;
    const hd = Pt().dust ?? 0, hk = Ho() ?? 0;
    const can = Math.min(Math.floor(hd / Tr), Math.floor(hk / Ar));
    const mx = Math.max(1, Math.min(9999, can));
    window.__jwQty = Math.max(1, Math.min(9999, Math.floor(window.__jwQty || 1)));
    row.innerHTML = `<span>製作數量</span><button class="ro-btn small" data-jq="-1">－</button><input id="jw-qty" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${window.__jwQty}"><button class="ro-btn small" data-jq="1">＋</button><button class="ro-btn small" data-jq="10">+10</button><button class="ro-btn small" data-jq="max">最大（${mx}）</button>`;
    const upd = () => {
      const cf = Dt("jw-content")?.querySelector(".jw-confirm"); if (cf && Number(cf.dataset.q) !== window.__jwQty) { cf.remove(); n = ""; }
      const Q = window.__jwQty, nd = Tr * Q, nk = Ar * Q, okd = hd >= nd, okk = hk >= nk;
      cost.innerHTML = `消耗：<span class="${okd ? "" : "jw-short"}">寶石粉 ${Dl(nd)}</span> + <span class="${okk ? "" : "jw-short"}">卡普拉點數 ${Dl(nk)}</span><div class="jw-have">持有：寶石粉 ${Dl(hd)} · 卡普拉點數 ${Dl(hk)}${okd && okk ? "" : ` · <span class="jw-short">不足，最多可製作 ${Math.max(0, can)} 顆</span>`}</div>`;
      ht.textContent = d("Craftear") + (Q > 1 ? ` ×${Q}` : "");
      ht.disabled = !F || !okd || !okk || br || !!Dt("jw-content")?.querySelector(".jw-confirm");
    };
    const inp = row.querySelector("#jw-qty");
    inp.oninput = () => { const v = Math.floor(Number(inp.value)); if (v >= 1) { window.__jwQty = Math.min(9999, v); upd(); } };
    inp.onchange = () => { inp.value = window.__jwQty; };
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); inp.onchange(); ht.disabled || ht.click(); } };
    row.querySelectorAll("[data-jq]").forEach(B => B.onclick = () => {
      const k = B.dataset.jq;
      window.__jwQty = k === "max" ? mx : Math.max(1, Math.min(9999, window.__jwQty + Number(k)));
      inp.value = window.__jwQty;
      upd();
    });
    upd();
  };

  var jwAsk = G => {
    const Q = window.__jwQty, V0 = na(`${G}.0`), hd = Pt().dust ?? 0, hk = Ho() ?? 0;
    if (!V0 || hd < Tr * Q || hk < Ar * Q) return;
    c = null;
    n = `<div class="jw-confirm" data-q="${Q}"><b>確認批量製作</b><div>寶石：<b>${Yt(Yn(V0))}</b> × <b>${Q}</b> 顆（品質隨機，機率同上表）</div><div>消耗：寶石粉 <b>${Dl(Tr * Q)}</b>（剩 ${Dl(hd - Tr * Q)}）＋ 卡普拉點數 <b>${Dl(Ar * Q)}</b>（剩 ${Dl(hk - Ar * Q)}）</div><div class="jw-confirm-btns"><button class="ro-btn small" data-jwno>取消</button><button class="ro-btn small primary" data-jwok>確認製作 ×${Q}</button></div></div>`;
    p();
    const box = Dt("jw-content").querySelector(".jw-confirm");
    if (!box) return;
    Dt("jw-go").disabled = true;
    box.querySelector("[data-jwno]").onclick = () => { n = ""; p(); };
    box.querySelector("[data-jwok]").onclick = () => { if (br) return; n = ""; jwBulk(G, Q); };
  };

  var jwBulk = (G, Q) => {
    const V0 = na(`${G}.0`);
    u = i, c = null, n = "", p();
    b(async () => {
      try {
        const cnt = [0, 0, 0, 0, 0], O = performance.now();
        let done = 0, err = null;
        if (local) {
          const s0 = Pt();
          if (!V0 || !skillJewels.canCraft(a && st(a), V0)) throw new Error(Cg());
          const dd = s0.dust ?? 0, kk = s0.kafra ?? 0;
          if (dd < Tr * Q || kk < Ar * Q) throw new Error(d("Ya no tienes lo necesario para hacerlo."));
          const tw = A5.reduce((x, y) => x + y, 0), jw = { ...(s0.jewels ?? {}) };
          for (let k = 0; k < Q; k++) {
            const roll = Math.random() * tw;
            let ql = 0, cu = A5[0];
            while (ql < A5.length - 1 && roll >= cu) cu += A5[++ql];
            const key = f_({ ...V0, quality: ql });
            jw[key] = (jw[key] ?? 0) + 1;
            cnt[ql]++;
          }
          Yo({ ...s0, dust: dd - Tr * Q, kafra: kk - Ar * Q, jewels: jw });
          done = Q;
        } else {
          for (let k = 0; k < Q; k++) {
            try { const key = await PB(G, a); cnt[na(key)?.quality ?? 0]++; done++; }
            catch (e) { err = e; break; }
          }
          if (!done && err) throw err;
        }
        const wait = YU - (performance.now() - O);
        wait > 0 && await new Promise(J => setTimeout(J, wait));
        { const s1 = Pt(), left = Math.min(Math.floor((s1.dust ?? 0) / Tr), Math.floor((s1.kafra ?? 0) / Ar)); if (window.__jwQty > left) window.__jwQty = Math.max(1, left); }
        const best = cnt.reduce((m, v, ql) => v ? ql : m, 0);
        H.ui(best >= 3 ? "ef_angelus" : "bs_refinesuccess", .5);
        n = `<div class="jw-bulk"><b>已製作 ${done} 顆 ${Yt(Yn(V0))}</b><div class="jw-bulk-q">${Ue.map((x, ql) => cnt[ql] ? `<span style="color:${ql ? ia(ql) : "#9aa8c8"}">${Yt(x.name)} ×${cnt[ql]}</span>` : "").join("")}</div><small>消耗寶石粉 ${Dl(Tr * done)}、卡普拉點數 ${Dl(Ar * done)}</small>${err ? `<div class="jw-short">第 ${done + 1} 顆失敗：${Yt(err.message)}</div>` : ""}</div>`;
      } finally { u = null; }
    });
  };
  /* ---- 插入段結束 ---- */

  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);

  var costOld = '<div class="jw-cost"><span class="${oe?"":"jw-short"}">${d("{n} de gem dust",{n:Tr})}</span> + <span class="${Ie?"":"jw-short"}">${d("{n} Puntos Kafra",{n:Dl(Ar)})}</span></div>';
  var edits = [
    [costOld, '<div class="jw-qty" id="jw-qtyrow"></div><div class="jw-cost" id="jw-costq"></div>'],
    ["ht.disabled=!F||!oe||!Ie||br,", "ht.disabled=!F||!oe||!Ie||br,jwQ(F,ht),"],
    ["q=()=>{const G=T();if(!G||br)return;",
     "jwQ=" + String(jwQ) + ",jwAsk=" + String(jwAsk) + ",jwBulk=" + String(jwBulk) +
     ",q=()=>{const G=T();if(!G||br)return;if((window.__jwQty||1)>1)return jwAsk(G);"]
  ];
  edits.forEach(function (e) {
    var c = main.split(e[0]).length - 1;
    if (c !== 1) throw new Error("主程式錨點出現 " + c + " 次（需恰好 1 次，遊戲更新過，此 MOD 需要更新）：" + e[0].slice(0, 40));
  });
  ["const standaloneJeweler=createStandaloneJeweler(", "skillJewels.canCraft(", "const local=isStandaloneGame();"].forEach(function (k) {
    if (main.indexOf(k) < 0) throw new Error("主程式找不到「" + k + "」（遊戲更新過，此 MOD 需要更新）");
  });

  ROMODS.register({
    id: "jewelerbulk", name: "珠寶商大量製作", version: "2",
    data: {
      main: edits,
      css: ".jw-qty{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;margin-top:10px;font-weight:800}" +
        ".jw-qty input{width:86px;padding:4px 6px;font:inherit;text-align:center;border-radius:6px;border:1px solid #6b7a9e;background:#fff;color:#1d2433;font-weight:800}" +
        ".jw-have{font-size:12px;font-weight:600;opacity:.85;margin-top:2px}" +
        ".jw-bulk{margin-top:10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.06)}" +
        ".jw-confirm{margin-top:10px;padding:10px 12px;border-radius:8px;border:2px solid #e0a63a;background:rgba(224,166,58,.12);display:grid;gap:4px}" +
        ".jw-confirm-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:4px}" +
        ".jw-bulk-q{display:flex;flex-wrap:wrap;gap:4px 12px;margin:4px 0;font-weight:800}"
    }
  });
})();
