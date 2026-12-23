/* RO Survivors「衝鋒／影步類技能開關」MOD v5（MOD Loader 格式）
 *
 * 玩家反應：衝鋒、影步這類「會把角色帶走」的技能，有時候不想讓它自動施放。
 * 這個 MOD 讓這些技能可以隨時開關：
 *   ・電腦：按下方技能列上的技能圖示，或按鍵盤「F」鍵（一次切換全部衝鋒／影步類技能）。
 *   ・手機：「長按」下方技能列上的技能圖示約 0.5 秒（點一下＝照常顯示技能說明）。
 *   ・關閉中的技能圖示會變灰並顯示紅色「OFF」，冷卻照樣保持就緒，打開後立刻可以施放。
 *   ・開關狀態會記住，下一場、重新整理後都一樣。
 *   ・每場戰鬥開場，以及第一次拿到這類技能時，技能列正上方會短暫跳出一行提示（約 5 秒後淡出），
 *     不擋聊天室、不擋操作（滑鼠和手指都點得穿）。
 *
 * 有作用的技能（遊戲裡所有會讓角色瞬移或衝刺的技能，共 7 個）：
 *   影步（盜賊）、背刺（流氓）、新月踢（拳聖）、衝鋒攻擊（騎士）、
 *   盾擊（十字軍）、手推車衝撞（商人）、後跳射擊（弓箭手）
 *
 * 想調整：改下面的「設定區」。停用整個 MOD：網址加 ?nomod=move-toggle
 */
