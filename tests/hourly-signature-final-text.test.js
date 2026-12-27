"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
// Test the shipped signature count and settlement logic; stub unrelated social effects.
function controlled(source){
 const rules=source.slice(source.indexOf("const PLLG="),source.indexOf("function slTick("));
 const step=source.slice(source.indexOf("STY.sig="),source.indexOf("\n ask(s){",source.indexOf("STY.sig="))).replace(/},\s*$/,"}");
 return new Function("G","s","const STY={};let R=123;const cl=(x,a,b)=>Math.min(b,Math.max(a,x));const members=()=>[],pch=()=>\"SH\",pub=(k,v)=>G.public.push([k,v]),moment=()=>{},sxEnd=(s,t)=>{s.open=0;s.out=t};\n"+rules+"\n"+step+"};\nconst count=sigLaws(s.d.k);STY.sig.step(s);return {count,G,s,rng:R};");
}
const run=controlled(fs.readFileSync(path.join(ROOT,"src","storylines.js"),"utf8"));
for(const [k,t] of [["hou","rentcap"],["cri","sent"],["job","mw"]]){
 const p=[{t}],other=[{t:"unrelated"}],base={sp:{id:0},st:"law"};
 for(const [label,bill,count] of [
  ["stripped",{p,fin:other},0],["added",{p:other,fin:p},1],["empty final",{p,fin:[]},0],
  ["retained",{p,fin:p},1],["legacy",{p},1],["legacy null",{p,fin:null},1],
  ["unrelated",{p:other,fin:other},0],["NPC",{p,fin:p,sp:{id:7}},0],["not enacted",{p,fin:p,st:"dead"},0],
 ])test(k+": "+label,()=>{
  const G={off:0,home:"OH",n:{q:8},me:{p:"D",nid:20},S:{OH:{h:10,u:10,jx:{O:{v:10}}}},grp:{rea:{rel:0},tpa:{rel:0},cha:{rel:0}},done:[{...base,...bill}],public:[]},s={open:1,stg:1,t0:0,d:{k,v0:10,l0:0,w:0}};
  const a=run(structuredClone(G),structuredClone(s)),b=run(JSON.parse(JSON.stringify(G)),JSON.parse(JSON.stringify(s)));
  assert.deepEqual(a,b);assert.equal(a.rng,123);assert.equal(a.count,count);
  assert.equal(a.G.me.sig.out,count?"known":"failure");assert.equal(a.G.me.nid,count?26:20);assert.deepEqual(a.G.public,[["record",count?1.4:-1.8]]);assert.equal(a.s.open,0);
 });
}
// Seeded native desktop runtime: an enacted docket fixture with separate original/final text.
// The fixture isolates the consequence of amendments rather than forcing a particular roll call.
function native(st,pt,sd,added,reload){
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Signature Issue QA",age:45});
 run(`(()=>{
  const target={t:"mw",d:1},other={t:"program",k:"edu",area:"edu",budget:1000000};
  const b=mkB("Signature Text QA",[__qaData?other:target],G.me,h0());fileBill(b,pch(),false);
  b.fin=[__qaData?target:other];b.st="law";delete b.ver;
  G.bills=G.bills.filter(x=>x.id!==b.id);G.done=[b];
 })()`,added);
 if(reload)assert.equal(run("loadText(__qaData)",run("saveText()")),true);
 return JSON.parse(run("JSON.stringify((()=>{const before=R;const count=sigLaws('job');return {count,rng:R===before}})())"));
}
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" signature issue counts enacted text across save/reload",()=>{
 for(const added of [false,true]){
  const expected={count:added?1:0,rng:true};
  assert.deepEqual(native(st,pt,sd,added,false),expected);
  assert.deepEqual(native(st,pt,sd,added,true),expected);
 }
});
