import test from "node:test";
import assert from "node:assert/strict";
import {encodeGuildPixels} from "../ro-survivors-frontend-2026-12-02/standalone-guild-emblem-editor.js";
import {validGuildPixels,guildEmblemArt} from "../ro-survivors-frontend-2026-12-02/standalone-guild-war-emblem.js";
import {castleBanner} from "../ro-survivors-frontend-2026-12-02/standalone-town-banners.js";

test("custom emblems preserve pixel boundaries, RGB and transparency at 24 × 24",()=>{
  const rgba=new Uint8ClampedArray(24*24*4);
  assert.equal(encodeGuildPixels(rgba),null);
  rgba.set([23,42,85,127]);
  rgba.set([1,2,3,128],4);
  rgba.set([1,2,3,255],8);
  rgba.set([255,0,128,255],rgba.length-4);
  const pixels=encodeGuildPixels(rgba);
  assert.ok(validGuildPixels(pixels));
  assert.equal(pixels.length,444);
  const art=guildEmblemArt(1,pixels);
  assert.ok(art.custom);
  assert.deepEqual(art.layers,[["#010203","M1 0H3v1H1Z"],["#ff0080","M23 23H24v1H23Z"]]);
  const owner={name:"星光旅團",emblem:1,pixels};
  assert.deepEqual(castleBanner({now:1,end:2,owner}),owner);
});

test("invalid images fall back to the numbered crest, with no user-supplied markup",()=>{
  for(const bad of [null,{},123,"A".repeat(444),"/".repeat(445),"/".repeat(443)+"\n",
    "<svg>".padEnd(444,"A"),"data:image/svg+xml".padEnd(444,"/")]){
    assert.ok(!validGuildPixels(bad));
    assert.deepEqual(guildEmblemArt(3,bad),guildEmblemArt(3));
  }
});

test("colour reduction is deterministic, uses at most 15 colours and keeps all opaque pixels",()=>{
  const rgba=new Uint8Array(24*24*4);
  for(let i=0;i<576;i++)rgba.set([i%256,Math.floor(i/24)*10,(i*17)%256,255],i*4);
  const pixels=encodeGuildPixels(rgba);
  assert.equal(encodeGuildPixels(rgba),pixels);
  assert.equal(guildEmblemArt(0,pixels).layers.length,15);
  for(const byte of Buffer.from(pixels,"base64").slice(45))assert.ok((byte>>4) && (byte&15));
});
