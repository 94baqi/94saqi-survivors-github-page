import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {createHash} from "node:crypto";
import {createGuildWar} from "../server/guild-war.mjs";
import {defaults,validRules,currentSlot,nextSlot,castleAt} from "../server/guild-war-settings.mjs";
import {freshBuild,HOUR} from "../ro-survivors-frontend-2026-12-02/standalone-guild-war-rules.js";
import {castleBanners} from "../ro-survivors-frontend-2026-12-02/standalone-town-banners.js";
import {warNoticeText} from "../ro-survivors-frontend-2026-12-02/standalone-town-war-news.js";

const dual={...defaults,schedule:"dual",startMinute:1260,duration:30,rightMinute:1380,rightDuration:30,hp:100};
const date=Date.parse("2026-12-18T00:00:00+08:00");
const at=(h,m=0)=>date+h*HOUR+m*60000;
const owner={id:"prior",name:"原城主",emblem:2};
const read=arena=>arena.manage("operator",{mode:"read"});
function change(arena,rules,mode="now",due){
  const state=read(arena);
  const result=arena.manage("operator",{mode,due,rules,version:state.version,confirmCancel:state.start});
  assert.ok(!result.error,result.error);
  return result;
}
function battle(t,initial=dual,home=owner){
  const folder=mkdtempSync(join(tmpdir(),"dual-war-"));
  let time=at(20,10);
  const launch=()=>createGuildWar({file:join(folder,"war.json"),owner:home,initial,now:()=>time});
  let arena=launch();
  t.after(()=>{arena.close();rmSync(folder,{recursive:true,force:true});});
  return {
    get arena(){return arena;},
    go(h,m=0){time=at(h,m);return arena.status();},
    restart(){arena.close();arena=launch();return arena.status();},
    capture(name,emblem){
      const seat=arena.join({guild:name,seat:name,name,emblem},{name:"Player",look:{job:"swordsman",gender:"m"}},
        {...freshBuild("swordsman"),skills:["bash","magnum","sword_dance","shield_bash"]},arena.start);
      assert.ok(seat.id,seat.error);
      arena.control(seat.id,{t:"native",seq:1,life:1,hits:[[0,100,0]]});
      assert.equal(arena.status().holder,name);
    },
  };
}
test("two Taipei slots, including midnight rollover, reject overlaps and reversed flags",()=>{
  assert.ok(validRules(dual));
  assert.equal(nextSlot(dual,at(12)),at(21));
  assert.equal(currentSlot(dual,at(21,29)),at(21));
  assert.equal(currentSlot(dual,at(21,30)),null);
  assert.equal(nextSlot(dual,at(21,30)),at(23));
  assert.equal(nextSlot(dual,at(23,30)),at(45));
  const friday={...dual,days:32,rightDuration:90};
  assert.equal(castleAt(friday,currentSlot(friday,at(24,29))),"right");
  assert.equal(currentSlot(friday,at(24,30)),null);
  assert.equal(nextSlot(friday,at(24)),at(21+7*24));
  for(const patch of [{rightMinute:1270},{rightMinute:1230},{rightMinute:1440},{rightDuration:1321},
    {rightDuration:0},{rightDuration:30.5},{rightMinute:"1380"},{extra:"field"}]){
    assert.equal(validRules({...dual,...patch}),false);
  }
});
test("single incumbent seeds both flags once, settlements, scoring and replay stay independent",t=>{
  const game=battle(t,defaults);
  change(game.arena,dual,"next");
  const idle=game.go(21);
  assert.equal(idle.castle,"left");
  assert.deepEqual(idle.castles,{left:owner,right:owner});
  const notices=[];
  game.arena.subscribe(n=>notices.push(n));
  game.capture("Rabbit",4);
  assert.equal(castleBanners(game.arena.status()).left.name,owner.name);
  const gap=game.go(21,30);
  assert.equal(gap.open,false);
  assert.equal(gap.nextCastle,"right");
  assert.equal(gap.previous.winner.name,"Rabbit");
  assert.equal(gap.previous.rows[0].score,6);
  assert.match(warNoticeText(notices.at(-1)).detail,/左旗/);
  assert.equal(game.restart().castles.left.name,"Rabbit");
  assert.equal(game.arena.history.detail(at(21)).castle,"left");
  const right=game.go(23);
  assert.equal(right.owner.id,owner.id);
  assert.equal(right.rows[0].captures,1);
  game.capture("騎行",7);
  assert.equal(game.restart().holder,"騎行");
  const settled=game.go(23,30);
  assert.equal(settled.nextCastle,"left");
  assert.deepEqual(castleBanners(settled),{left:{name:"Rabbit",emblem:4},right:{name:"騎行",emblem:7}});
  assert.deepEqual(game.arena.history.list().rounds.slice(0,2).map(r=>r.castle),["right","left"]);
  assert.deepEqual(read(game.arena).castles,{left:"Rabbit",right:"騎行"});
  game.restart();
  for(const [hour,name] of [[45,"Rabbit"],[47,"騎行"]]){
    const state=game.go(hour);
    assert.equal(state.owner.name,name);
    assert.equal(state.holder,name);
    assert.deepEqual(state.rows.map(r=>[r.name,r.captures,r.kills]),[[name,1,0]]);
    assert.equal(game.go(hour,30).previous.rows[0].score,6);
  }
});
test("time changes, scheduled changes and cancellation never transfer castle credits",t=>{
  const game=battle(t);
  assert.equal(game.arena.status().open,false);
  assert.equal(game.go(21).castle,"left");
  game.capture("Rabbit",4);
  game.go(21,30);
  const later={...dual,startMinute:1320,rightMinute:1390,rightDuration:25};
  assert.equal(change(game.arena,later).nextStart,at(23,10));
  assert.equal(game.go(22).open,false);
  change(game.arena,{...later,rightDuration:20},"at",at(23,12));
  assert.equal(game.go(23,10).end,at(23,35));
  assert.equal(game.go(23,12).end,at(23,30));
  game.capture("Visitor",8);
  change(game.arena,{...later,enabled:false});
  assert.equal(game.restart().castles.right.name,owner.name);
  assert.equal(game.arena.history.list().total,1);
  game.go(23,50);
  change(game.arena,later);
  assert.equal(game.go(46).owner.name,"Rabbit");
  assert.equal(game.go(47,10).owner.name,owner.name);
});
test("takedown updates both flags between battles, keeps the archived emblem",t=>{
  const pixels="/".repeat(444);
  const game=battle(t,dual,{...owner,pixels});
  game.go(21);
  game.go(21,30);
  game.arena.setEmblemRemovals([createHash("sha256").update(owner.id+"\x1f"+pixels).digest("hex")]);
  const state=game.restart();
  assert.deepEqual(state.castles,{left:owner,right:owner});
  assert.equal(game.arena.history.detail(at(21)).winner.pixels,pixels);
  assert.equal(game.go(23).owner.pixels,undefined);
});
