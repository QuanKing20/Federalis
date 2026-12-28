"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./desktop-runtime.js");
// Focused checks execute the shipped sector state machine with controlled treasury and jobs.
function scenarios(source){
 const a=source.indexOf("const INDS="),b=source.indexOf("// A governor is shown a plant search",a);
 if(a<0||b<0)throw Error("sector runtime absent");
 const run=new Function("input", "const STY={};let G,R=input.seed;const sxStage=(s,n)=>{s.stg=n;s.t0=G.n.q},sxEnd=(s,t)=>{s.open=0;s.out=t},sn=String,rev=()=>1000,sxRes=()=>G.reserve,sxM=String,sxLock=(ok,why)=>ok?'':why,sxPay=(st,M)=>G.reserve-=M,sxJobs=(st,i,n)=>G.jobs+=n,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),pub=(...v)=>G.press.push(v);\n"+source.slice(a,b)+
 "\nconst {state,k,mode,age,budget,choice}=input;G={off:1,home:state,n:{q:0},S:{[state]:{pop:10}},reserve:1000,jobs:0,press:[],grp:{cha:{rel:0}}};const s={sc:state,t0:0,stg:0,open:1,d:{k,i:1,jobs:10000,aid:0}},T=STY.sec;if(mode==='declined'||mode==='legacy')T.act(s,'none');else if(mode==='expired')T.auto(s);else if(mode==='tax'||mode==='train')T.act(s,mode);if(mode==='legacy'){G.n.q=4;sxStage(s,1)}G.reserve=budget;const before=G.reserve,jobs=G.jobs;for(let q=G.n.q+1;q<=age&&s.open;q++){G.n.q=q;T.step(s)}const ask=s.open?T.ask(s):null,ext=ask?.opts.find(o=>o.id==='ext');let result=null;if(choice==='ext'&&ext&&!ext.lock)result=T.act(s,'ext');if(choice==='stale'&&s.open&&s.stg===1)result=T.act(s,'ext');return {stage:s.stg,open:s.open,offer:!!ext,locked:!!ext?.lock,result,charged:before-G.reserve,gained:G.jobs-jobs,out:s.out||'',rng:R};");
 const rows=[];
 for(const [state,k,seed] of [["OH","mfg",42],["TX","agr",43]])for(const mode of ["declined","expired","legacy","tax","train","undecided"])for(const age of [3,4,5,9,10])for(const budget of [50,60,99,100,1000]){
  if(mode==="legacy"&&age<4)continue;
  const input={state,k,seed,mode,age,budget,choice:"ext"},actual=run(input),funded=mode==="tax"||mode==="train",offer=funded&&age>=4&&age<10,price=mode==="train"?60:100,can=offer&&budget>=price,expectedOpen=mode==="undecided"?age<7:age<10&&!can;
  const pass=actual.offer===offer&&actual.locked===(offer&&!can)&&actual.charged===(can?price:0)&&actual.gained===(can?(mode==="tax"?1500:3000):0)&&actual.open===Number(expectedOpen)&&actual.rng===seed&&JSON.stringify(actual)===JSON.stringify(run(JSON.parse(JSON.stringify(input))))&&((mode==="declined"||mode==="expired"||mode==="legacy")&&age>=10?actual.out.includes("recovered on its own"):true);
  rows.push({name:[state,mode,age,budget].join(" "),pass,actual,control:funded||mode==="undecided"});
 }
 for(const [state,k,seed] of [["OH","mfg",42],["TX","agr",43]])for(const mode of ["declined","expired","legacy"])for(const age of [4,9]){
  const input={state,k,seed,mode,age,budget:1000,choice:"stale"},actual=run(input);
  rows.push({name:[state,mode,"stale action",age].join(" "),pass:actual.result===false&&actual.open===1&&actual.charged===0&&actual.gained===0&&actual.rng===seed,actual,control:false});
 }
 return rows;
}
for(const row of scenarios(fs.readFileSync(path.join(ROOT,"src","storylines.js"),"utf8")))test("sector aid "+row.name,()=>assert.ok(row.pass,JSON.stringify(row.actual)));

for(const [st,pt,sd,k] of [["OH","D",42,"mfg"],["TX","R",43,"agr"]])test("native "+st+" sector relief across save/load",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0;setExec('gov',{nm:G.me.nm,p:G.me.p,ideo:0,int:50,id:0,P:1},'defeated');G.off=1",{st,pt,sd,nm:"Sector aid QA",start:"office",age:45,se:"comp"});
 const base=run("saveText()");
 for(const mode of ["declined","expired","legacy","tax","train"]){
  assert.equal(run("loadText(__qaData)",base),true);
  const id=run("(()=>{const {mode,k}=__qaData;G.n.q=Math.max(8,G.n.q);G.S[G.home].res=1000;const i=IND.findIndex(x=>x[0]===k),s=sxMake('sec',G.home,{}, {k,i,jobs:10000,lq:1.5,aid:0},'Industry slowdown');s.t=STY.sec.title(s);sxAsk(s,0);if(mode==='expired'){const it=G.inbox.find(x=>x.k==='sx'&&x.sid===s.id&&x.st==='open');G.n.q=s.due;it.st='expired';sxExpire(it)}else sxDo(s.id,mode==='tax'||mode==='train'?mode:'none',s.stg,s.due,s.askId);if(mode==='legacy'){G.n.q=s.t0+4;sxStage(s,1)}return s.id})()",{mode,k});
  const snapshot=run("saveText()");
  const settle=()=>JSON.parse(run("(()=>{const s=G.sx.st.find(x=>x.id===__qaData);if(s.stg===0){G.n.q=s.t0+4;STY.sec.step(s)}const state=G.S[s.sc],before={res:sxRes(s.sc),f:state.ec.ind[s.d.i].f,R,sr:G.sx.r},cost=s.d.aid===2?Math.round(secM(s.d)*.6):secM(s.d);sxAsk(s,0);const a=sxAskOf(s),offer=!!a?.opts.some(o=>o.id==='ext'&&!o.lock),result=sxDo(s.id,'ext',s.stg,s.due,s.askId),after={res:sxRes(s.sc),f:state.ec.ind[s.d.i].f,R,sr:G.sx.r};if(s.open){G.n.q=s.t0+6;STY.sec.step(s)}return JSON.stringify({aid:s.d.aid,stage:s.stg,offer,result,before,after,cost,open:s.open,out:G.sx.hist.find(x=>x.id===s.id)?.out,receipt:G.inbox.some(x=>x.sid===s.id&&x.k==='sx'&&x.st==='open')})})()",id));
  const a=settle();
  assert.equal(run("loadText(__qaData)",snapshot),true);assert.deepEqual(settle(),a,mode);
  assert.equal(a.open,0,mode);assert.equal(a.receipt,false,mode);assert.equal(a.before.R,a.after.R,mode);
  if(mode==="tax"||mode==="train"){assert.ok(a.offer,mode);assert.equal(a.result,"Extended.",mode);assert.ok(Math.abs(a.before.res-a.after.res-a.cost)<1e-6,mode)}
  else{assert.equal(a.aid,-1,mode);assert.equal(a.offer,false,mode);assert.equal(a.result,"",mode);assert.equal(a.before.res,a.after.res,mode);assert.equal(a.before.f,a.after.f,mode);assert.match(a.out,/recovered on its own/,mode)}
 }
});
