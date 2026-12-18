import {test} from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,rmSync,readFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
import {createWorldBoss} from "../server/world-boss.mjs";
import {createPartyServer} from "../server/party-server.mjs";
import {bossWindow,initialBossRules,validBossRules} from "../server/world-boss-settings.mjs";
import {worldBossTickerText,worldBossNoticeText,worldBossPanelHtml} from "../ro-survivors-frontend-2026-12-02/standalone-world-boss.js";

const noon=Date.parse("2026-12-18T12:00:00+08:00"), minute=60000;
const user={key:"anon:player-1234567890123456",name:"夏月",job:"knight",run:"test-hero-100"};
const read=boss=>boss.manage("operator",{mode:"read"});
function set(boss,patch,mode="now",due=null){
  const s=read(boss);
  const answer=boss.manage("operator",{mode,due,rules:{...s.rules,...patch},version:s.version,confirmCancel:s.event?.id});
  assert.equal(answer.error,undefined);
  return answer;
}
function fileFor(t){
  const folder=mkdtempSync(join(tmpdir(),"boss-live-"));
  t.after(()=>rmSync(folder,{recursive:true,force:true}));
  return join(folder,"world-boss.json");
}
test("fixed HP scales the live pool but preserves identity, contribution, report timing and receipts",()=>{
  let now=noon+302000;
  const boss=createWorldBoss({now:()=>now,firstPool:100000});
  const eventId=boss.view().event.id;
  const hit={...user,seq:1,eventId,points:1000};
  assert.equal(boss.report(hit).accepted,600);
  set(boss,{auto:false,hp:200000});
  const current=boss.view(user.key);
  assert.equal(current.event.id,eventId);
  assert.deepEqual([current.event.left,current.event.max,current.me.points,current.me.pooled],[198800,200000,600,600]);
  assert.equal(boss.report(hit).reason,"duplicate");
  assert.equal(boss.report({...hit,seq:2}).accepted,0);
  assert.ok(!("history" in current||"rules" in current||"queue" in current));
  now+=60*minute;
  assert.equal(boss.view().event.max,200000);
  set(boss,{auto:true});
  assert.equal(boss.view().event.max,200000);
  boss.report({...user,seq:1,points:1000});
  now+=60*minute;
  assert.ok(boss.view().event.max<200000);
});

test("cancel ends a hunt without a ranking, victory, escape settlement or reward even after restart",t=>{
  let now=noon+minute;
  const file=fileFor(t);
  let boss=createWorldBoss({file,now:()=>now,firstPool:90000});
  const notices=[];
  boss.subscribe((type,data)=>notices.push({type,...data}));
  boss.report({...user,seq:1,points:500});
  const s=read(boss);
  const close={mode:"now",rules:{...s.rules,enabled:false},version:s.version};
  assert.equal(boss.manage("operator",close).error,"confirm_cancel");
  assert.equal(boss.view().active,true);
  set(boss,{enabled:false});
  assert.equal(read(boss).event.result,"cancelled");
  assert.equal(boss.pool,90000);
  assert.equal(boss.report({...user,seq:1,points:500,eventId:s.event.id}).reason,"closed");
  assert.equal(boss.claimRankReward({...user,eventId:s.event.id,claimId:randomUUID()}).status,"ineligible");
  assert.deepEqual(notices.map(n=>n.type),["open","cancelled"]);
  const text=(es,en,zh)=>zh;
  assert.match(worldBossNoticeText(notices.at(-1),text),/不列入戰績/);
  assert.match(worldBossTickerText(boss.view(),now,text),/已取消/);
  assert.match(worldBossPanelHtml(boss.view(),{text,escape:x=>x,now}),/已取消/);
  assert.deepEqual(boss.view().event.top,[]);
  assert.equal(boss.view().event.lastHit,null);
  assert.equal(JSON.parse(readFileSync(file)).event.players.length,0);
  boss.history?.close();
  now+=24*60*minute;
  boss=createWorldBoss({now:()=>now,file});
  assert.equal(boss.view().active,false);
  assert.equal(boss.view().next,null);
  assert.equal(boss.view().event.cancelled,true);
  if(boss.history)assert.equal(boss.history.list(20,0).total,0);
  set(boss,{enabled:true,schedule:"manual",duration:20});
  assert.equal(boss.view().active,true);
  const fresh=boss.view().event.id;
  assert.notEqual(fresh,s.event.id);
  assert.equal(boss.report({...user,seq:2,eventId:s.event.id,points:200}).reason,"closed");
  now+=20*minute;
  assert.equal(boss.view().active,false);
  assert.equal(boss.view().event.result,"escaped");
  assert.equal(boss.view().next,null);
  if(boss.history)assert.equal(boss.history.list(20,0).total,1);
  boss.history?.close();
});

test("a completed hunt and previously earned rewards survive disabling",()=>{
  const boss=createWorldBoss({now:()=>noon+2000,firstPool:400,random:()=>.25});
  const hit={...user,seq:1,points:500,eventId:boss.view().event.id};
  const won=boss.report(hit);
  assert.ok(won.lastHitReward);
  set(boss,{enabled:false});
  assert.equal(boss.view().event.result,"defeated");
  assert.equal(boss.report(hit).lastHitReward,won.lastHitReward);
  assert.equal(boss.claimRankReward({...hit,claimId:randomUUID()}).status,"granted");
});

