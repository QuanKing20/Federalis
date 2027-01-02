"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const ROOT=path.join(__dirname,"..","desktop-preview");
const load=require("../tools/qa/play/preview-load").previewLoader(ROOT);
// Controlled actual-source tests; host boundaries only are shimmed.
const deps="const STY={},DK=[{}, {k:\"town\",pri:[\"edu\"]}],OOG={edu:\"lab\"},CATS={edu:\"education\"};const oo=()=>G.me.oo,ooC=(k,v)=>G.me.oo[k]=(G.me.oo[k]||0)+v,sxSlot=()=>{if(G.cap<1){msg=\"Your schedule is full this quarter.\";return false}G.cap--;return true},sxLock=(c,t)=>c?null:t,who=()=>null,GNAME=x=>x,remember=()=>{},sxEnd=(s,t)=>{s.open=0;s.out=t},digest=()=>{},fame=()=>5,ageOf=m=>m.age;";
function scenarios(){
 const rows=[];
 function action(home,p,seed,stage,id,pr,mode,slots,reload){
  const l={m:{id:11,nm:"A Leader",age:mode==="retired"?75:40},pr,sk:.9,fat:mode==="exhausted"?7:2.5,loy:.8,rest:mode==="resting"?1:0};
  if(mode==="dead")l.m.out={how:"died"};if(mode==="legacy")delete l.rest;
  G={off:-1,n:{q:8},cap:slots,home,cash:7,grp:{lab:{rel:0}},me:{p,oo:{org:14},crew:{ld:mode==="missing"?[]:[l],hist:[],ev:{},cm:0}}};
  R=seed;let s={stg:stage,d:{pk:"edu",gap:5,q:0,done:0,tt:"Project",sh:"the program"},open:1};
  if(reload){const x=JSON.parse(JSON.stringify({G,R,s}));G=x.G;R=x.R;s=x.s}
  const snapshot=()=>JSON.stringify({G,R,s}),before=snapshot(),label=STY.prj.ask(s).opts.find(o=>o.id===id).l,readOnly=before===snapshot();
  const result=STY.prj.act(s,id);
  return {label,result,readOnly,unchanged:before===snapshot(),cap:G.cap,q:s.d.q,done:s.d.done,oo:G.me.oo,R};
 }
 for(const [home,p,seed] of [["OH","D",42],["TX","R",43]])for(const [stage,id,pr] of [[1,"fund","fund"],[2,"rally","door"]])for(const mode of ["dead","retired","living","legacy","resting","exhausted","missing"])for(const slots of [0,1]){
  let error;
  try{
   const args=[home,p,seed,stage,id,pr,mode,slots],x=action(...args,false),replay=action(...args,true),live=mode==="living"||mode==="legacy";
   if(!x.readOnly||JSON.stringify(x)!==JSON.stringify(replay))throw Error("preview or save replay mutated");
   if(live){if(!/^Have /.test(x.label)||x.result===false||x.cap!==slots||x.done!==1)throw Error("active delegation changed")}
   else if(slots===0){if(!/\(1 slot\)/.test(x.label)||x.result!==false||!x.unchanged)throw Error("unavailable delegation bypassed schedule")}
   else{const manual=action(home,p,seed,stage,id,pr,"missing",slots,false);if(JSON.stringify(x)!==JSON.stringify(manual)||x.cap!==0||x.done!==1)throw Error("manual fallback differs")}
  }catch(e){error=String(e)}
  rows.push({home,id,mode,slots,pass:!error,error});
 }
 return rows;
}
const source=["util","crew","projects"].map(n=>fs.readFileSync(path.join(ROOT,"src",n+".js"),"utf8"));
const rows=new Function(source[0]+"\n"+deps+"\n"+source.slice(1).join("\n")+"\nreturn ("+scenarios.toString()+")()")();
for(const x of rows)test(x.home+" project "+x.id+" "+x.mode+" slots="+x.slots,()=>assert.ok(x.pass,x.error));
// Seed actual desktop careers, then control the roster to exercise the stale-save window.
function native(st,pt,sd,stage,id,pr,mode,slots,reload){
 const run=load().run;
 run("render=()=>{};newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Project Crew QA",start:"citizen",age:45});
 const sid=run(`(()=>{
  G.camp=null;G.me.crew=null;oo().org=14;G.me.nid=25;G.cap=__qaData.slots;
  const c=crewS(),l=sxRng(()=>crewMk("vet",__qaData.pr));
  bornAt(l.m,__qaData.mode==="retired"?75:40);
  Object.assign(l,{sk:.9,fat:2.5,rest:0});
  if(__qaData.mode==="dead")l.m.out={how:"died"};
  c.ld=__qaData.mode==="missing"?[]:[l];
  const s=sxRng(()=>STY.prj.mk("edu"));s.stg=__qaData.stage;s.d.gap=5;
  sxAsk(s,0);G.sx.r=__qaData.sd;
  return s.id;
 })()`,{mode,stage,pr,slots,sd});
 if(reload)assert.equal(run("loadText(__qaData)",run("saveText()")),true);
 return JSON.parse(run(`JSON.stringify((()=>{
  const s=G.sx.st.find(x=>x.id===__qaData.sid),snap=()=>JSON.stringify({G,R}),before=snap(),r=R;
  const o=sxAskOf(s).opts.find(x=>x.id===__qaData.id),readOnly=before===snap();
  const result=sxDo(s.id,__qaData.id);
  return {label:o.l,locked:!!o.lock,readOnly,result,unchanged:before===snap(),cap:G.cap,q:s.d.q,done:s.d.done,nid:G.me.nid,mainRng:R===r,storyRng:G.sx.r};
 })())`,{sid,id}));
}
function nativeTests(){
 for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])for(const [stage,id,pr] of [[1,"fund","fund"],[2,"rally","door"]])test(st+" native project "+id+" unavailable crew and save reload",()=>{
  const f=(mode,slots,reload=false)=>native(st,pt,sd,stage,id,pr,mode,slots,reload);
  const missing0=f("missing",0),missing1=f("missing",1),active=f("living",0);
  assert.match(missing0.label,/\(1 slot\)/);assert.equal(missing0.locked,true);assert.equal(missing0.result,"");assert.equal(missing0.unchanged,true);
  assert.match(missing1.label,/\(1 slot\)/);assert.equal(missing1.locked,false);assert.ok(missing1.result);assert.equal(missing1.cap,0);assert.equal(missing1.done,1);
  assert.match(active.label,/^Have /);assert.equal(active.locked,false);assert.ok(active.result);assert.equal(active.cap,0);assert.equal(active.done,1);
  for(const mode of ["dead","retired"]){
   const blocked=f(mode,0),manual=f(mode,1);
   assert.deepEqual(blocked,missing0);
   assert.deepEqual(manual,missing1);
   assert.deepEqual(f(mode,1,true),manual);
  }
  for(const x of [missing0,missing1,active]){assert.equal(x.readOnly,true);assert.equal(x.mainRng,true)}
 });
}
nativeTests();

// Natural first-quarter control, without a fabricated stale crew or forced project stage.
for(const cfg of [{st:"OH",pt:"D",sd:42,nm:"Project Career QA",start:"citizen",age:45},{st:"TX",pt:"R",sd:43,nm:"Project Career QA",start:"organizer",age:45}])test(cfg.st+" "+cfg.start+" first-quarter career save replay",()=>{
 const g=load();g.run("render=()=>{};newGame(__qaData);G.intro=0;G.mm=[]",cfg);
 const saved=g.run("saveText()"),advance=()=>JSON.parse(g.run("JSON.stringify((()=>{G.mm=[];tick(1);return {q:G.n.q,off:G.off,cap:G.cap,crew:G.me.crew||null,rng:R,storyRng:G.sx&&G.sx.r}})())"));
 const first=advance();assert.equal(first.q,1);assert.equal(g.run("loadText(__qaData)",saved),true);assert.deepEqual(advance(),first);
});
