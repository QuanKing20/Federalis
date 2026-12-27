"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
// Exercise actual shipped settlement functions, with only unrelated quarterly
// operations and closeDeal's social propagation stubbed in this matrix.
function controlled(source){
 const a=source.slice(source.indexOf("function pledgeEventInWindow("),source.indexOf("// Only an actual docket outcome"));
 const b=source.slice(source.indexOf("function pledgesDue("),source.indexOf("// Interest groups answer"));
 return new Function("G","let R=123;function pledgesLapse(){} function voidDeals(){} function endorseSettle(){} function closeDeal(d,ok){d.st=ok?'kept':'broken'}\n"+a+"\n"+b+"\npledgesDue();return {state:G,rng:R};");
}
const run=controlled(fs.readFileSync(path.join(ROOT,"src","office.js"),"utf8"));
const areas=["edu","hlt","hou","inf","wel"];
function scenario(iss,p,expected,opts={}){
 const q=opts.due?9:8;
 const G={n:{q},dl:[{k:"pledge",st:"open",cid:1,iss,q:6,due:9}],con:[{id:1,mood:0}],bills:[],done:[]};
 const b={sp:{id:opts.npc?2:0},qn:6,req:opts.req?1:0,p:[p],hist:[{ev:"markup",q:opts.early?"Q1 2028":"Q1 2029",t:opts.refused?"Chair refused to hold a markup.":"Committee markup"}]};
 G[opts.closed?"done":"bills"].push(b);
 const result=run(JSON.parse(JSON.stringify(G))),again=run(JSON.parse(JSON.stringify(G)));
 assert.deepEqual(result,again);assert.equal(result.rng,123);
 assert.equal(result.state.dl[0].st,expected);assert.equal(result.state.con[0].mood,expected==="kept"?1.5:expected==="broken"?-2:0);
}
for(const k of areas){
 for(const due of [false,true]){
  const expected=k==="wel"?"kept":due?"broken":"open";
  test("welfare pledge and "+k+" targeted program; deadline="+due,()=>scenario("wel",{t:"program",k,area:k,budget:1000000},expected,{due}));
  test("legacy area-only "+k+" program; deadline="+due,()=>scenario("wel",{t:"program",area:k,budget:1000000},expected,{due}));
 }
 test("matching "+k+" pledge still settles",()=>scenario(k,{t:"program",k,area:k,budget:1000000},"kept"));
}
for(const t of ["mw","credit","exempt","program"])test("existing welfare relief "+t,()=>scenario("wel",{t},"kept"));
test("closed welfare bill",()=>scenario("wel",{t:"program",k:"wel",area:"wel"},"kept",{closed:true}));
for(const k of ["early","refused","npc","req"])test("existing markup guard "+k,()=>scenario("wel",{t:"program",k:"wel",area:"wel"},"broken",{due:true,[k]:true}));
// Seeded desktop career, actual bill and promise creation, native settlement and save/load.
function native(st,pt,sd,area,reload){
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Constituent Pledge QA",age:45});
 run(`(()=>{
  const c=G.con[0];c.iss="wel";c.mood=0;G.dl=[];G.bills=[];G.done=[];G.arch=[];G.rep={k:0,b:0};
  mkDeal({k:"pledge",by:"me",cid:c.id,iss:"wel",t:"act on welfare",due:G.n.q+6});
  const p={t:"program",k:__qaData,area:__qaData,budget:1000000};
  const b=mkB("Targeted Program QA",[p],G.me,h0());fileBill(b,pch(),false);
  b.hist.push({ev:"markup",q:dt(),t:"Committee markup"});
 })()`,area);
 if(reload)assert.equal(run("loadText(__qaData)",run("saveText()")),true);
 return JSON.parse(run(`JSON.stringify((()=>{const seed=R;pledgesDue();return {status:G.dl[0].st,mood:G.con[0].mood,kept:G.rep.k,broken:G.rep.b,rng:R===seed}})())`));
}
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" matching welfare vs unrelated education after reload",()=>{
 const welfare=native(st,pt,sd,"wel",false),education=native(st,pt,sd,"edu",false);
 assert.deepEqual(welfare,{status:"kept",mood:1.5,kept:1,broken:0,rng:true});
 assert.deepEqual(education,{status:"open",mood:0,kept:0,broken:0,rng:true});
 assert.deepEqual(native(st,pt,sd,"wel",true),welfare);
 assert.deepEqual(native(st,pt,sd,"edu",true),education);
});