(function () {
  "use strict";
  // ───────────────────────── 設定區 ─────────────────────────
  // 可以開關的技能 id 與顯示名稱。想多加別的技能，照格式加一行即可（技能 id 可查「技能ID對照表」）。
  var MOVE_SKILLS = {
    shadowstep:     "影步",        // 盜賊：跳到最強敵人背後
    back_stab:      "背刺",        // 流氓：跳到最近敵人背後
    new_moon_kick:  "新月踢",      // 拳聖：跳到敵人身上
    charge_attack:  "衝鋒攻擊",    // 騎士：衝向敵人
    shield_charge:  "盾擊",        // 十字軍：持盾往前衝
    cart_rush:      "手推車衝撞",  // 商人：推車往前衝
    retreat:        "後跳射擊"     // 弓箭手：往後跳再射擊
    // sprint:      "疾跑"         // 跆拳：只是加速不會位移，想開關的話把前面的 // 拿掉，並在上一行結尾加逗號
  };
  var HOTKEY = "f";        // 電腦快捷鍵（一次切換全部）；設成 "" 就不用快捷鍵
  var START_OFF = false;   // 第一次使用時的預設：false = 預設開啟，true = 預設關閉
  var HINT_SECONDS = 6;    // 技能列上方提示顯示幾秒；0 = 不顯示提示
  var HOLD_MS = 500;       // 手機長按多久（毫秒）才算開／關；點一下不會切換，會照常顯示技能說明
  // ────────────────────────────────────────────────────────

  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var main = get(mm[0]);
  var sl = main.match(/soul_linker-[\w-]+\.js/);
  if (!sl) throw new Error("遊戲主程式找不到技能模組（遊戲更新過，此 MOD 需要更新）");
  var slPath = "build/" + sl[0];

  // 技能施放的唯一入口：冷卻好了 → (詠唱) → 施放。關閉中的技能在這裡直接「待機」，冷卻維持就緒。
  var A_OLD = "if(this.casting)return this.tickCast(e,a);";
  var A_NEW = A_OLD + "if(window.__roMoveOff&&window.__roMoveOff(this.id))return this.idle();";
  // 低血量自動施放（例如保命用的位移）也一併擋下
  var B_OLD = "onLowHp(a){return this.lowHp<=0||";
  var B_NEW = B_OLD + "(window.__roMoveOff&&window.__roMoveOff(this.id))||";

  var js = "(" + function (SKILLS, HOTKEY, START_OFF, HINT_SECONDS, HOLD_MS) {
    var KEY = "ro-move-toggle-off";
    var off = Object.create(null);
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && typeof saved === "object") { for (var k in saved) if (SKILLS[k] && saved[k]) off[k] = 1; }
      else if (START_OFF) for (var k2 in SKILLS) off[k2] = 1;
    } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(off)); } catch (e) {} }

    window.__roMoveOff = function (id) { return !!off[id]; };

    function bar() { return document.getElementById("skillbar"); }
    function slotsOnBar() {
      var b = bar(); if (!b) return [];
      return Array.prototype.filter.call(b.querySelectorAll(".skill-slot[data-skill]"), function (el) { return !!SKILLS[el.dataset.skill]; });
    }
    // 開場提示：每場戰鬥第一次出現這類技能時，在技能列上方顯示一行，幾秒後淡出
    var hintEl = null, hintT = 0, hinted = Object.create(null);
    function hint(ids) {
      if (!(HINT_SECONDS > 0)) return;
      if (!hintEl) { hintEl = document.createElement("div"); hintEl.id = "mvt-hint"; document.body.appendChild(hintEl); }
      var touch = document.documentElement.classList.contains("touch");   // 手機不顯示按鍵
      var K = HOTKEY ? HOTKEY.toUpperCase() : "";
      // 第二行：怎麼用（電腦寫出快捷鍵，手機只寫點圖示）
      var how = HOTKEY && !touch
        ? "按鍵盤「" + K + "」＝一鍵開／關　｜　點技能圖示＝單獨開／關"
        : "長按技能圖示＝開／關（點一下看說明）";
      var title;
      if (ids.length) {
        title = "「" + ids.map(function (id) { return SKILLS[id] + (off[id] ? "（目前關閉）" : ""); }).join("、") + "」可以開關";
      } else {
        title = "衝鋒、影步類技能可以開關";   // 開場還沒有這類技能時
      }
      hintEl.innerHTML = "";
      var t1 = document.createElement("b"); t1.textContent = "💡 " + title;
      var t2 = document.createElement("span"); t2.textContent = how;
      hintEl.appendChild(t1); hintEl.appendChild(t2);
      placeAbove(hintEl, 8);
      hintEl.classList.add("show");
      clearTimeout(hintT); hintT = setTimeout(function () { hintEl.classList.remove("show"); }, HINT_SECONDS * 1000);
    }
    function paint() {
      var slots = slotsOnBar();
      var fresh = [];
      slots.forEach(function (el) { var id = el.dataset.skill; if (!hinted[id] && fresh.indexOf(id) < 0) fresh.push(id); });
      if (started && fresh.length) {
        fresh.forEach(function (id) { hinted[id] = 1; });
        setTimeout(function () { var b = bar(); if (b && b.getClientRects().length) hint(fresh); }, 300);
      }
      slots.forEach(function (el) {
        el.classList.add("mvt-slot");
        el.classList.toggle("mvt-off", !!off[el.dataset.skill]);
        el.title = SKILLS[el.dataset.skill] + "：" + (off[el.dataset.skill] ? "已關閉" : "已開啟") + "（點一下切換" + (HOTKEY ? "，或按 " + HOTKEY.toUpperCase() : "") + "）";
      });
    }
    // 讓提示永遠貼在技能列正上方（技能列在不同裝置、不同模式下高度會變）
    function placeAbove(el, gap) {
      var b = bar(); if (!b) return;
      var r = b.getBoundingClientRect(), top = r.top;
      // 技能列上面那排道具格子（藥水、料理…）也讓開，提示放在最上面
      var items = document.getElementById("runitems");
      if (items && items.getClientRects().length) { var ir = items.getBoundingClientRect(); if (ir.height > 0 && ir.top < top && top - ir.bottom < 60) top = ir.top; }
      el.style.left = (r.left + r.width / 2) + "px";
      el.style.bottom = (window.innerHeight - top + gap) + "px";
    }
    var toastEl = null, toastT = 0;
    function toast(text, isOff) {
      if (!toastEl) { toastEl = document.createElement("div"); toastEl.id = "mvt-toast"; document.body.appendChild(toastEl); }
      if (hintEl) hintEl.classList.remove("show");   // 切換時收起開場提示，避免兩行疊在一起
      placeAbove(toastEl, 8);
      toastEl.textContent = text;
      toastEl.classList.toggle("off", !!isOff);
      toastEl.classList.add("show");
      clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 1400);
    }
    function toggleOne(id) {
      if (off[id]) delete off[id]; else off[id] = 1;
      save(); paint();
      toast(SKILLS[id] + (off[id] ? "：關閉" : "：開啟"), !!off[id]);
    }
    function toggleAll() {
      var ids = slotsOnBar().map(function (el) { return el.dataset.skill; }).filter(function (id, i, a) { return a.indexOf(id) === i; });
      if (!ids.length) return false;
      var anyOn = ids.some(function (id) { return !off[id]; });
      ids.forEach(function (id) { if (anyOn) off[id] = 1; else delete off[id]; });
      save(); paint();
      var names = ids.map(function (id) { return SKILLS[id]; }).join("、");
      toast(names + (anyOn ? "：關閉" : "：開啟"), anyOn);
      return true;
    }

    // 點技能圖示（滑鼠或手指）。用 pointerdown 而不是 click：技能列每秒重畫，click 可能落空。
    function slotFrom(ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest(".skill-slot[data-skill]") : null;
      return t && SKILLS[t.dataset.skill] && bar() && bar().contains(t) ? t : null;
    }
    document.addEventListener("pointerdown", function (ev) {
      lastPointer = ev.pointerType;
      var el = slotFrom(ev); if (!el) return;
      if (ev.button !== undefined && ev.button > 0) return;
      ev.stopPropagation();
      if (ev.pointerType === "touch") {   // 手機：點一下照常看技能說明；按住 HOLD_MS 才切換開關
        if (hintEl) hintEl.classList.remove("show");   // 收起提示，免得蓋住技能說明
        var id = el.dataset.skill, x0 = ev.clientX, y0 = ev.clientY;
        clearTimeout(hold.t);
        hold = { x: x0, y: y0, t: setTimeout(function () {
          hold.t = 0;
          toggleOne(id);
          try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
        }, HOLD_MS) };
        return;
      }
      ev.preventDefault();
      toggleOne(el.dataset.skill);
    }, true);
    var hold = { t: 0 }, lastPointer = "";
    function cancelHold() { clearTimeout(hold.t); hold.t = 0; }
    document.addEventListener("pointerup", cancelHold, true);
    document.addEventListener("pointercancel", cancelHold, true);
    document.addEventListener("pointermove", function (ev) {   // 手指滑開就不算長按
      if (hold.t && Math.abs(ev.clientX - hold.x) + Math.abs(ev.clientY - hold.y) > 12) cancelHold();
    }, true);
    document.addEventListener("contextmenu", function (ev) { if (slotFrom(ev)) ev.preventDefault(); }, true);   // 長按不要跳出系統選單
    // 擋掉同一次點擊衍生的事件，避免手機上同時被當成搖桿或點地移動
    ["touchstart", "mousedown", "click"].forEach(function (type) {
      document.addEventListener(type, function (ev) {
        if (!slotFrom(ev)) return;
        // 手機的 click 要放行：遊戲靠它記住「目前打開的說明框」，之後點別處／移動才會自動關掉
        if (type === "click" && lastPointer === "touch") return;
        ev.stopPropagation(); if (type !== "touchstart") ev.preventDefault();
      }, { capture: true, passive: type !== "touchstart" ? false : true });
    });

    if (HOTKEY) window.addEventListener("keydown", function (ev) {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      if ((ev.key || "").toLowerCase() !== HOTKEY) return;
      var b = bar(); if (!b || !b.getClientRects().length) return;   // 只在戰鬥畫面（技能列看得到）時有效
      if (toggleAll()) ev.preventDefault();
    });

    // 技能列會被遊戲重畫，持續把狀態畫回去
    // 每場戰鬥開場（技能列出現時）先顯示一次提示；離開戰鬥後重置，下一場再提示
    var started = false;
    setInterval(function () {
      var b = bar(), inBattle = !!(b && b.getClientRects().length && b.querySelector(".skill-slot"));
      if (inBattle && !started) {
        started = true;
        var ids = slotsOnBar().map(function (el) { return el.dataset.skill; }).filter(function (id, i, a) { return a.indexOf(id) === i; });
        ids.forEach(function (id) { hinted[id] = 1; });
        setTimeout(function () { hint(ids); }, 800);
      } else if (!inBattle && started) {
        started = false; hinted = Object.create(null);
        if (hintEl) hintEl.classList.remove("show");
      }
    }, 400);
    function watch() {
      var b = bar();
      if (!b) return setTimeout(watch, 500);
      new MutationObserver(paint).observe(b, { childList: true, subtree: false });
      paint();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  }.toString() + ")(" + JSON.stringify(MOVE_SKILLS) + "," + JSON.stringify(String(HOTKEY || "").toLowerCase()) + "," + (START_OFF ? "true" : "false") + "," + (Number(HINT_SECONDS) || 0) + "," + (Number(HOLD_MS) || 500) + ");";

  var css =
    "html.touch #skillbar .skill-slot.mvt-slot{pointer-events:auto}" +
    "#skillbar .skill-slot.mvt-slot{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}" +
    "#skillbar .skill-slot.mvt-slot::before{content:'';position:absolute;left:2px;top:2px;width:7px;height:7px;border-radius:50%;background:#2fbf5b;box-shadow:0 0 0 1px #fff;z-index:2;pointer-events:none}" +
    "#skillbar .skill-slot.mvt-off::before{display:none}" +
    "#skillbar .skill-slot.mvt-off img{filter:grayscale(1) brightness(.6)}" +
    "#skillbar .skill-slot.mvt-off .cd,#skillbar .skill-slot.mvt-off .cdt{display:none}" +
    "#skillbar .skill-slot.mvt-off::after{content:'OFF';position:absolute;left:0;right:0;top:50%;transform:translateY(-50%) rotate(-12deg);text-align:center;font:900 11px/1 system-ui,sans-serif;color:#fff;background:#c62828e6;padding:2px 0;pointer-events:none;z-index:3}" +
    "#skillbar .skill-slot.mvt-off{box-shadow:inset 0 0 0 2px #c62828}" +
    "#mvt-toast,#mvt-hint{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:50;font:700 14px/1.3 system-ui,sans-serif;color:#fff;padding:6px 14px;border-radius:14px;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center;max-width:min(460px,70vw)}" +
    "#mvt-toast{background:#1e6b3aee;white-space:nowrap}" +
    "#mvt-hint{background:#1d2d57e8;font-weight:600;font-size:13px;display:flex;flex-direction:column;gap:2px;padding:6px 16px;max-width:min(520px,92vw)}#mvt-hint b{font-size:14px;color:#ffe08a}#mvt-hint span{color:#fff}" +
    "#mvt-hint.show{opacity:1}" +
    "#mvt-toast.off{background:#b3261eee}#mvt-toast.show{opacity:1}";

  var files = {}; files[slPath] = { edits: [[A_OLD, A_NEW], [B_OLD, B_NEW]] };
  ROMODS.register({ id: "movetoggle", name: "衝鋒／影步類技能開關", version: "3", data: { files: files, js: js, css: css } });
})();
