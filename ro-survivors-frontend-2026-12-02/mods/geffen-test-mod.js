/* RO Survivors「密穴測試場」MOD v7（MOD Loader 格式）
 * 廣場 NPC「密穴測試場」：點擊要輸入密碼 → 設定 → 進入「吉芬地下密穴 2 樓」真正的地圖；選了蛇王則改在「龍之城燈籠祭」。
 * 功能：技能測試場的「寶箱 5 樣(+10)」「開場 15 張升級卡」（選了技能才有）＋怪物種類／數量自選（原始數值或關卡強化數值）；
 *       全數擊敗後自動吸取掉落物並走遊戲正式結算，經驗／裝備／卡片／寶石照正常規則帶出。
 * 只限單機／訪客模式。南門不受影響。遊戲更新導致找不到錨點時，載入器會顯示本 MOD 失敗原因，其他 MOD 照常。 */
(function () {
  "use strict";
  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);
  function cap(re, name) { var m = main.match(re); if (!m) throw new Error("遊戲主程式找不到「" + name + "」（遊戲更新過，此 MOD 需要更新）"); return m; }
  // 關卡表：新版寫法 if (!raid && !pt[s]) s="prontera"; 舊版寫法 pt[s]||(s="prontera")。兩種都認得
  var pm = cap(/!(\w+)\[s\]\)\s*s\s*=\s*"prontera"|(\w+)\[s\]\|\|\(s="prontera"\)/, "關卡表"), PT = pm[1] || pm[2];
  var yv = cap(/async function (\w+)\(a,e,t=(\w+)\(\),s="prontera"/, "進場函式"), YV = yv[1], NR = yv[2];
  var ZI = cap(/async function (\w+)\(\.\.\.a\)\{if\(!(\w+)\)\{\2=!0;try\{await \w+\(\.\.\.a\)/, "進場守門函式")[1];
  var WE = cap(/if\((\w+)\[e\.id\]\.kind==="weapon"\)\{const t=this\.weapons/, "技能表")[1];
  var D = cap(/\$\{(\w+)\("Hueco libre"\)\}/, "翻譯函式")[1];
  var XS = cap(/runItemName\(e,t\)\{var s,n;return\(\(s=(\w+)\[t\]\)==null\?void 0:s\.name\)/, "寶箱道具表")[1];
  var ex = cap(/\{(\w+)\(\),i==="dev"\?(\w+)\(\):partyReturn\?partyReturn\(\):u==="title"\?(\w+)\(\):(\w+)\(i\)\}/, "返回廣場函式"), CL = ex[1], OS = ex[4];
  var lv = cap(/(\w+)\(\),(\w+)\(U,void 0,B,e\);return\}/, "離開廣場進場流程"), WS = lv[1];
  var AN = cap(/:\{\.\.\.(\w+)\};if\(t\)return t\(B\)/, "預設難度")[1];
  var RE = cap(/(\w+)\.icons\.get\(we\[a\.classDef\.start\]\.icon\)/, "圖示庫")[1];
  var XE = cap(/const n=(\w+)\[e\],o=this\.spawnEnemy\(e,this\.mobHp,!1,\{x:t,y:s\}\)/, "怪物表")[1];
  var END = cap(/function (\w+)\(a,e=!1\)\{var \w+;(?:if\(\w+\?\.isSkillTest\)return \w+\.exitPractice\(\);)?if\(!(\w+)\|\|!(\w+)\)return;if\(\2\.endless\)/, "結算函式")[1];

  // 依編號讀取「最新存檔」的角色（正規出征也是用它）
  var GETC = cap(/function (\w+)\(a\)\{return \w+\(\)\.find\(e=>e\.id===a\)\}/, "讀取角色函式")[1];

  // 寵物表（可有可無：找不到時只是不顯示「沒有掉落」那一行）
  var pt0 = main.match(/const h=([\w$]+)\[e\.def\.id\],festivalEgg=/), PETS = pt0 ? pt0[1] : "null";

  var REFS = "{PETS:" + PETS + ",GETC:" + GETC + ",WE:" + WE + ",D:" + D + ",XS:" + XS + ",ZI:" + ZI + ",NR:" + NR + ",CL:" + CL + ",OS:" + OS + ",WS:" + WS + ",AN:" + AN + ",RE:" + RE + ",XE:" + XE + ",END:" + END + ",ST:isStandaloneGame}";

  /* ===================== 頁面端程式（密碼、面板、生怪、結算） ===================== */
function panel() {
  "use strict";
  var S = window.__roGT = window.__roGT || {};
  var PW_HASH = 3939352015245688, MAXN = 400;
  var MONS = [];
  var SLOTS = [["potion", "藥水"], ["elixir", "萬能藥"], ["blessing", "祝福"], ["dish", "料理"], ["deity", "神器"]];
  var ASP = { dmg: "傷害", cd: "冷卻縮減", count: "數量", targets: "目標數量", area: "範圍", reach: "射程", pierce: "穿透", speed: "速度", duration: "持續時間" };
  var TAGS = { projectile: "投射", melee: "近戰", ground: "地面", aura: "範圍", orbit: "環繞", ranged_strike: "遠擊", magic: "魔法", physical: "物理", hybrid: "混合", single: "單體", area: "範圍", multi: "多目標", pierce: "穿透", return: "回力", persistent: "持續", burst: "爆發", cast: "詠唱", fire: "火", water: "水", wind: "風", earth: "地", holy: "聖", ghost: "念", neutral: "無屬性" };
  var Q_COLOR = "#8fa0c0";
  var cfg = { skill: null, mode: "orig", god: false, mult: 1, picks: 15, counts: {}, items: {} };
  var R = null, root = null, hud = null, ctxChar = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function tr(s) { try { return R.D(s); } catch (e) { return s; } }
  function sname(id) { var s = R.WE[id]; return tr((s && s.name) || id); }
  function icon(id) { try { return R.RE.icons.get(R.WE[id].icon) || ""; } catch (e) { return ""; } }
  function tagText(id) { var t = (R.WE[id] && R.WE[id].tags) || [], seen = {}, o = []; t.join("/").split("/").forEach(function (x) { if (TAGS[x] && !seen[x]) { seen[x] = 1; o.push(TAGS[x]); } }); return o.slice(0, 5).join("・"); }
  function nfmt(n) { return Math.round(n).toLocaleString(); }
  function h53(str) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); }
  function mk(cls, h) { var e = document.createElement("div"); e.className = cls; if (h != null) e.innerHTML = h; return e; }
  function guardKeys(node) { ["keydown", "keyup", "keypress"].forEach(function (t) { node.addEventListener(t, function (e) { e.stopPropagation(); }); }); }
  function close() { if (root) { root.remove(); root = null; } if (S.keyH) { window.removeEventListener("keydown", S.keyH, true); S.keyH = null; } }
  function wipeRun() {
    if (!S.cur) return;
    try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (k && k.indexOf("run.v1.") >= 0) { var j = null; try { j = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (j && j.stage === S.cur.stage) localStorage.removeItem(k); } } } catch (e) {}
  }
  window.addEventListener("pagehide", wipeRun);
  function mdef(id) { try { return R.XE[id] || null; } catch (e) { return null; } }
  var ZH = { geffen_whisper: "白幽靈", geffen_hunter_fly: "赤蒼蠅", geffen_ghoul: "綠腐屍", marionette: "傀儡娃娃", deviruchi: "小惡魔", nightmare: "夢魘", nightmare_lord: "夢魘領主", mighty_deviruchi: "雄壯小惡魔", doppelganger: "死靈" };
  function mname(id) { if (ZH[id]) return ZH[id]; var d = mdef(id); return d ? tr(d.name) : id; }
  function skills() {
    var out = [];
    Object.keys(R.WE).forEach(function (id) {
      var s = R.WE[id]; if (!s || s.kind !== "weapon" || !s.create) return;
      var t = s.tags || []; if (t.indexOf("basic") >= 0 || t.indexOf("buff") >= 0) return;
      out.push(id);
    });
    out.sort(function (a, b) { return sname(a) < sname(b) ? -1 : 1; });
    return out;
  }
  function itemsOf(slot) { var o = []; Object.keys(R.XS).forEach(function (id) { var d = R.XS[id]; if (d && d.slot === slot) o.push(id); }); return o; }
  function itemVals(d) { var v = d.range[0]; if (d.unit) v = Math.round(v); return Array(11).fill(v); }
  function itemText(id) {
    try { var d = R.XS[id], v = itemVals(d), t = d.stack ? 1 - v.reduce(function (o, s) { return o * (1 - s); }, 1) : v.reduce(function (o, s) { return o + s; }, 0); return String(d.text(t)).replace(/<[^>]+>/g, ""); } catch (e) { return ""; }
  }

  /* ---------------- 關卡：以真正的「吉芬地下密穴 2 樓」為底，只在進場瞬間替換 ---------------- */
  // 有選蛇王 → 龍之城燈籠祭；其他 → 吉芬地下密穴 2 樓。掉落照所在地圖的正式規則。
  var MAPS = { geffen_dungeon: "吉芬地下密穴 2 樓", louyang: "龍之城燈籠祭" };
  function stageKey(counts) { return counts.dark_snake_lord > 0 ? "louyang" : "geffen_dungeon"; }
  S.stage = function (pt, counts) {
    var key = stageKey(counts), b = pt[key]; if (!b) throw new Error("找不到關卡：" + MAPS[key]);
    var ids = Object.keys(counts), pool = [], bosses = [];
    ids.forEach(function (id) { var d = mdef(id); if (d && d.boss) bosses.push({ t: 99999, id: id }); else pool.push(id); });
    if (!pool.length) pool.push(b.waves[0].pool[0]);
    if (!bosses.length) bosses.push({ t: 99999, id: "nightmare_lord" });
    // rare 拿掉：燈籠祭原本會自動消耗香、並額外叫出一隻蛇王
    var test = Object.assign({}, b, { waves: [{ from: 0, to: 1e9, pool: pool, perSecond: 0, maxAlive: 0 }], bosses: bosses, runLength: 7200, rare: undefined });
    S.swap = { key: key, base: b, test: test }; pt[key] = test;
    return key;
  };
  function restore() { var pt = window.__roGTpt, w = S.swap; if (pt && w && pt[w.key] === w.test) pt[w.key] = w.base; S.swap = null; }

  /* ---------------- 密碼 ---------------- */
  S.open = function (a, refs) {
    R = refs; S.R = R; ctxChar = a; close();
    var standalone = true; try { standalone = !!R.ST(); } catch (e) {}
    if (!standalone) { notice("密穴測試場只能在單機／訪客模式使用。"); return; }
    if (S.ok) { config(); return; }
    root = mk("overlay rogt-ov");
    root.innerHTML = '<div class="ro-window rogt-pw"><div class="ro-title">密穴測試場</div><div class="ro-body">' +
      '<p class="rogt-muted" style="margin:0 0 8px">請輸入密碼開啟測試場。</p><input class="rogt-input" id="rogt-pw" type="password" autocomplete="off" placeholder="密碼">' +
      '<div class="rogt-msg" id="rogt-pm"></div></div><div class="btn-row pad"><span class="spacer"></span><button class="ro-btn" id="rogt-px">取消</button><button class="ro-btn primary" id="rogt-po">確定</button></div></div>';
    document.body.appendChild(root); guardKeys(root);
    var inp = root.querySelector("#rogt-pw"), msg = root.querySelector("#rogt-pm");
    function go() { if (h53(inp.value) === PW_HASH) { S.ok = true; close(); config(); } else { msg.textContent = "密碼錯誤"; inp.value = ""; inp.focus(); } }
    root.querySelector("#rogt-po").onclick = go; root.querySelector("#rogt-px").onclick = close;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    S.keyH = function (e) { if (e.key === "Escape") close(); }; window.addEventListener("keydown", S.keyH, true);
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 30);
  };
  function notice(t) {
    close(); root = mk("overlay rogt-ov");
    root.innerHTML = '<div class="ro-window rogt-pw"><div class="ro-title">密穴測試場</div><div class="ro-body"><p style="margin:0">' + esc(t) + '</p></div><div class="btn-row pad"><span class="spacer"></span><button class="ro-btn primary" id="rogt-nx">好</button></div></div>';
    document.body.appendChild(root); guardKeys(root); root.querySelector("#rogt-nx").onclick = close;
  }

  /* ---------------- 設定面板 ---------------- */
  function config() {
    close(); root = mk("overlay rogt-ov");
    var ss = skills();
    MONS = Object.keys(R.XE).sort(function (x, y) { var a = R.XE[x], b = R.XE[y]; return (a.level - b.level) || (mname(x) < mname(y) ? -1 : 1); });
    var h = '<div class="ro-window rogt-win"><div class="ro-title">密穴測試場　<small id="rogt-map">吉芬地下密穴 2 樓</small></div><div class="ro-body rogt-body">' +
      '<div class="rogt-left"><div class="rogt-h">① 技能 <small>（可不選）</small></div><input class="rogt-search" placeholder="搜尋技能名稱…"><div class="rogt-list">' +
      '<div class="choice rogt-skill focus" data-id=""><div><b>不指定（用角色原本技能）</b><small>正常戰鬥、正常升級</small></div></div>' +
      ss.map(function (id) { return '<div class="choice rogt-skill" data-id="' + esc(id) + '"><img src="' + esc(icon(id)) + '" alt=""><div><b>' + esc(sname(id)) + '</b><small>' + esc(tagText(id)) + '</small></div></div>'; }).join("") + '</div>' +
      '<div class="rogt-note" id="rogt-skn">選了技能：只帶這個技能，進場後自選升級卡，戰鬥中不再升級。</div>' +
      '<label class="rogt-chk" style="margin-top:6px">升級卡張數 <select id="rogt-picks"><option>15</option><option>30</option><option>60</option><option>100</option><option>150</option></select> 張</label></div>' +
      '<div class="rogt-right"><div class="rogt-h">② 怪物與數量 <small>（遊戲全部 ' + MONS.length + ' 種，可混搭，合計最多 ' + MAXN + '）</small></div>' +
      '<div class="rogt-modes"><button class="ro-btn active" data-mode="orig"><b>原始數值</b><small>圖鑑原始 HP／攻擊</small></button><button class="ro-btn" data-mode="stage"><b>關卡強化</b><small>該地圖開場強度</small></button></div>' +
      '<input class="rogt-search" id="rogt-mq" placeholder="搜尋怪物名稱／代號…"><div class="rogt-fl"><button class="ro-btn active" data-fl="">全部</button><button class="ro-btn" data-fl="mob">小怪</button><button class="ro-btn" data-fl="mini">小王</button><button class="ro-btn" data-fl="mvp">MVP</button><button class="ro-btn" data-fl="on">已選</button></div>' +
      '<div class="rogt-mons">' + MONS.map(function (id) {
        var d = mdef(id) || {}, tag = d.boss === "mvp" ? ' <i class="rogt-tag mvp">MVP</i>' : d.boss ? ' <i class="rogt-tag mini">小王</i>' : "";
        return '<div class="rogt-mon" data-m="' + id + '" data-k="' + (d.boss || "mob") + '" data-s="' + esc((mname(id) + " " + id).toLowerCase()) + '"><div class="rogt-mi"><b>' + esc(mname(id)) + '</b>' + tag + '<small>Lv ' + esc(d.level || "?") + ' ・ HP ' + nfmt(d.hp || 0) + ' ・ 攻擊 ' + nfmt(d.damage || 0) + '</small></div>' +
          '<div class="rogt-cnt"><button data-d="-10">−10</button><button data-d="-1">−</button><input type="number" min="0" max="' + MAXN + '" value="0" data-n="' + id + '"><button data-d="1">＋</button><button data-d="10">＋10</button></div></div>';
      }).join("") + '</div>' +
      '<div class="rogt-quick"><button class="ro-btn" id="rogt-q0">全部清零</button><span class="rogt-muted" id="rogt-tot">合計 0</span></div>' +
      '<label class="rogt-chk"><input type="checkbox" id="rogt-god"> 測試用：血量永遠回滿（不會死亡）</label>' +
      '<label class="rogt-chk" style="margin-top:4px">玩家傷害倍率 <select id="rogt-mult"><option value="1">×1（原本）</option><option value="3">×3</option><option value="10">×10</option><option value="50">×50</option><option value="200">×200</option><option value="1000">×1000</option></select> <small class="rogt-muted">打 BOSS 傷害不夠時調高</small></label>' +
      '<div class="rogt-h" style="margin-top:8px">③ 寶箱 <small>（各 +10 ・ 白色品質）</small></div><div class="rogt-chests">' +
      SLOTS.map(function (p) { return '<div class="rogt-chest"><label>' + p[1] + '</label><select data-slot="' + p[0] + '"><option value="">不裝</option>' + itemsOf(p[0]).map(function (id) { return '<option value="' + esc(id) + '">' + esc(tr(R.XS[id].name)) + '</option>'; }).join("") + '</select><small data-eff="' + p[0] + '"></small></div>'; }).join("") + '</div>' +
      '<div class="rogt-note">全數擊敗後會自動吸取掉落物並結算；經驗、裝備、卡片、寶石都照正常規則帶出。</div></div>' +
      '</div><div class="btn-row pad"><span class="rogt-msg" id="rogt-msg"></span><span class="spacer"></span><button class="ro-btn" id="rogt-x">取消</button><button class="ro-btn primary" id="rogt-go">進入測試場</button></div></div>';
    root.innerHTML = h; document.body.appendChild(root); guardKeys(root);
    var q = root.querySelector(".rogt-search"), list = root.querySelector(".rogt-list");
    cfg.skill = null; cfg.mode = "orig"; cfg.god = false; cfg.counts = {}; cfg.items = {};
    q.addEventListener("input", function () { var t = q.value.trim().toLowerCase(); Array.prototype.forEach.call(list.children, function (r) { r.style.display = (!t || r.textContent.toLowerCase().indexOf(t) >= 0 || (r.dataset.id || "").toLowerCase().indexOf(t) >= 0) ? "" : "none"; }); });
    list.addEventListener("click", function (e) {
      var r = e.target.closest(".rogt-skill"); if (!r) return;
      Array.prototype.forEach.call(list.children, function (c) { c.classList.remove("focus"); }); r.classList.add("focus"); cfg.skill = r.dataset.id || null;
    });
    root.querySelector(".rogt-modes").addEventListener("click", function (e) {
      var b = e.target.closest("[data-mode]"); if (!b) return; cfg.mode = b.dataset.mode;
      Array.prototype.forEach.call(root.querySelectorAll("[data-mode]"), function (x) { x.classList.toggle("active", x === b); });
    });
    function inputs() { return Array.prototype.slice.call(root.querySelectorAll("input[data-n]")); }
    function total() { var t = 0; inputs().forEach(function (i) { t += Math.max(0, Math.floor(+i.value || 0)); }); root.querySelector("#rogt-tot").textContent = "合計 " + t; var sn = root.querySelector("input[data-n=dark_snake_lord]"); root.querySelector("#rogt-map").textContent = MAPS[stageKey({ dark_snake_lord: sn ? +sn.value : 0 })]; return t; }
    function setN(i, v) { v = Math.max(0, Math.min(MAXN, Math.floor(+v || 0))); i.value = v; total(); }
    root.querySelector(".rogt-mons").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-d]"); if (!b) return;
      var i = b.closest(".rogt-mon").querySelector("input[data-n]"); setN(i, (+i.value || 0) + (+b.dataset.d));
    });
    inputs().forEach(function (i) { i.addEventListener("input", total); i.addEventListener("change", function () { setN(i, i.value); }); });
    var flt = "", mq = root.querySelector("#rogt-mq");
    function applyF() { var t = mq.value.trim().toLowerCase(); Array.prototype.forEach.call(root.querySelectorAll(".rogt-mon"), function (r) { var n = +r.querySelector("input").value || 0; var ok = (!t || r.dataset.s.indexOf(t) >= 0) && (!flt || (flt === "on" ? n > 0 : r.dataset.k === flt)); r.style.display = ok ? "" : "none"; }); }
    mq.addEventListener("input", applyF);
    root.querySelector(".rogt-fl").addEventListener("click", function (e) { var b = e.target.closest("[data-fl]"); if (!b) return; flt = b.dataset.fl; Array.prototype.forEach.call(root.querySelectorAll("[data-fl]"), function (x) { x.classList.toggle("active", x === b); }); applyF(); });
    root.querySelector("#rogt-q0").onclick = function () { inputs().forEach(function (i) { setN(i, 0); }); };
    Array.prototype.forEach.call(root.querySelectorAll("select[data-slot]"), function (s) {
      s.addEventListener("change", function () { root.querySelector('[data-eff="' + s.dataset.slot + '"]').textContent = s.value ? itemText(s.value) : ""; });
    });
    root.querySelector("#rogt-x").onclick = close;
    S.keyH = function (e) { if (e.key === "Escape") close(); }; window.addEventListener("keydown", S.keyH, true);
    root.querySelector("#rogt-go").onclick = function () {
      var msg = root.querySelector("#rogt-msg"), t = total();
      if (t <= 0) { msg.textContent = "請至少選 1 隻怪物"; return; }
      if (t > MAXN) { msg.textContent = "合計不能超過 " + MAXN + " 隻"; return; }
      var counts = {}; inputs().forEach(function (i) { var n = Math.max(0, Math.floor(+i.value || 0)); if (n) counts[i.dataset.n] = n; });
      cfg.items = {}; Array.prototype.forEach.call(root.querySelectorAll("select[data-slot]"), function (s) { if (s.value) cfg.items[s.dataset.slot] = s.value; });
      cfg.god = root.querySelector("#rogt-god").checked; cfg.mult = +root.querySelector("#rogt-mult").value || 1; cfg.picks = +root.querySelector("#rogt-picks").value || 15;
      close(); S.pending = { skill: cfg.skill, mode: cfg.mode, god: cfg.god, mult: cfg.mult, picks: cfg.picks, counts: counts, items: cfg.items }; start(S.pending);
    };
  }
  function start(P) {
    // 一定要用最新存檔的角色進場。NPC 給的是「剛進廣場時」的舊資料，
    // 拿它去打，結算時會把之後做的保護／精煉／換裝等變更蓋回舊的。
    var fresh = ctxChar && R.GETC(ctxChar.id);
    if (!fresh) { notice("讀不到角色存檔，請重新整理後再試。"); return; }
    ctxChar = fresh;
    P.stage = S.stage(window.__roGTpt, P.counts); S.entering = true; S.pending = P;
    var p;
    try { R.WS(); p = R.ZI(ctxChar, void 0, Object.assign({}, R.AN), P.stage); } catch (e) { restore(); S.entering = false; throw e; }
    Promise.resolve(p).then(function () { restore(); S.entering = false; }, function () { restore(); S.entering = false; });
  }

  /* ---------------- 進場後 ---------------- */
  S.hook = function (W, a, s, refs) {
    if (!S.entering || !S.pending || s !== S.pending.stage) return;
    S.entering = false; restore();
    R = refs || R; ctxChar = a;
    var P = S.pending, st = { W: W, a: a, P: P, stage: s, started: false, ended: false, clearing: 0, spawned: 0, kills0: 0, t0: 0, picks: [], iv: 0 };
    st.owned = new Set(W.noEgg || []);   // 進場時已經擁有的寵物
    S.cur = st; W.__rogt = true;   // 標記為測試場戰鬥（不寫中途存檔）
    var set = function (k, v) { try { W[k] = v; } catch (e) {} }, nop = function () {};
    set("eliteEvery", 1e9); set("hordeEvery", 1e9); set("nextEliteAt", 1e9); set("nextHordeAt", 1e9); set("horde", nop);
    set("openingWave", function () { return 0; });
    if (P.mode === "orig") {
      var sp0 = W.spawnEnemy.bind(W);
      W.spawnEnemy = function () { var u = sp0.apply(null, arguments); if (u && u.def) { u.maxHp = u.hp = Math.max(1, Math.round(u.def.hp)); u.damage = u.def.damage; } return u; };
    }
    if (P.god) set("god", true);   // 遊戲內建的無敵旗標：高攻擊 MVP 一擊也打不死
    if (P.mode === "orig") {   // 地圖對頭目另有血量加成（蛇王在燈籠祭 ×1.25），原始數值模式要蓋回圖鑑值
      var sb0 = W.spawnBoss.bind(W);
      W.spawnBoss = function () { var u = sb0.apply(null, arguments); if (u && u.def) u.maxHp = u.hp = Math.max(1, Math.round(u.def.hp)); return u; };
    }
    if (P.mult > 1) { var dm0 = W.damageMultiplier.bind(W); W.damageMultiplier = function () { return dm0() * P.mult; }; }
    if (P.skill) {
      set("gainExp", nop); set("syncSkillDeity", nop);
      W.weapons = []; W.slots = []; W.basicAttack = null; W.addWeapon(P.skill);
    }
    SLOTS.forEach(function (p) {
      var id = P.items[p[0]]; if (!id) return; var d = R.XS[id]; if (!d) return;
      try { W.runItems.grant({ slot: p[0], item: id, vals: itemVals(d), quality: 0 }); } catch (e) {}
    });
    if (P.skill) {
      var deity = false;
      try { deity = W.skillDeitySkills().indexOf(P.skill) >= 0; } catch (e) {}
      if (deity) W.runItems.slots.set("skill", { item: P.skill, vals: [1, 1, 1], quality: 0 });
    }
    try { W.recomputeStats(); } catch (e) {}
    wipeRun();
    if (P.skill) { W.state = "levelup"; pickPhase(st); }
    else begin(st);
  };

  /* ---------------- 15 次升級卡自選（選了技能才有） ---------------- */
  function choicesFor(W, w) {
    var seen = {}, out = [];
    for (var i = 0; i < 1500; i++) {
      var u = null; try { u = w.rollTower(0, W); } catch (e) { u = null; }
      if (!u) continue;
      var head = (u.parts && u.parts[0]) || u; var k = head.aspect === "effect" ? "effect:" + head.effect : head.aspect;
      if (!seen[k]) { seen[k] = 1; out.push({ key: k, up: u }); }
    }
    var ord = ["dmg", "cd", "count", "targets", "area", "reach", "pierce", "speed", "duration"];
    out.sort(function (a, b) { var x = ord.indexOf(a.key), y = ord.indexOf(b.key); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    return out;
  }
  function fmt(p) { var v = p.amount; return (p.aspect === "count" || p.aspect === "targets" || (Math.abs(v - Math.round(v)) < 1e-9 && v >= 1)) ? "+" + Math.round(v) : "+" + Math.round(v * 1000) / 10 + "%"; }
  function parts(w, c) {
    return (c.up.parts || [c.up]).map(function (p) {
      if (p.aspect === "effect") { if (p.text) return { name: "特效", val: tr(p.text) }; var e = (w.effects || []).filter(function (x) { return x.key === p.effect; })[0]; return { name: tr(e ? e.label : p.effect), val: fmt(p) }; }
      return { name: ASP[p.aspect] || p.aspect, val: fmt(p) };
    });
  }
  function rebuild(st) {
    var W = st.W; W.weapons = []; W.slots = []; W.addWeapon(st.P.skill); var w = W.weapons[0];
    st.picks.forEach(function (p) { w.applyUpgrade(p.up); }); try { W.recomputeStats(); } catch (e) {} return w;
  }
  function pickPhase(st) {
    var W = st.W, w = W.weapons[0], box = mk("rogt-pick");
    document.body.appendChild(box); guardKeys(box);
    function render() {
      var n = st.picks.length;
      if (n >= st.P.picks) { box.remove(); begin(st); return; }
      var ch = choicesFor(W, w), agg = {};
      st.picks.forEach(function (p) { agg[p.name] = (agg[p.name] || 0) + 1; });
      var h = '<div class="rogt-pick-in"><div class="rogt-pick-head"><div class="rogt-pick-t">升級卡　' + (n + 1) + ' / ' + st.P.picks + '</div>' +
        '<div class="rogt-pick-s"><img src="' + esc(icon(st.P.skill)) + '" alt="">' + esc(sname(st.P.skill)) + '　<span>自由選擇・普通品質</span></div>' +
        '<div class="rogt-prog">' + Array.apply(null, Array(st.P.picks)).map(function (_, i) { return '<i class="' + (i < n ? "on" : "") + '"></i>'; }).join("") + '</div></div>' +
        '<div class="rogt-cards">' + ch.map(function (c, i) {
          var ps = parts(w, c);
          return '<div class="pk-slot" style="--q:' + Q_COLOR + ';--i:' + i + '"><button class="pk-card" data-i="' + i + '"><span class="pk-key">' + (i + 1) + '</span><span class="pk-badge">普通</span>' +
            '<span class="pk-art"><img src="' + esc(icon(st.P.skill)) + '" alt=""></span><b class="pk-name">' + esc(ps[0].name) + '</b>' +
            '<ul class="pk-lines">' + ps.map(function (x) { return '<li><b>' + esc(x.val) + '</b></li>'; }).join("") + '</ul></button></div>';
        }).join("") + (ch.length ? "" : '<button class="ro-btn" data-skip="1">已無可選卡片，略過</button>') + '</div>' +
        '<div class="rogt-hist">' + (n ? Object.keys(agg).map(function (k) { return '<span class="rogt-chip">' + esc(k) + (agg[k] > 1 ? ' ×' + agg[k] : '') + '</span>'; }).join("") : '<span class="rogt-muted">已選的卡會顯示在這裡</span>') + '</div>' +
        '<div class="rogt-pick-btns"><button class="ro-btn" data-undo="1"' + (n ? '' : ' disabled') + '>↶ 上一步</button><button class="ro-btn" data-quit="1">放棄並返回廣場</button></div></div>';
      box.innerHTML = h;
      Array.prototype.forEach.call(box.querySelectorAll(".pk-card"), function (b) {
        b.onclick = function () {
          var c = ch[+b.dataset.i]; w.applyUpgrade(c.up); st.picks.push({ up: c.up, name: parts(w, c)[0].name }); try { W.recomputeStats(); } catch (e) {} render();
        };
      });
      var sk = box.querySelector("[data-skip]"); if (sk) sk.onclick = function () { st.picks.push({ up: { aspect: "dmg", amount: 0, rarity: 0 }, name: "略過" }); render(); };
      box.querySelector("[data-undo]").onclick = function () { if (!st.picks.length) return; st.picks.pop(); w = rebuild(st); render(); };
      box.querySelector("[data-quit]").onclick = function () { box.remove(); leave(st); };
    }
    render();
  }

  /* ---------------- 開打：生怪、計數、結算 ---------------- */
  function place(W) {
    var bands = [[420, 800], [260, 420]];
    for (var b = 0; b < bands.length; b++) {
      for (var i = 0; i < 30; i++) {
        var ang = Math.random() * Math.PI * 2, r = bands[b][0] + Math.random() * (bands[b][1] - bands[b][0]), x = W.player.x + Math.cos(ang) * r, y = W.player.y + Math.sin(ang) * r;
        try { if (W.spawnable(x, y)) return { x: x, y: y }; } catch (e) {}
      }
    }
    try { var p = W.spawnPoint(); if (p) return p; } catch (e) {}
    return { x: W.player.x + 200, y: W.player.y };
  }
  function begin(st) {
    var W = st.W, P = st.P, tries = 0, t0 = -1;
    W.state = "playing";
    var iv = setInterval(function () {
      if (S.cur !== st) { clearInterval(iv); return; }
      if (t0 < 0) t0 = W.ticks || 0;
      if (((W.ticks || 0) - t0 >= 4 && W.player) || ++tries > 120) { clearInterval(iv); go(); }
    }, 50);
    function go() {
      if (S.cur !== st) return;
      st.t0 = W.time; st.kills0 = W.kills || 0;
      try { W.recomputeStats(); W.hp = W.stats.maxHp; } catch (e) {}
      Object.keys(P.counts).forEach(function (id) {
        var d = mdef(id), n = P.counts[id];
        for (var i = 0; i < n; i++) {
          var pos = place(W), u = null;
          try { u = (d && d.boss) ? W.spawnBoss(id, pos.x, pos.y, i === 0) : W.spawnEnemy(id, 1, false, pos); } catch (e) { u = null; }
          if (u) st.spawned++;
        }
      });
      st.started = true; W.state = "playing";
      hud = mk("rogt-hud"); document.body.appendChild(hud);
      hud.addEventListener("click", function (e) { if (e.target.closest("[data-settle]")) settle(st); });
      st.iv = setInterval(function () { tick(st); }, 200);
    }
  }
  function tick(st) {
    if (S.cur !== st || st.ended) return;
    var W = st.W;
    if (W.state === "over") { cleanup(st); return; }
    wipeRun();
    if (st.P.god) { try { W.hp = W.stats.maxHp; } catch (e) {} }
    var alive = 0; for (var i = 0; i < W.enemies.length; i++) { var e = W.enemies[i]; if (!e.dead && !e.removed) alive++; }
    var el = Math.max(0, W.time - st.t0), kills = (W.kills || 0) - st.kills0;
    var line = '<span>⏱ <b>' + Math.floor(el / 60) + ':' + ('0' + Math.floor(el % 60)).slice(-2) + '</b></span><span>剩餘 <b>' + alive + '</b> / ' + st.spawned + '</span><span>擊殺 <b>' + kills + '</b></span>';
    if (alive === 0 && st.spawned > 0 && W.state === "playing") {
      var now = Date.now();
      if (!st.clearing) { st.clearing = now; st.lastVac = 0; }
      if (now - st.lastVac > 1500) { st.lastVac = now; try { W.vacuum(false); } catch (x) {} }
      var left = true; try { left = W.pickups.some(function (p) { return !p.dead && p.kind !== "meat" && p.kind !== "magnet" && p.kind !== "chest"; }); } catch (x) {}
      line += '<span class="rogt-ok">已全數擊敗，吸取掉落物中…</span>';
      hud.innerHTML = line;
      if ((now - st.clearing > 2500 && !left) || now - st.clearing > 14000) settle(st);
      return;
    }
    if (alive > 0) st.clearing = 0;
    hud.innerHTML = line + '<button class="rogt-btn" data-settle="1">提前結算</button>';
  }
  // 結算前把地上剩下的裝備／卡片／寵物蛋／寶石直接收進背包（不逐一跳視窗），掉再多也不會遺失
  function sweep(W) {
    (W.pickups || []).forEach(function (p) {
      if (p.dead) return;
      try {
        if (p.kind === "loot" || p.kind === "card" || p.kind === "egg") W.collect(p, undefined, true);
        else if (p.kind === "drop" && p.value === 2) W.collectJewelDrop(p, true);
        else return;
        p.dead = true;
      } catch (e) { console.error("[密穴測試場] 撿取失敗", e); }
    });
  }
  // 遊戲的結算畫面不會列出寵物蛋，這裡補上：這場打的怪物裡，有寵物蛋的各自是什麼結果
  function eggReport(st) {
    var box = document.getElementById("go-stats"); if (!box || !R.PETS) return;
    var got = st.W.noEgg || new Set(), killed = st.W.killsBy || new Map();
    var rows = Object.keys(st.P.counts).filter(function (id) { var p = R.PETS[id]; return p && !p.from && p.egg; }).map(function (id) {
      var n = killed.get(id) || 0, res = st.owned.has(id) ? "已經擁有這隻寵物，不會再掉" : got.has(id) ? "🎉 獲得！已加入「角色 → 寵物」" : "這場沒有掉";
      return "<div><b>" + esc(mname(id)) + "</b>（擊殺 " + n + "）：" + res + "</div>";
    });
    if (!rows.length) return;
    var el = document.createElement("section"); el.className = "go-box"; el.id = "rogt-eggs";
    el.innerHTML = '<div class="go-box-title"><span>寵物蛋</span></div>' + rows.join("");
    box.insertBefore(el, box.children[1] || null);
  }
  function settle(st) {
    if (st.ended) return; cleanup(st); sweep(st.W); wipeRun();
    try { st.W.mvpsKilled = []; } catch (e) {}   // 測試場不計入關卡通關／MVP 紀錄
    S.cur = null;
    try { R.END(true); } catch (e) { leave(st); return; }
    try { eggReport(st); } catch (e) { console.error("[密穴測試場] 寵物蛋結果", e); }
  }
  function cleanup(st) { st.ended = true; clearInterval(st.iv); if (hud) { hud.remove(); hud = null; } }
  function leave(st) { cleanup(st); wipeRun(); S.cur = null; try { R.CL(); } catch (e) {} R.OS(st.a.id); }
}

  var css = ".rogt-ov{z-index:14}.rogt-win{width:min(760px,96vw);max-height:94vh;display:flex;flex-direction:column}.rogt-win .ro-body{overflow:auto}" +
    ".rogt-body{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:640px){.rogt-body{grid-template-columns:1fr}}" +
    ".rogt-h{font-weight:900;color:var(--ro-blue-3);margin:2px 0 6px;font-size:var(--fs-lg)}.rogt-h small{font-weight:600;color:var(--ro-muted);font-size:var(--fs-sm)}" +
    ".rogt-search{width:100%;box-sizing:border-box;padding:7px 10px;margin-bottom:6px;border:1px solid var(--ro-line);border-radius:10px;font:inherit;color:var(--ro-text);background:#fff}" +
    ".rogt-list{height:330px;overflow:auto;display:flex;flex-direction:column;gap:5px;padding:2px 4px 2px 2px}.rogt-skill{padding:5px 10px;gap:10px}.rogt-skill img{width:28px;height:28px}.rogt-skill b{color:var(--ro-blue-3)}.rogt-skill small,.rogt-sel small{display:block;color:var(--ro-muted);font-size:var(--fs-sm)}" +
    ".rogt-skill.focus{border-color:var(--ro-blue-1);border-left-color:var(--ro-blue-2);background:linear-gradient(#eef3ff,#dfe8ff)}" +
    ".rogt-sel{display:flex;gap:10px;align-items:center;min-height:44px;padding:8px 10px;margin-bottom:8px;border-radius:12px;background:#fff;border:1px solid var(--ro-line);box-shadow:0 1px 2px #24304f14}.rogt-sel img{width:36px;height:36px;image-rendering:pixelated}.rogt-sel b{color:var(--ro-blue-3);font-size:var(--fs-xl)}.rogt-muted{color:var(--ro-muted);font-size:var(--fs-md)}" +
    ".rogt-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.rogt-modes .ro-btn{margin:0;padding:8px 6px;line-height:1.35}.rogt-modes small{display:block;font-weight:600;color:inherit;opacity:.8;font-size:var(--fs-sm)}.rogt-modes .ro-btn.active small{opacity:.95}" +
    ".rogt-chests{display:flex;flex-direction:column;gap:5px}.rogt-chest{display:grid;grid-template-columns:54px 1fr;gap:2px 8px;align-items:center}.rogt-chest label{font-weight:800;color:var(--ro-blue-2)}.rogt-chest select{padding:4px 6px;border:1px solid var(--ro-line);border-radius:8px;font:inherit;color:var(--ro-text);background:#fff;min-width:0}.rogt-chest small{grid-column:2;color:var(--ro-muted);font-size:var(--fs-sm);min-height:0}" +
    ".rogt-note{margin-top:8px;color:var(--ro-muted);font-size:var(--fs-sm)}.rogt-msg{color:#c0392b;font-weight:800}" +
    ".rogt-pick{position:fixed;inset:0;z-index:14;display:flex;align-items:center;justify-content:center;overflow:auto;background:radial-gradient(circle at 50% 45%,#101834f0,#000000fa 72%);animation:fade-in .3s ease-out}" +
    ".rogt-pick-in{display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px;max-width:980px}.rogt-pick-t{font-size:var(--fs-3xl);font-weight:900;color:#fff;text-shadow:0 2px 0 #1d2d57,0 0 14px #6f8fd8;text-align:center}" +
    ".rogt-pick-s{display:flex;align-items:center;justify-content:center;gap:8px;color:#e8f0ff;font-weight:800;text-shadow:var(--outline);flex-wrap:wrap}.rogt-pick-s img{width:24px;height:24px;image-rendering:pixelated}.rogt-pick-s span{font-weight:600;color:#aebce0;font-size:var(--fs-sm)}" +
    ".rogt-prog{display:flex;gap:4px;justify-content:center;margin-top:8px}.rogt-prog i{width:18px;height:6px;border-radius:3px;background:#ffffff30}.rogt-prog i.on{background:linear-gradient(#a6c2f7,#4d6fbf);box-shadow:0 0 6px #6f8fd8}" +
    ".rogt-cards{display:flex;flex-wrap:wrap;gap:22px;justify-content:center;padding:18px 6px 6px}.rogt-cards .pk-slot{width:150px}.rogt-cards .pk-card{min-height:190px;padding:24px 10px 12px;width:100%}.rogt-cards .pk-art{width:64px;height:64px}.rogt-cards .pk-art img{width:40px;height:40px}.rogt-cards .pk-name{font-size:var(--fs-lg)}.rogt-cards .pk-lines{list-style:none;margin:2px 0 0;padding:0;color:var(--ro-blue-3);font-size:var(--fs-lg)}" +
    ".rogt-hist{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.rogt-chip{padding:2px 9px;border-radius:10px;font-size:var(--fs-sm);font-weight:800;color:var(--ro-blue-3);background:linear-gradient(#fff,#e2e8f7);border:1px solid #a3b2db}.rogt-pick .rogt-hist{max-width:760px}" +
    ".rogt-pick-btns{display:flex;gap:10px}.rogt-pick-btns .ro-btn{margin:0}" +
    ".rogt-hud{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9;display:flex;gap:14px;padding:5px 16px;border-radius:12px;background:var(--hud-panel);border:1px solid var(--ro-border);box-shadow:var(--hud-shadow);color:var(--ro-text);font-size:var(--fs-md);font-weight:700;pointer-events:none;white-space:nowrap}.rogt-hud b{color:var(--ro-blue-3);font-size:var(--fs-lg)}" +
    ".rogt-res .go-box{margin-top:8px}.rogt-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rogt-stats .go-box{margin-top:0;text-align:center}.rogt-num{font-size:var(--fs-2xl);font-weight:900;color:var(--ro-blue-3)}" +
    ".rogt-chart{width:100%;display:block;max-height:150px}.rogt-chart rect{fill:#6f8fd8;stroke:#3a5bb4;stroke-width:1}.rogt-chart text{fill:#6c7896;font-size:8px;text-anchor:middle}" +
    ".rogt-ta{width:100%;box-sizing:border-box;margin-top:8px;padding:8px;border-radius:10px;border:1px solid var(--ro-line);background:#fff;color:var(--ro-text);font:12px/1.5 system-ui,sans-serif;resize:none}.rogt-pw{width:min(360px,94vw)}.rogt-input{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--ro-line);border-radius:10px;font:inherit;font-size:var(--fs-lg);color:var(--ro-text);background:#fff}.rogt-win .ro-title small{font-weight:600;color:var(--ro-muted);font-size:var(--fs-sm)}.rogt-mons{display:flex;flex-direction:column;gap:5px;max-height:300px;overflow:auto;padding:2px 4px 2px 2px;margin-bottom:6px}.rogt-mon{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:10px;background:#fff;border:1px solid var(--ro-line)}.rogt-mi b{color:var(--ro-blue-3)}.rogt-mi small{display:block;color:var(--ro-muted);font-size:var(--fs-sm)}.rogt-tag{font-style:normal;font-size:11px;font-weight:800;padding:0 6px;border-radius:8px;color:#fff;background:#6f8fd8;margin-left:4px}.rogt-tag.mvp{background:#c0562b}.rogt-cnt{display:flex;align-items:center;gap:3px;flex-shrink:0}.rogt-cnt button{min-width:28px;height:26px;padding:0 5px;border:1px solid var(--ro-line);border-radius:7px;background:linear-gradient(#fff,#e2e8f7);color:var(--ro-blue-3);font:inherit;font-weight:800;cursor:pointer}.rogt-cnt input{width:52px;box-sizing:border-box;padding:3px 4px;text-align:center;border:1px solid var(--ro-line);border-radius:7px;font:inherit;color:var(--ro-text);background:#fff}.rogt-quick{display:flex;align-items:center;gap:8px;margin-bottom:6px}.rogt-quick .ro-btn{margin:0;padding:4px 10px}.rogt-chk{display:flex;align-items:center;gap:6px;color:var(--ro-text);font-size:var(--fs-md);cursor:pointer}.rogt-ok{color:#2e7d32}.rogt-btn{pointer-events:auto;padding:2px 10px;border:1px solid var(--ro-line);border-radius:8px;background:linear-gradient(#fff,#e2e8f7);color:var(--ro-blue-3);font:inherit;font-weight:800;cursor:pointer}.rogt-fl{display:flex;gap:4px;margin:4px 0 6px;flex-wrap:wrap}.rogt-fl .ro-btn{margin:0;padding:3px 10px}.rogt-win .rogt-modes{margin-bottom:8px}.rogt-hud{align-items:center}";

  // 進場鉤子：主支常改這行的空格與結尾符號（逗號／分號），所以用寬鬆比對
  var HK = cap(/(W\.standaloneParty\s*=\s*localParty)(\s*[,;])/, "進場鉤子");
  var edits = [
    ["async function " + YV + "(a,e,t=" + NR + "(),s=\"prontera\"", "window.__roGTpt=" + PT + ";async function " + YV + "(a,e,t=" + NR + "(),s=\"prontera\""],
    [HK[0], HK[1] + ",window.__roGT&&window.__roGT.hook&&window.__roGT.hook(W,a,s," + REFS + ")" + HK[2]],
    ['ce.addNpc("captain","npc_knight"', '(window.__roGT=window.__roGT||{}).ce=ce,ce.addNpc("gefftest","npc_guard","密穴測試場","與密穴測試場交談",-775,285,3,()=>window.__roGT.open(e,' + REFS + ')),ce.addNpc("captain","npc_knight"']
  ];
  // 測試場戰鬥不寫中途存檔，否則關網頁後會變成「未完成的關卡」，能帶著測試設定接著打正式地圖
  // 對不上就直接報錯，不要默默失去保護
  var SAVE = cap(/function \w+\(\)\{if\(W\?\.raid\|\|[^)]*W\?\.isSkillTest\)return false;/, "中途存檔函式")[0];
  edits.push([SAVE, SAVE.replace("W?.isSkillTest)", "W?.isSkillTest||W?.__rogt)")]);
  edits.forEach(function (e) { var c = main.split(e[0]).length - 1; if (c !== 1) throw new Error("主程式錨點出現 " + c + " 次（需恰好 1 次）：" + e[0].slice(0, 50)); });

  ROMODS.register({ id: "gefftest", name: "密穴測試場", version: "7", data: { main: edits, css: css, js: "(" + panel.toString() + ")();" } });
})();