test("next and timed changes persist, reject stale controls and respect the old result at cutoff",t=>{
  const file=fileFor(t);
  let now=noon+200;
  let boss=createWorldBoss({file,now:()=>now});
  const original=read(boss);
  const queued=set(boss,{auto:false,hp:500000},"next");
  assert.equal(queued.queue[0].effectiveAt,noon+30*minute);
  assert.equal(boss.view().event.max,90000);
  assert.equal(boss.manage("operator",{mode:"cancel",target:queued.queue[0].id,version:original.version}).error,"changed");
  set(boss,{enabled:false},"at",noon+65*minute);
  boss.history?.close();
  boss=createWorldBoss({file,now:()=>now});
  assert.equal(read(boss).queue.length,2);
  now=noon+30*minute;
  assert.equal(boss.view().event.result,"escaped");
  assert.equal(boss.view().event.max,90000);
  now=noon+60*minute;
  assert.equal(boss.view().event.max,500000);
  now+=5*minute;
  assert.equal(boss.view().event.cancelled,true);
  assert.equal(read(boss).queue.length,0);
  assert.equal(read(boss).history.length,2);
  assert.equal(boss.view().next,null);
  const next=set(boss,{enabled:true},"at",now+30*minute);
  assert.equal(boss.manage("operator",{mode:"cancel",target:next.queue[0].id,version:next.version}).queue.length,0);
  now+=60*minute;
  assert.equal(boss.view().active,false);
  boss.history?.close();
});

test("Taiwan multi-slot schedules validate weekends, midnight and overlapping windows",()=>{
  const r={...initialBossRules(["12:00","23:30"],60,200000),days:65};
  assert.ok(validBossRules(r));
  for(const invalid of [{days:0},{duration:0},{times:["24:10"]},{times:[]},{times:["12:00","12:01"]},
    {times:["23:30","00:15"]},{hp:0},{hp:1.5},{auto:1},{schedule:"repeat",interval:15},{other:1}]){
    assert.ok(!validBossRules({...r,...invalid}));
  }
  assert.equal(bossWindow(noon,r).next.startsAt,noon+24*60*minute);
  assert.equal(bossWindow(noon+36*60*minute,r).current.startsAt,noon+(36*60-30)*minute);
  assert.equal(bossWindow(noon+36*60*minute,r).next.startsAt,noon+48*60*minute);
});

test("admin HTTP endpoint consumes one-use passes without restarting or changing guild wars",async t=>{
  const boss=createWorldBoss({now:()=>noon});
  const keys=new Set(),origin="https://admin.example.test";
  const ticket=()=>{const id=randomUUID();keys.add(id);return id;};
  const {createGuildWar}=await import("../server/guild-war.mjs");
  const arena=createGuildWar({now:()=>noon});
  const app=createPartyServer({worldBoss:boss,guildWar:{arena,adminOrigin:origin,redeemAdmin:id=>keys.delete(id)?"operator":null}});
  t.after(()=>app.close());
  const url=await app.listen();
  const post=(data,source=origin)=>fetch(url+"/world-boss/control",{method:"POST",headers:{origin:source,"content-type":"application/json"},body:JSON.stringify(data)});
  const pass=ticket();
  assert.equal((await post({pass,mode:"read"},"https://elsewhere.invalid")).status,403);
  const state=await (await post({mode:"read",pass})).json();
  assert.equal((await post({mode:"read",pass})).status,403);
  const changed=await post({mode:"now",version:state.version,rules:{...state.rules,hp:750000,auto:false},pass:ticket()});
  assert.equal(changed.status,200);
  const current=await (await fetch(url+"/world-boss")).json();
  assert.equal(current.event.max,750000);
  assert.equal(current.active,true);
  assert.equal(arena.manage("operator",{mode:"read"}).history.length,0);
  assert.ok(!JSON.stringify(current).includes("operator"));
  assert.equal((await post({mode:"now",version:state.version,rules:state.rules,pass:ticket()})).status,409);
});

test("scheduled reopening waits for a whole slot and never backdates a fight",()=>{
  let now=noon+35*minute;
  const boss=createWorldBoss({now:()=>now});
  set(boss,{enabled:false});
  const opening=set(boss,{enabled:true},"at",noon+65*minute);
  assert.equal(opening.nextStart,noon+120*minute);
  now=noon+65*minute;
  assert.equal(boss.view().active,false);
  assert.equal(boss.view().next,noon+120*minute);
  now=noon+120*minute;
  assert.equal(boss.view().active,true);
  const oldId=boss.view().event.id;
  set(boss,{enabled:false});
  assert.equal(set(boss,{enabled:true}).open,false);
  assert.equal(boss.view().event.id,oldId);
  assert.equal(boss.view().event.cancelled,true);
});

test("a failed settings write keeps the live hunt and its contributions intact",t=>{
  const file=join(fileFor(t),"missing","world-boss.json");
  const boss=createWorldBoss({now:()=>noon+2*minute,file});
  boss.report({...user,seq:1,points:500});
  const before=read(boss);
  const close={mode:"now",version:before.version,rules:{...before.rules,enabled:false},confirmCancel:before.event.id};
  assert.equal(boss.manage("operator",close).error,"unavailable");
  assert.deepEqual(read(boss),before);
  assert.equal(boss.view(user.key).me.points,500);
  boss.history?.close();
});
