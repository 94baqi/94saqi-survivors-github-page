/* RO Survivors「低階手機順跑三倍速」MOD v3（MOD Loader 格式）
 *
 * CPU：3 倍速時遊戲每畫一張圖要先算 3 次以上的戰鬥，原版每次都順便更新一遍怪物貼圖、
 *      鏡頭、特效、雨雪，但只有最後一次看得到。本 MOD 讓這些「只跟畫面有關」的更新每張圖只做一次。
 *      移動、碰撞、傷害、掉寶照樣每次都算，戰鬥結果與原版相同。
 * GPU：手機在倍速時若跑不順，自動分級降低畫面張數與解析度；離開倍速或戰鬥就恢復玩家的設定。
 * 組隊、公會戰、世界王、PvP 完全不啟用。
 * 停用：網址加 ?nomod=mobile-speed
 */
(function () {
  "use strict";
  // ───────────────────────── 設定區 ─────────────────────────
  var MOBILE_ONLY = true;   // 自動降畫質：true = 只有手機；false = 電腦也會
  var START_LEVEL = 0;      // 一開始的省電等級：0 = 先照原設定，跑不動才降；1、2、3 = 直接從該級開始
  // 每一級：fps = 每秒最多幾張畫面，res = 解析度倍率上限（遊戲設定：高 1.5、中 1、低 0.75）
  var LEVELS = [
    { fps: 0,  res: 9 },     // 0：照玩家自己的設定
    { fps: 30, res: 1 },     // 1
    { fps: 30, res: 0.75 },  // 2
    { fps: 20, res: 0.6 }    // 3：最省
  ];
  // ────────────────────────────────────────────────────────

  function get(u) { var x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return (x.status === 200 || x.status === 0) ? x.responseText : ""; }
  var html = get("index.html"), mm = html.match(/build\/main-[\w.-]+\.js/);
  if (!mm) throw new Error("index.html 找不到 build/main-*.js");
  var sm = get(mm[0]).match(/soul_linker-[\w-]+\.js/);
  if (!sm) throw new Error("主程式找不到 build/soul_linker-*.js");

  var mainEdits = [
    // 一張畫面內的所有戰鬥計算包在一起，結束後才更新一次畫面
    ["  while (this.stepAcc >= Co.STEP * .999) {\n    this.stepAcc -= Co.STEP;\n    this.tick(Co.STEP);\n  }",
     "  const perf = window.__roPerf, batch = perf && perf.solo(this) && this.stepAcc >= Co.STEP * 1.999;\n" +
     "  if (batch) perf.mid = true;\n" +
     "  try {\n    while (this.stepAcc >= Co.STEP * .999) {\n      this.stepAcc -= Co.STEP;\n      this.tick(Co.STEP);\n    }\n" +
     "  } finally { if (batch) perf.flush(this); }"],
    // 鏡頭：renderWorld 每張畫面本來就會再算一次
    ["const t=e*1e3;this.updateCamera();const s=this.camFocus??this.player;",
     "const t=e*1e3;(window.__roPerf&&window.__roPerf.mid)||this.updateCamera();const s=this.camFocus??this.player;"],
    // 雨雪：累計時間，每張畫面畫一次
    ["drawRain(e,t,s){", "drawRain(e,t,s){if(window.__roPerf&&window.__roPerf.mid)return window.__roPerf.addRain(this,e,t,s);"],
    // 沒中毒的怪物不必每次重建空的中毒清單
    ["else p.poisonDps=0,p.poisons.clear();", "else p.poisonDps=0,p.poisons.size&&p.poisons.clear();"],
    // 聖誕地圖：沒被擊退的怪物不必每次檢查腳下有沒有冰（擊退速度已經是 0，或小到加上去也不會改變位置）
    ["p.kx*=xmasIceFriction(this,p,o),p.ky*=xmasIceFriction(this,p,o),",
     "p.kx=Math.abs(p.kx)>1e-30?p.kx*xmasIceFriction(this,p,o):0,p.ky=Math.abs(p.ky)>1e-30?p.ky*xmasIceFriction(this,p,o):0,"],
    // 手機自動分級
    ["m=ce||W?Be.fpsCap?Be.fpsLimit:0:M3()?10:30;",
     "m=(k=>window.__roPerf?window.__roPerf.frame(k,W&&!ce?W:null,tr>0&&W&&W.endless?gh:qc,u.elapsedMS):k)(ce||W?Be.fpsCap?Be.fpsLimit:0:M3()?10:30);"]
  ];

  var slEdits = [
    ["if(this.stateTime+=e,Qp){", "if(window.__roPerf&&window.__roPerf.mid)return window.__roPerf.enemy(this,e,a,gw,vw,E0);if(this.stateTime+=e,Qp){"],
    ["this.faceX=e,this.faceY=a,Qp||(this.sprite.dir=yl(e,a))", "this.faceX=e,this.faceY=a,Qp||window.__roPerf&&window.__roPerf.mid||(this.sprite.dir=yl(e,a))"],
    ["this.build(),!Qp&&this.built&&this.data.layers.forEach(", "this.build(),!Qp&&this.built&&!(window.__roPerf&&window.__roPerf.mid&&window.__roPerf.addFx(this,a))&&this.data.layers.forEach("],
    ["function UN(t){const e=Math.min(Ms?1.5:2,window.devicePixelRatio||1);return t===\"high\"?e:t===\"mid\"?Math.min(1,e):.75}",
     "function UN(t){const e=Math.min(Ms?1.5:2,window.devicePixelRatio||1),r=t===\"high\"?e:t===\"mid\"?Math.min(1,e):.75;return window.__roPerf?window.__roPerf.res(r):r}"],
    ["function By(t){return Gp.add(t)", "function By(t){window.__roPerf&&(window.__roPerf.notify=notifySettings);return Gp.add(t)"]
  ];

  // 遊戲原有的自動降特效以 60 FPS 為標準；限制張數後改用實際上限判斷，才不會誤判
  var fxEdits = [["const target = settings.fpsCap ? settings.fpsLimit : 60;",
    "const target = Math.min(settings.fpsCap ? settings.fpsLimit : 60, window.__roPerf?.cap || 60);"]];

  var js = "(" + function (MOBILE_ONLY, START, LEVELS) {
    var KEY = "ro-mod-speed-level", fx = new Set(), rain = null;
    var level = START, on = false, ms = 0, n = 0, bad = 0, warm = 0;
    try { var s = sessionStorage.getItem(KEY); if (s !== null && LEVELS[+s]) level = Math.max(START, +s); } catch (e) {}
    function touch() { return !MOBILE_ONLY || document.documentElement.classList.contains("touch"); }
    function solo(w) { return !(w.coop || w.standaloneParty || w.guildWar || w.wbRun || w.pvp || w.deterministic); }
    function setOn(v) { if (on === v) return; on = v; ms = n = bad = warm = 0; apply(); }
    function apply() { P.cap = on ? LEVELS[level].fps : 0; if (P.notify) P.notify(); }
    var P = window.__roPerf = {
      mid: false, cap: 0, notify: null, solo: solo,
      get level() { return on ? level : 0; },
      // 只推進怪物的計時，不碰貼圖；算式與原版 updateView 相同
      enemy: function (m, e, now, fleeMs, fleeSpeed, dieMs) {
        m.stateTime += e;
        var s = m.sprite;
        if (!(m.freezeUntil > now) && m.stunUntil <= now && m.sleepUntil <= now) {
          if (s.playSounds) s.update(e); else s.time += e * s.speed;
        }
        if (m.flash > 0) m.flash -= e;
        if (m.state === "dead") {
          if (m.def.flee) {
            m.x += m.faceX * fleeSpeed * (e / 1e3); m.y += m.faceY * fleeSpeed * (e / 1e3);
            if (m.stateTime / fleeMs > 1) m.removed = true;
          } else if (m.stateTime / dieMs > 1.2) m.removed = true;
        } else if (m.def.fuse) {
          var r = Math.min(1, (now - m.bornAt) / m.def.fuse.secs);
          m.fusePhase += e / 1e3 * (1 + 9 * r * r);
        }
        m.overlays.forEach(function (o) { if (o.visible) o.update(e); });
      },
      addFx: function (f, at) { f.__at = at; fx.add(f); return true; },
      addRain: function (a, e, w, h) { if (rain && rain.a === a) { rain.e += e; rain.w = w; rain.h = h; } else rain = { a: a, e: e, w: w, h: h }; },
      // 這張畫面的計算都做完了：用 0 毫秒更新一次，把畫面對齊到最新狀態
      flush: function (w) {
        P.mid = false;
        for (var i = 0; i < w.enemies.length; i++) w.enemies[i].updateView(0, w.time);
        fx.forEach(function (f) {
          if (f.view.destroyed) return;
          f.data.layers.forEach(function (o, k) { var q = f.sprites[k]; if (q && !q.destroyed) f.pose(q, o.keys, f.__at, o.tex); });
        });
        fx.clear();
        var r = rain; rain = null;
        if (r && !r.a.view.destroyed) r.a.drawRain(r.e, r.w, r.h);
      },
      res: function (r) { return on ? Math.min(r, LEVELS[level].res) : r; },
      // 每張畫面呼叫一次，回傳這次的張數上限（0 = 不限）
      frame: function (base, w, pace, dt) {
        setOn(!!w && pace > 1 && w.state !== "over" && touch() && solo(w));
        if (!on) return base;
        var cap = LEVELS[level].fps, lim = cap ? (base > 0 ? Math.min(base, cap) : cap) : base;
        if (w.state !== "playing" || document.hidden || w.world3d.loading || !(dt > 0 && dt < 1000)) { ms = n = warm = 0; return lim; }
        if ((warm += dt) < 2000) return lim;          // 剛進場或剛選完卡，先不計
        ms += dt; n++;
        if (ms >= 1000) {
          var fps = n * 1000 / ms, want = Math.min(lim || 60, 60); ms = n = 0;
          bad = fps < want * 0.8 ? bad + 1 : 0;
          if (bad >= 2 && level < LEVELS.length - 1) {
            level++; bad = 0; warm = 0;
            try { sessionStorage.setItem(KEY, level); } catch (e) {}
            apply();
          }
        }
        return lim;
      }
    };
  }.toString() + ")(" + !!MOBILE_ONLY + "," + (Math.max(0, Math.min(LEVELS.length - 1, START_LEVEL | 0))) + "," + JSON.stringify(LEVELS) + ");";

  var files = { "standalone-battle-effects.js": { edits: fxEdits } };
  files["build/" + sm[0]] = { edits: slEdits };
  ROMODS.register({ id: "mobilespeed", name: "低階手機順跑三倍速", version: "3", data: { main: mainEdits, files: files, js: js } });
})();
