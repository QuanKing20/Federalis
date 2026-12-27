"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
// Exercise the complete shipped story module, with controlled roster, memory and public-record hooks.
const source=fs.readFileSync(path.join(__dirname,"../desktop-preview/src/story.js"),"utf8");
function engine(source){
 return new Function("G","action","seed", "let R=seed,msg='';const who=id=>G.pool[id],dt=()=>\"Q1 2032\",sn=st=>st;function render(){} function remember(m,k,w,t,b){if(m)m.mem.push({k,w,t,b})} function pub(k,w,t){G.pub.push({k,w,t})}\n"+source+"\nconst s=G.sx.st[0],before=sxOtherGov(s)?.id??null;sxOther(s.id,action);return {G,R,before,msg};");
}
const run=engine(source);
function fixture(home,other,seed,mode){
 const former={id:1,nm:"Former Governor",mem:[],out:{how:"defeated"}},current={id:2,nm:"Current Governor",mem:[],now:"Governor of "+other},third={id:3,nm:"Other State Governor",mem:[],now:"Governor of CA"};
 const G={home,off:0,cap:2,n:{q:20},pub:[],pool:{1:former,2:current,3:third},sx:{r:seed+100,gv:{[other]:2,CA:3},st:[{id:1,k:"hou",open:1,sc:other,cast:{g:{k:"p",id:1}},log:[],act:[]}]}};
 const s=G.sx.st[0];let expected=2;
 switch(mode){
  case "same":s.cast.g.id=2;break;
  case "deceased":former.out.how="died";break;
  case "rival-state":s.k="site";s.cast.g.id=3;break;
  case "missing-cast":s.cast={};break;
  case "vacant":delete G.sx.gv[other];expected=null;break;
  case "dead-incumbent":current.out={how:"died"};expected=null;break;
  case "resigned-incumbent":current.gz=1;expected=null;break;
  case "higher-office":current.now="U.S. Senator";expected=null;break;
  case "legacy-roster":delete current.now;break;
 }
 return {G,expected};
}
for(const [home,other,seed] of [["OH","TX",42],["TX","OH",43]]) {
 for(const mode of ["same","former","deceased","rival-state","missing-cast","vacant","dead-incumbent","resigned-incumbent","higher-office","legacy-roster"])for(const action of ["call","say"])test(home+" "+mode+" "+action,()=>{
  const {G,expected}=fixture(home,other,seed,mode),snap=JSON.stringify(G),cast=JSON.stringify(G.sx.st[0].cast);
  const a=run(G,action,seed),b=run(JSON.parse(snap),action,seed);
  assert.deepEqual(a,b);assert.equal(a.before,expected);assert.equal(a.R,seed);assert.equal(a.G.sx.r,seed+100);
  const s=a.G.sx.st[0],applied=action==="say"||expected!==null;
  assert.equal(JSON.stringify(s.cast),cast);assert.equal(a.G.pool[1].mem.length,0);assert.equal(a.G.pool[3].mem.length,0);
  assert.equal(a.G.pool[2].mem.length,expected===2?1:0);
  if(expected===2)assert.equal(a.G.pool[2].mem[0].w,action==="call"?3:1);
  assert.equal(a.G.cap,action==="call"&&expected!==null?1:2);assert.equal(a.G.pub.length,action==="say"?1:0);
  assert.equal(s.act.length,applied?1:0);assert.equal(s.log.length,applied?1:0);assert.equal(!!s.oth,applied);
  if(action==="call"&&expected===2)assert.match(s.log[0].t,/Current Governor/);
  if(action==="call"&&expected===null)assert.match(a.msg,/No governor/);
 });
 for(const mode of ["full","closed","already","citizen","home"])test(home+" guard "+mode,()=>{
  const {G}=fixture(home,other,seed,"same"),s=G.sx.st[0];
  if(mode==="full")G.cap=0;if(mode==="closed")s.open=0;if(mode==="already")s.oth=1;if(mode==="citizen")G.off=-1;if(mode==="home")s.sc=home;
  const snap=JSON.stringify(G);const a=run(G,"call",seed);assert.equal(JSON.stringify(a.G),snap);assert.equal(a.R,seed);
 });
}
// Real seeded desktop careers with a controlled governor succession and an open historical story.
// The full runtime is loaded via the existing desktop test helper, including actual relationship memory.
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
for(const [home,other,pt,sd] of [["OH","TX","D",42],["TX","OH","R",43]])test("native "+home+" governor succession survives save/load",()=>{
 const r=runtime(ROOT);
 r("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0;G.off=0;syncSeat();sxInit()",{st:home,pt,sd,nm:"Crisis QA",age:45});
 const ids=JSON.parse(r("JSON.stringify((()=>{const st="+JSON.stringify(other)+",old=sxGov(st);const s=sxMake('hou',st,{g:{k:'p',id:old.id}},{},'QA crisis');s.t='QA crisis';const next=sxRng(()=>sxPerson(G.S[st].lean,old.p));Object.assign(next,{now:'Governor of '+st,st,hi:2,gv:1,ap:55,yrs:0,gq:G.n.q+16,cmp:.5,tr:0});generationMember(next,'GOV');G.pool[next.id]=next;G.sx.gv[st]=next.id;old.out={q:G.n.q,how:'died'};delete old.now;G.cap=3;return {sid:s.id,old:old.id,next:next.id}})())"));
 const snap=r("saveText()");
 const act=()=>JSON.parse(r("JSON.stringify((()=>{const s=G.sx.st.find(x=>x.id==="+ids.sid+"),old=who("+ids.old+"),next=who("+ids.next+");const prev=[(old.mem||[]).length,(next.mem||[]).length,R,G.sx.r];sxOther(s.id,'call');return {old:(old.mem||[]).length-prev[0],next:(next.mem||[]).length-prev[1],weight:next.mem?.at(-1)?.w,cap:G.cap,cast:s.cast.g.id,action:s.act.length,rng:R===prev[2]&&G.sx.r===prev[3]}})())"));
 const a=act();assert.deepEqual(a,{old:0,next:1,weight:3,cap:2,cast:ids.old,action:1,rng:true});
 assert.equal(r("loadText(__qaData)",snap),true);assert.deepEqual(act(),a);
});
