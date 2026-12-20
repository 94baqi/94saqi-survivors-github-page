/* RO Survivors「衝鋒／影步類技能開關」MOD v1（MOD Loader 格式）
 *
 * 玩家反應：衝鋒、影步這類「會把角色帶走」的技能，有時候不想讓它自動施放。
 * 這個 MOD 讓這些技能可以隨時開關：
 *   ・電腦：按下方技能列上的技能圖示，或按鍵盤「F」鍵（一次切換全部衝鋒／影步類技能）。
 *   ・手機：直接點下方技能列上的技能圖示。
 *   ・關閉中的技能圖示會變灰並顯示紅色「OFF」，冷卻照樣保持就緒，打開後立刻可以施放。
 *   ・開關狀態會記住，下一場、重新整理後都一樣。
 *
 * 想調整：改下面的「設定區」。停用整個 MOD：網址加 ?nomod=movetoggle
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

  var js = "(" + function (SKILLS, HOTKEY, START_OFF) {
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
    function paint() {
      slotsOnBar().forEach(function (el) {
        el.classList.add("mvt-slot");
        el.classList.toggle("mvt-off", !!off[el.dataset.skill]);
        el.title = SKILLS[el.dataset.skill] + "：" + (off[el.dataset.skill] ? "已關閉" : "已開啟") + "（點一下切換" + (HOTKEY ? "，或按 " + HOTKEY.toUpperCase() : "") + "）";
      });
    }
    var toastEl = null, toastT = 0;
    function toast(text, isOff) {
      if (!toastEl) { toastEl = document.createElement("div"); toastEl.id = "mvt-toast"; document.body.appendChild(toastEl); }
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
      var el = slotFrom(ev); if (!el) return;
      if (ev.button !== undefined && ev.button > 0) return;
      ev.preventDefault(); ev.stopPropagation();
      toggleOne(el.dataset.skill);
      if (ev.pointerType === "touch") {   // 手機點一下時，遊戲會跳出技能說明框，自動收起
        [60, 400].forEach(function (ms) { setTimeout(function () { var tip = document.getElementById("skill-tip"); if (tip) tip.classList.add("hidden"); }, ms); });
      }
    }, true);
    // 擋掉同一次點擊衍生的事件，避免手機上同時被當成搖桿或點地移動
    ["touchstart", "mousedown", "click"].forEach(function (type) {
      document.addEventListener(type, function (ev) { if (slotFrom(ev)) { ev.stopPropagation(); if (type !== "touchstart") ev.preventDefault(); } }, { capture: true, passive: type !== "touchstart" ? false : true });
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
    function watch() {
      var b = bar();
      if (!b) return setTimeout(watch, 500);
      new MutationObserver(paint).observe(b, { childList: true, subtree: false });
      paint();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  }.toString() + ")(" + JSON.stringify(MOVE_SKILLS) + "," + JSON.stringify(String(HOTKEY || "").toLowerCase()) + "," + (START_OFF ? "true" : "false") + ");";

  var css =
    "html.touch #skillbar .skill-slot.mvt-slot{pointer-events:auto}" +
    "#skillbar .skill-slot.mvt-slot{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}" +
    "#skillbar .skill-slot.mvt-slot::before{content:'';position:absolute;left:2px;top:2px;width:7px;height:7px;border-radius:50%;background:#2fbf5b;box-shadow:0 0 0 1px #fff;z-index:2;pointer-events:none}" +
    "#skillbar .skill-slot.mvt-off::before{display:none}" +
    "#skillbar .skill-slot.mvt-off img{filter:grayscale(1) brightness(.6)}" +
    "#skillbar .skill-slot.mvt-off .cd,#skillbar .skill-slot.mvt-off .cdt{display:none}" +
    "#skillbar .skill-slot.mvt-off::after{content:'OFF';position:absolute;left:0;right:0;top:50%;transform:translateY(-50%) rotate(-12deg);text-align:center;font:900 11px/1 system-ui,sans-serif;color:#fff;background:#c62828e6;padding:2px 0;pointer-events:none;z-index:3}" +
    "#skillbar .skill-slot.mvt-off{box-shadow:inset 0 0 0 2px #c62828}" +
    "#mvt-toast{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:2147482000;font:700 14px/1.3 system-ui,sans-serif;color:#fff;background:#1e6b3aee;padding:6px 14px;border-radius:14px;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}" +
    "#mvt-toast.off{background:#b3261eee}#mvt-toast.show{opacity:1}";

  var files = {}; files[slPath] = { edits: [[A_OLD, A_NEW], [B_OLD, B_NEW]] };
  ROMODS.register({ id: "movetoggle", name: "衝鋒／影步類技能開關", version: "1", data: { files: files, js: js, css: css } });
})();
