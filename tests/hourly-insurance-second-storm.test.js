"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
function scenarios(src){
 const a=src.indexOf("STY.ins={"),b=src.indexOf('// ---- "The file you closed"',a);
 if(a<0||b<0)throw Error("insurance runtime absent");
 const run=new Function('const STY={};let G;const sxEnd=(s,t)=>s.end=t,hn=()=>0.5,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),lastr=()=>"State plan",insBase=()=>100,sxPay=(st,m)=>G.reserve-=m,sxM=String,pub=(...a)=>G.press.push(a),news=(...a)=>G.news.push(a);'+src.slice(a,b)+`;return (input)=>{G=input.G;STY.ins.step(input.s);return input}`)();
 const rows=[];
 for(const state of ["FL","CA"])for(const initial of [0,1])for(const next of ["none","same","other","flood","later","prior"])for(const q of [7,8]){
  const s={sc:state,id:1,t0:0,stg:1,d:{dq:0,kind:"Hurricane",pol:.5,rate:"freeze"}},dis=initial?[{st:state,q:0,kind:"Hurricane"}]:[];
  if(next!=="none")dis.push({st:next==="other"?"TX":state,q:next==="same"?0:next==="prior"?-1:5,kind:next==="flood"?"Flood":"Wildfire"});
  const input={s,G:{off:1,home:state,n:{q},ex:{dis},S:{[state]:{}},grp:{ten:{rel:0},cha:{rel:0}},reserve:1000,press:[],news:[]}};
  const x=run(JSON.parse(JSON.stringify(input))),expect=next==="later"?"short":q===8?"quiet":"pending";
  const pass=expect==="short"?x.G.reserve===750&&!!x.s.end:expect==="quiet"?x.G.reserve===1000&&x.s.end?.startsWith("Two quiet"):x.G.reserve===1000&&!x.s.end;
  rows.push({name:[state,initial,next,q].join(" "),pass:!!pass,actual:JSON.stringify(x)});
 }
 return rows;
}
for(const row of scenarios(fs.readFileSync(path.join(ROOT,"src","storylines.js"),"utf8")))test("insurance storm: "+row.name,()=>assert.ok(row.pass,row.actual));
for(const [st,pt,sd,kind] of [["FL","D",42,"Hurricane"],["CA","R",43,"Wildfire"]])for(const later of [false,true])test("native "+st+" insurance after save/load, subsequent storm="+later,()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Insurance QA",start:"office",age:45,se:"comp"});
 const id=run(`(()=>{G.off=1;const q=G.n.q,kind=__qaData.kind;G.ex.dis=[{id:71,st:G.home,q,kind}];insOpen(G.ex.dis[0],false);const s=G.sx.st.find(x=>x.k==="ins"&&x.open);s.stg=1;s.d.rate="freeze";s.d.pol=.5;if(__qaData.later)G.ex.dis.push({id:72,st:G.home,q:q+5,kind});G.n.q=q+8;return s.id})()`,{kind,later});
 const before=run("saveText()");
 const settle=()=>run(`(()=>{const s=G.sx.st.find(x=>x.id===__qaData),reserve=sxRes(s.sc),rng=R;STY.ins.step(s);return JSON.stringify({reserve,after:sxRes(s.sc),out:G.sx.hist.find(x=>x.id===s.id)?.out,rngBefore:rng,rngAfter:R})})()`,id);
 const a=JSON.parse(settle());assert.equal(run("loadText(__qaData)",before),true);const b=JSON.parse(settle());assert.deepEqual(a,b);
 if(later){assert.ok(a.after<a.reserve);assert.match(a.out,/overwhelmed/)}else{assert.equal(a.after,a.reserve);assert.match(a.out,/Two quiet seasons/)}
});
