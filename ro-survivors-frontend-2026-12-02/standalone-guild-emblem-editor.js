import {emblem} from "./standalone-guild-war-emblem.js";

// Keep flat pixel art lossless. For photographs split the largest colour
// ranges first, dividing each box by pixel count (weighted median cut).
export function encodeGuildPixels(rgba) {
  const visible = [];
  for (let i=0; i<576; i++) {
    if (rgba[i*4+3] >= 128) visible.push(i);
  }
  if (!visible.length) return null;

  function box(indices) {
    let channel=0, range=0;
    for (let c=0; c<3; c++) {
      let min=255, max=0;
      for (const i of indices) {
        const v=rgba[i*4+c];
        min=Math.min(min,v);
        max=Math.max(max,v);
      }
      if (max-min>range) { channel=c; range=max-min; }
    }
    return {indices,channel,range};
  }

  const boxes=[box(visible)];
  while (boxes.length<15) {
    const widest=boxes.reduce((a,b)=>a.range>=b.range ? a : b);
    if (!widest.range) break;
    const {indices,channel}=widest;
    const value=i=>rgba[i*4+channel];
    indices.sort((a,b)=>value(a)-value(b));
    // Split between distinct values so a flat colour stays in one box.
    let cut=1;
    for (let i=1; i<indices.length; i++) {
      if (value(indices[i-1])!==value(indices[i])) cut=i;
      if (cut>=indices.length/2) break;
    }
    boxes.splice(boxes.indexOf(widest),1,box(indices.slice(0,cut)),box(indices.slice(cut)));
  }
  const bytes=new Uint8Array(333);
  boxes.forEach(({indices},k)=>{
    for (let c=0;c<3;c++) {
      const sum=indices.reduce((n,i)=>n+rgba[i*4+c],0);
      bytes[3*k+c]=Math.round(sum/indices.length);
    }
    for (const i of indices) bytes[45+(i>>1)]|=(k+1)<<(i%2 ? 0 : 4);
  });
  return btoa(String.fromCharCode(...bytes));
}

async function decode(file) {
  if (file.size>5*1024*1024) throw Error("圖片超過 5 MB，請先縮小檔案。");
  const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
  const header=String.fromCharCode(...bytes);
  if (!(header.startsWith("\x89PNG\r\n\x1a\n") || header.startsWith("\xff\xd8\xff") ||
        header.startsWith("BM") || header.startsWith("RIFF") && header.slice(8)==="WEBP")) {
    throw Error("請選擇 PNG、JPG、WebP 或 BMP 圖片。");
  }
  let bitmap;
  try { bitmap=await createImageBitmap(file); }
  catch { throw Error("無法讀取這張圖片，請換一張再試。"); }
  if (bitmap.width*bitmap.height>16777216) {
    bitmap.close();
    throw Error("圖片解析度過高，請先縮小至 1,600 萬像素以內。");
  }
  return bitmap;
}

export async function cropGuildEmblem(parent, file, apply) {
  const image=await decode(file);
  if (!parent.isConnected) { image.close(); return; }
  const dialog=document.createElement("dialog");
  dialog.className="ro-window guild-crop";
  dialog.setAttribute("aria-label","裁切會徽");
  dialog.innerHTML=`
    <div class="ro-title">裁切會徽</div>
    <div class="guild-crop-body">
      <p>拖曳圖片或按方向鍵調整位置。</p>
      <div class="guild-crop-images">
        <canvas width="288" height="288" tabindex="0" aria-label="裁切範圍"></canvas>
        <div>會徽預覽<div class="guild-crop-large"></div><div class="guild-crop-icon"></div><small>24 × 24</small></div>
      </div>
      <label>縮放<input type="range" min="1" max="4" step="0.05" value="1"></label>
      <small role="status"></small>
      <div class="guild-row">
        <button type="button" class="ro-btn small">重置</button>
        <button type="button" class="ro-btn small">取消</button>
        <button type="button" class="ro-btn small primary">套用</button>
      </div>
    </div>`;
  const frame=dialog.querySelector("canvas"), zoom=dialog.querySelector("input");
  const [reset,cancel,ok]=dialog.querySelectorAll("button");
  const ctx=frame.getContext("2d"), small=document.createElement("canvas");
  small.width=small.height=24;
  const sample=small.getContext("2d",{willReadFrequently:true});
  sample.imageSmoothingQuality="high";
  let x=image.width/2, y=image.height/2, size, drag, pixels;
  function redraw() {
    size=Math.min(image.width,image.height)/Number(zoom.value);
    x=Math.max(size/2,Math.min(image.width-size/2,x));
    y=Math.max(size/2,Math.min(image.height-size/2,y));
    for (const target of [ctx,sample]) {
      const width=target.canvas.width;
      target.clearRect(0,0,width,width);
      target.imageSmoothingEnabled=size>width;
      target.drawImage(image,x-size/2,y-size/2,size,size,0,0,width,width);
    }
    pixels=encodeGuildPixels(sample.getImageData(0,0,24,24).data);
    ok.disabled=!pixels;
    dialog.querySelector('[role="status"]').textContent=pixels ?
      "保留透明背景，最多 15 色。套用後仍需送審。" : "裁切範圍全透明，請移動或縮放圖片。";
    for (const preview of dialog.querySelectorAll(".guild-crop-large,.guild-crop-icon")) {
      preview.replaceChildren(...(pixels ? [emblem(0,pixels)] : []));
    }
  }
  zoom.oninput=redraw;
  frame.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    frame.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,left:e.clientX,top:e.clientY,x,y};
  };
  frame.onlostpointercapture=()=>{ drag=null; };
  frame.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    const scale=size/frame.getBoundingClientRect().width;
    x=drag.x-(e.clientX-drag.left)*scale;
    y=drag.y-(e.clientY-drag.top)*scale;
    redraw();
  };
  frame.onkeydown=e=>{
    const delta={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[1,0],ArrowRight:[-1,0]}[e.key];
    if (!delta) return;
    e.preventDefault();
    x+=delta[0]*size/24;
    y+=delta[1]*size/24;
    redraw();
  };
  reset.onclick=()=>{ zoom.value="1"; x=image.width/2; y=image.height/2; redraw(); };
  // A native close event runs later, possibly after the next file opens.
  // Retire the current canvas and image before returning to the picker.
  function dismiss() {
    dialog.close();
    dialog.remove();
    image.close();
  }
  cancel.onclick=dismiss;
  dialog.oncancel=e=>{ e.preventDefault(); dismiss(); };
  ok.onclick=()=>{ if (pixels) { apply(pixels); dismiss(); } };
  parent.append(dialog);
  redraw();
  dialog.showModal();
}
