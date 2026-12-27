"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
function controlled(source){
 const start=source.indexOf("function cosJoin("),end=source.indexOf("// a bill's life ends",start);
 if(start<0||end<0)throw Error("missing actual settlement");
 return new Function(source.slice(start,end)+`\nlet G,b,sp,msg,R;const COSMAX=8,bOf=id=>id===b.id?b:null,who=id=>id===sp.id?sp:null,pch=()=>G.ch,wrS=()=>G.me.al||(G.me.al={xp:0}),remember=(m,k,w,t)=>G.mem.push({id:m.id,k,w,t}),log=(...a)=>G.logs.push(a.slice(1)),pub=(...a)=>G.press.push(a),render=()=>{};return (${scenarios.toString()})();`)();
}
function scenarios(){
 const rows=[],controls=[];
 for(const p of ["D","R"])for(const stage of ["committee","calendar"])for(const status of ["alive","retired","died"])for(const mode of ["same","cross","full","signed","no-slot"]){
  const name=[p,stage,status,mode].join(" ");
  const sponsorParty=mode==="cross"?(p==="D"?"R":"D"):p;
  G={cap:mode==="no-slot"?0:2,ch:"USH",me:{p,nm:"Player"},ld:{USH:{maj:p}},mem:[],logs:[],press:[]};
  b={id:1,sp:{id:9,p:sponsorParty},st:stage,ch:"USH",t:"Road bill",cos:mode==="signed"?[0]:mode==="full"?[1,2,3,4,5,6,7,8]:[]};
  sp={id:9,p:sponsorParty,nm:"Colleague",...(status==="alive"?{}:{out:{how:status}})};
  R=p==="D"?42:43;msg="";
  ({G,b,sp,R}=JSON.parse(JSON.stringify({G,b,sp,R})));
  const before=JSON.stringify({G,b,sp,R}),rng=R,ok=status!=="died"&&["same","cross"].includes(mode);
  cosJoin(b.id);const after=JSON.stringify({G,b,sp,R});
  const pass=ok?G.cap===1&&b.cos.length===1&&b.cos[0]===0&&G.mem.length===1&&G.logs.length===1&&G.press.length===(mode==="cross"?1:0)&&G.me.al.xp===(mode==="cross"?.8:0)&&R===rng:after===before;
  if(status!=="died")controls.push([name,after,msg]);
  rows.push({name,pass,before,after});
 }
 return {rows,controls};
}
const result=controlled(fs.readFileSync(path.join(ROOT,"src","alliance.js"),"utf8"));
for(const row of result.rows)test("co-sponsor lifecycle: "+row.name,()=>assert.ok(row.pass,JSON.stringify(row)));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" deceased sponsor cannot receive new co-sponsorship after reload",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Cosponsor QA",start:"office",age:45,se:"comp"});
 run("var qaCh=pch(),qaBill;for(const m of members(qaCh)){if(m.P)continue;const b=npcBill(qaCh,m);if(b){qaBill=fileBill(b,qaCh);break}}if(!qaBill)throw Error('No seeded NPC bill');qaBill.cos=[];G.cap=2;who(qaBill.sp.id).out={how:'died'}");
 const bid=run("qaBill.id"),save=run("saveText()");
 assert.equal(run("loadText(__qaData)",save),true);
 assert.equal(run("who(bOf(__qaData).sp.id).out.how",bid),"died");
 const btn=run("coSignBtn(bOf(__qaData))",bid);assert.match(btn,/Sponsor deceased/);assert.doesNotMatch(btn,/onclick=|<button/i);
 const before=run("saveText()"),rng=run("R");
 run("cosJoin(__qaData)",bid);
 assert.equal(run("saveText()"),before);
 assert.equal(run("R"),rng);
 assert.equal(run("bOf(__qaData).cos.length",bid),0);
 assert.equal(run("G.cap"),2);
 run("bOf(__qaData).cos=[0]",bid);assert.match(run("coSignBtn(bOf(__qaData))",bid),/You are a co-sponsor/);
 run("bOf(__qaData).cos=[];delete who(bOf(__qaData).sp.id).out",bid);assert.match(run("coSignBtn(bOf(__qaData))",bid),/onclick="cosJoin/);
});
