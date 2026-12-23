/* RO Survivors「登入頁面省 CPU」MOD v2（MOD Loader 格式）
 *
 * 登入／選角畫面原本整個畫面每秒重畫 60 次，背後的戰鬥畫布也一直空轉。本 MOD：
 *   1. 停掉背景緩慢飄移、上升光點、Logo 浮動、紅點閃爍（它們會逼瀏覽器一直重畫整個畫面）
 *   2. 走路的怪物保留，改成每秒約 16 張，而且只重畫怪物走動的下半部
 *   3. 沒有在城鎮、戰鬥或營地防衛戰時，暫停背後看不見的遊戲畫布；進場就自動恢復
 * 戰鬥與城鎮本身完全不受影響。
 * v2：配合新增的「哥布靈營地防衛戰」，防衛戰進行中不會暫停畫布（v1 會讓它停住）。
 * 停用：網址加 ?nomod=title-cpu
 */
(function () {
  "use strict";
  // ───────────── 設定區 ─────────────
  var PARADE_MS = 60;   // 怪物每幾毫秒畫一次：60 = 約 16 張／秒；原版 32 = 約 30 張／秒；越大越省
  // ─────────────────────────────────

  var mainEdits = [
    ["const u3=32,", "const u3=" + (Number(PARADE_MS) || 60) + ","],
    // 用計時器等到該畫的時候才要求下一張，不再每秒空跑 60 次
    ["this.raf=requestAnimationFrame(this.frame),e-this.drawn<O1.ms)return;this.drawn=e,(this.canvas.clientWidth!==this.w||this.canvas.clientHeight!==this.h)&&this.resize();",
     "this.tm=setTimeout(()=>{this.raf=requestAnimationFrame(this.frame)},Math.max(0,O1.ms-10)),document.hidden)return;this.drawn=e;const pb=this.canvas.parentElement;(pb.clientWidth!==this.w||pb.clientHeight!==this.h)&&this.resize();"],
    ["{cancelAnimationFrame(this.raf),this.raf=0,window.removeEventListener", "{clearTimeout(this.tm),cancelAnimationFrame(this.raf),this.raf=0,window.removeEventListener"],
    // 張數變少後，每步時間上限要放寬，怪物才會維持原本的走路速度
    ["Math.min(.05,(e-(this.last||e))/1e3)", "Math.min(.15,(e-(this.last||e))/1e3)"],
    // 畫布只留怪物會走到的下半部；沒有飛行怪物時不使用第二張全螢幕畫布
    ["this.ratio=e,this.w=this.canvas.clientWidth,this.h=this.canvas.clientHeight;for(const[t,s]of[[this.canvas,this.ctx],[this.flyCanvas,this.flyCtx]])t.width=Math.round(this.w*e),t.height=Math.round(this.h*e),s.setTransform(e,0,0,e,0,0),s.imageSmoothingEnabled=!1});",
     "const pb=this.canvas.parentElement;this.ratio=e,this.w=pb.clientWidth,this.h=pb.clientHeight;const pt=Math.max(0,Math.floor(this.h*.74-250*Math.max(.75,Math.min(1.25,this.h/900))-60));this.canvas.style.top=pt+\"px\",this.canvas.style.height=this.h-pt+\"px\";const pf=eE.some(t=>t.fly);this.flyCanvas.style.display=pf?\"\":\"none\";for(const[t,s,o,i]of[[this.canvas,this.ctx,pt,1],[this.flyCanvas,this.flyCtx,0,pf]])t.width=i?Math.round(this.w*e):0,t.height=i?Math.round((this.h-o)*e):0,s.setTransform(e,0,0,e,0,-o*e),s.imageSmoothingEnabled=!1});"],
    // 沒有城鎮（ce）、戰鬥（W）、營地防衛戰（towerDefense）時停下遊戲畫布，每 0.1 秒檢查一次是否該恢復（開著效能面板時不停）
    ["Es.ticker.add(u=>{if(cloudPlayBlocked)return;",
     "Es.ticker.add(u=>{if(cloudPlayBlocked)return;if(!ce&&!W&&!(typeof towerDefense!='undefined'&&towerDefense)&&!vV()){Es.ticker.stop();const wake=()=>{ce||W||typeof towerDefense!='undefined'&&towerDefense||vV()?Es.ticker.start():setTimeout(wake,100)};setTimeout(wake,100);return}"]
  ];

  var css = "#splash .sp-bg,#splash .sp-logo-name,body.sp-backdrop #charselect .brand-name,.sp-news-btn.fresh:after{animation:none!important}#splash .sp-motes{display:none!important}";

  ROMODS.register({ id: "titlecpu", name: "登入頁面省 CPU", version: "2", data: { main: mainEdits, css: css } });
})();
