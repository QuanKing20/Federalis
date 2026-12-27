"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
function runControlled(f){
 const pick=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<i)throw Error("missing "+a);return s.slice(i,j)};
 return new Function(pick(f.contest,"function endBacking(","function endSettle(")+"\n"+pick(f.career,"function endTargets(","function hqHire(")+"\n"+`
 let G, R, msg;
 const CHALL=["USH"],CHN={USH:"House"},LEADN={USH:"Speaker"},members=()=>G.members,who=id=>G.members.concat(G.gov||[],G.me).find(x=>x&&x.id==id),contestOffice=C=>C.k,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),hn=(a,b)=>((a*17+b*13)%7)/100,cs=(C,m)=>C.cs[m.id],inC=()=>G.camp,render=()=>{},campSlot=()=>{if(!G.cap)return false;G.cap--;return true},remember=(m,k,w,t)=>G.mem.push({id:m.id,k,w,t});
 return (${scenarios.toString()})();`)();
}
function scenarios(){
 const rows=[],controls=[];
 for(const seed of [42,43])for(const role of ["governor","leader","senior"])for(const phase of ["prim","gen"])for(const mode of ["active","independent","other","eliminated"]){
  const allowed=mode==="other"||(mode==="eliminated"&&phase==="gen"), name=[seed,role,phase,mode].join(" ");
  const setup=()=>{
   const p=seed===42?"D":"R",opp=p==="D"?"R":"D",me={id:0,P:true,p,nm:"Player",ideo:-.4,int:1,hi:3},m={id:7,p,nm:"Contact",rel:40,yrs:12,ideo:-.4},rv={id:8,p,nm:"Rival",ideo:.9,int:.1},rv2={id:9,p,nm:"Rival 2",ideo:.9,int:.1},op={id:10,p:opp,nm:"Opponent",ideo:.9,int:.1};
   const C={id:seed,k:"pres",ph:phase,depth:1,player:true,hop:{D:[],R:[]},nom:{[p]:me,[opp]:op},ind:null,log:[],en:{},cs:{}};
   C.hop[p]=[me,rv,rv2];C.hop[opp]=[op];
   if(mode==="active"){if(phase==="prim")C.hop[p].push(m);else C.nom[opp]=m}
   if(mode==="independent")C.ind=m;
   if(mode==="eliminated")C.hop[p].push(m);
   for(const c of [me,m,rv,rv2,op])C.cs[c.id]={end:0,nid:c===me?90:10,gnd:c===me?90:10,el:[]};
   G={n:{q:24},me,gov:role==="governor"?m:null,ld:role==="leader"?{USH:{lead:m.id,min:null,maj:p}}:{},members:role==="governor"?[]:[m],camp:C,cap:4,mem:[]};R=seed;msg="";
   G=JSON.parse(JSON.stringify(G));
   return G.camp;
  };
  const checks=[];
  try{
   let C=setup();const before=JSON.stringify(G);
   checks.push(endorsers(C).some(x=>x.m.id===7)===allowed);
   checks.push(endTargets().some(x=>x.id===7)===allowed);
   checks.push(endYes(who(7))===allowed);
   checks.push(JSON.stringify(G)===before);
   askEnd(7);
   checks.push(allowed?C.en[7]===0&&C.cs[0].end>0&&G.mem.length===1:JSON.stringify(G)===before);
   checks.push(R===seed);
   const after=JSON.stringify(G);
   C=setup();const autoBefore=JSON.stringify(G);endMarket(C);
   checks.push(phase==="prim"&&allowed?C.en[7]===0&&C.cs[0].end>0&&G.mem.length===1:JSON.stringify(G)===autoBefore);
   checks.push(R===seed);
   if(allowed)controls.push([name,after,JSON.stringify(G)]);
   rows.push({name,checks});
  }catch(e){rows.push({name,checks:[false],error:String(e)})}
 }
 return {rows,controls};
}
const read=m=>fs.readFileSync(path.join(ROOT,"src",m+".js"),"utf8");
const results=runControlled({contest:read("contest"),career:read("career")});
for(const {name,checks,error} of results.rows)test("active candidate endorsement: "+name,()=>assert.ok(checks.every(Boolean),error||JSON.stringify(checks)));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" presidential rival is not an outside endorser after reload",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Endorsement QA",start:"office",age:45,se:"comp"});
 run("G.gov.p=G.me.p;G.gov.rel=40;G.run='pres';G.camp=buildContest('pres',NEXTY());G.camp.ph='prim';if(!G.camp.hop[G.me.p].some(x=>x.id===G.gov.id))G.camp.hop[G.me.p].push(G.gov);cs(G.camp,G.gov)");
 const save=run("saveText()");
 assert.equal(run("loadText(__qaData)",save),true);
 const before=run("saveText()"),rng=run("R");
 assert.equal(run("endorsers(G.camp).some(x=>x.m.id===G.gov.id)"),false);
 assert.equal(run("endTargets().some(x=>x.id===G.gov.id)"),false);
 assert.equal(run("endYes(G.gov)"),false);
 assert.equal(run("R"),rng);
 assert.equal(run("saveText()"),before);
 run("G.camp.ph='gen';G.camp.nom[G.me.p]=G.me;G.camp.nom[G.me.p==='D'?'R':'D']=G.camp.hop[G.me.p==='D'?'R':'D'][0];G.camp.ind=null");
 assert.equal(run("endTargets().some(x=>x.id===G.gov.id)"),true);
});
