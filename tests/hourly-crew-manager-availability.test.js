"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
// Run the shipped quarterly program implementation with controlled host boundaries.
function controlled(source){
 return new Function("let G,R;const STY={},oo=()=>G.me.oo,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ageOf=m=>m.age,digest=()=>{},ooC=(k,x)=>G.me[k]=(G.me[k]||0)+x,mny=x=>String(x);const OOG={};\n"+source+"\nreturn ("+scenarios.toString()+")()")();
}
function scenarios(){
 const results=[];
 const near=(a,b)=>Math.abs(a-b)<1e-9;
 function fixture(home,p,seed,mode,reverse){
  R=seed;
  const manager={m:{id:1,nm:"Manager",age:mode==="retired"?75:40},pr:"fund",sk:.8,loy:.9,fat:0,rest:mode==="rest"?1:0,push:0},
   press={m:{id:2,nm:"Press",age:35},pr:"press",sk:.8,loy:.9,fat:0,rest:0,push:0};
  if(mode==="legacy")delete manager.rest;
  G={home,n:{q:20},cash:0,plat:[],me:{p,nid:25,fav:0,oo:{org:10},crew:{ld:reverse?[press,manager]:[manager,press],cm:mode==="none"?0:mode==="missing"?99:1,hist:[]}}};
 }
 for(const [home,p,seed] of [["OH","D",42],["TX","R",43]])for(const reverse of [false,true])for(const mode of ["active","legacy","rest","retired","none","missing"]){
  try{
   fixture(home,p,seed,mode,reverse);
   const input=JSON.stringify(G),initialR=R;
   const expected=25+1.6*.8*(1.15-10/40)*(["active","legacy"].includes(mode)?1.15:1);
   crewQuarter();
   if(!near(G.me.nid,expected)||R!==initialR)throw Error("first quarter: "+G.me.nid+" expected "+expected);
   if(mode==="retired"&&(G.me.crew.cm!==0||G.me.crew.ld.length!==1))throw Error("retirement");
   if(mode==="rest"){
    const m=G.me.crew.ld.find(l=>l.m.id===1);
    if(m.rest!==0||G.me.crew.cm!==1||G.cash!==0)throw Error("rest changed");
    const press=G.me.crew.ld.find(l=>l.m.id===2),next=G.me.nid+1.6*press.sk*Math.max(0,1-.16*press.fat)*(1.15-10/40)*1.15;
    G.n.q++;crewQuarter();if(!near(G.me.nid,next)||R!==initialR)throw Error("return to duty");
   }
   const output=JSON.stringify(G);G=JSON.parse(input);R=initialR;crewQuarter();if(mode==="rest"){G.n.q++;crewQuarter()}
   if(JSON.stringify(G)!==output||R!==initialR)throw Error("JSON replay differs");
   results.push([home,reverse,mode,true]);
  }catch(e){results.push([home,reverse,mode,false,String(e)])}
 }
 return results;
}
const source=fs.readFileSync(path.join(ROOT,"src","crew.js"),"utf8");
for(const [home,reverse,mode,ok,error] of controlled(source))test(home+" manager "+mode+" reverse="+reverse,()=>assert.ok(ok,error));
// Real seeded desktop careers with a controlled crew roster, rather than
// forcing a natural election outcome. Run the actual native save/load path.
function native(st,pt,sd,mode,reverse,reload){
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Crew Manager QA",start:"citizen",age:45});
 run(`(()=>{
  G.camp=null;G.me.nid=25;G.me.fav=0;oo().org=10;G.me.crew=null;
  const c=crewS(),m=crewMk("vet","fund"),p=crewMk("ris","press");
  bornAt(m.m,__qaData.mode==="retired"?75:40);bornAt(p.m,35);
  Object.assign(m,{sk:.8,fat:0,push:0,rest:__qaData.mode==="rest"?1:0});
  Object.assign(p,{sk:.8,fat:0,push:0,rest:0});
  c.ld=__qaData.reverse?[p,m]:[m,p];c.cm=__qaData.mode==="none"?0:m.m.id;
 })()`,{mode,reverse});
 if(reload)assert.equal(run("loadText(__qaData)",run("saveText()")),true);
 const result=JSON.parse(run(`JSON.stringify((()=>{const before=R;crewQuarter();return {nid:G.me.nid,fav:G.me.fav,rng:R===before,manager:!!G.me.crew.cm,count:G.me.crew.ld.length}})())`));
 assert.equal(result.rng,true);
 return result;
}
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" manager rest and retirement after reload",()=>{
 const none=native(st,pt,sd,"none",false,false),active=native(st,pt,sd,"active",false,false),rest=native(st,pt,sd,"rest",true,false),retired=native(st,pt,sd,"retired",true,false);
 assert.ok(active.nid>none.nid);
 assert.equal(rest.nid,none.nid);assert.equal(rest.fav,none.fav);assert.equal(rest.manager,true);
 assert.equal(retired.nid,none.nid);assert.equal(retired.manager,false);assert.equal(retired.count,1);
 assert.deepEqual(native(st,pt,sd,"rest",true,true),rest);
 assert.deepEqual(native(st,pt,sd,"retired",true,true),retired);
});
