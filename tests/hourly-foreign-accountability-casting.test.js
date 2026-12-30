"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const ROOT=path.join(__dirname,"..","desktop-preview");
const source=fs.readFileSync(path.join(ROOT,"src","foreign.js"),"utf8");
// Existing #998 controls, adapted to casting approval weights. Only unrelated host hooks are shimmed.
function engine(source){
 return new Function("G","s","op",`const STY={},SXC={};let R=42;
 const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),hn=()=>.5,fxOneOff=c=>{if(G.F&&c>0)G.F.bp=(G.F.bp||0)+4*c}, // fiscal.js stores annualized provision cost
 news=(...a)=>G.news.push(a),alog=()=>{},sxLog=()=>{},sxStage=(s,n)=>{s.stg=n;s.t0=G.n.q},
 pub=(k,w,t)=>G.pub.push({k,w,t}),members=ch=>G.members[ch],posOf=m=>[m.b,m.b],
 POLX={defense:0,foreign:1},quorum=r=>r.y+r.n+r.p>=Math.floor(r.M.length/2)+1,
 carried=(ch,r)=>quorum(r)&&r.y>r.n,vpTie=(ch,r)=>ch==="USS"&&quorum(r)&&r.y===r.n&&r.y>0,vpName=()=>"VP";
 `+source+`
 if(op==="step")wpStep(s);else if(op==="authorize")wpAuthorize(s);else frFx(s,"none");
 return {G,s,R};`);
}
const run=engine(source);
function fixture(off,wp=1,support=false){
 const G={off,n:{q:12},F:{dfx:1,bp:0},fr:{rd:60,al:60,tn:50,sd:42},prs:{p:"D"},ld:{USH:{maj:"R"},USS:{maj:"R"}},pub:[],news:[],members:{USH:[{id:1,p:support?"D":"R",b:support?2:-2}],USS:[{id:2,p:support?"D":"R",b:support?2:-2}]}};
 const s={d:{res:"deploy",dq:10,wp,wpd:1,seek:1,c:10,sev:1},stg:1,t0:10};
 return [G,s];
}
function replay(off,wp,support,op){
 const [G,s]=fixture(off,wp,support);
 const a=run(structuredClone(G),structuredClone(s),op),b=run(JSON.parse(JSON.stringify(G)),JSON.parse(JSON.stringify(s)),op);
 assert.deepEqual(a,b);assert.equal(a.R,42);
 return a;
}
for(const off of [-1,0,1,2,3,4,5]){
 for(const wp of [1,2,3,4])test("oversight office "+off+" deployment "+wp,()=>{
  const a=replay(off,wp,false,"step"),penalty=wp===1?-.5:wp===3?-.9:0;
  assert.equal(a.G.F.bp,wp===4?0:12);
  assert.equal(a.G.fr.rd,wp===4?60:58.8);
  assert.ok(Math.abs(a.G.F.dfx-(wp===1?.988:wp===3?.9784:1))<1e-10);
  assert.equal(a.G.news.length,penalty?1:0);
  assert.equal(a.G.pub.length,off===2&&penalty?1:0);
  if(off===2&&penalty)assert.ok(Math.abs(a.G.pub[0].w-penalty)<1e-10);
 });
 for(const support of [true,false])test("authorization office "+off+" support "+support,()=>{
  const a=replay(off,1,support,"authorize");
  assert.equal(a.s.d.wp,support?2:3);assert.deepEqual(a.s.d.vote,support?[1,0,1,0]:[0,1,0,1]);
  assert.equal(a.G.fr.al,support?63:60);assert.equal(a.G.news.length,1);
  assert.equal(a.G.pub.length,off===2?1:0);if(off===2)assert.equal(a.G.pub[0].w,support?.6:-.8);
 });
}
test("automatic NPC authorization preserves the actual vote and national effects",()=>{
 const [G,s]=fixture(1,1,true);G.n.q=11;s.d.seek=0;s.d.wpd=0;
 const a=run(G,s,"step");assert.equal(a.s.d.wp,2);assert.equal(a.G.fr.al,63);assert.equal(a.G.F.bp,12);assert.equal(a.G.pub.length,0);
});
test("President waiting still damages personal approval",()=>{
 const a=replay(2,1,false,"wait");assert.equal(a.G.pub[0].w,-.4);assert.equal(a.G.fr.tn,56);assert.equal(a.G.fr.al,56);
});


const load=require("../tools/qa/play/preview-load").previewLoader(ROOT);
// Seed genuine citizen/organizer careers, then isolate the NPC oversight save boundary.
function native(cfg,reload){
 const g=load();
 g.run("render=()=>{};newGame(__qaData);MN.on=0;G.intro=0",cfg);
 g.run(`(()=>{G.n.q=12;sxInit();frInit();
 const s=sxMake("frc",G.home,{}, {t:"Foreign accountability QA",res:"deploy",dq:10,wp:1,wpd:1,seek:1,c:10,sev:1},"QA deployment");
 s.stg=1;s.t0=10;G.fr.rd=60;G.F.dfx=1;})()`);
 if(reload)assert.equal(g.run("loadText(__qaData)",g.run("saveText()")),true);
 return JSON.parse(g.run(`JSON.stringify((()=>{const s=G.sx.st.find(x=>x.k==="frc"&&x.d.t==="Foreign accountability QA");
 const before={p:(G.pub||[]).length,bp:G.F.bp||0,R,sx:G.sx.r};
 wpStep(s);return{pub:(G.pub||[]).length-before.p,upkeep:+((G.F.bp||0)-before.bp).toFixed(8),rd:G.fr.rd,dfx:G.F.dfx,rng:R===before.R&&G.sx.r===before.sx};})())`));
}
for(const cfg of [{st:"OH",pt:"D",sd:42,nm:"Foreign Career QA",start:"citizen",age:45},{st:"TX",pt:"R",sd:43,nm:"Foreign Career QA",start:"organizer",age:45}]){
 test(cfg.st+" native NPC approval attribution and save reload",()=>{
  const a=native(cfg,false),b=native(cfg,true);
  assert.deepEqual(a,b);assert.equal(a.pub,0);assert.equal(a.upkeep,12);assert.equal(a.rd,58.8);assert.ok(a.dfx<=1);assert.equal(a.rng,true);
 });
 test(cfg.st+" "+cfg.start+" natural first-quarter career save replay",()=>{
  const g=load();g.run("render=()=>{};newGame(__qaData);G.intro=0;G.mm=[]",cfg);
  const saved=g.run("saveText()"),advance=()=>JSON.parse(g.run("JSON.stringify((()=>{G.mm=[];tick(1);return {q:G.n.q,off:G.off,cap:G.cap,pub:G.pub||[],rng:R,storyRng:G.sx&&G.sx.r}})())"));
  const first=advance();assert.equal(first.q,1);assert.equal(g.run("loadText(__qaData)",saved),true);assert.deepEqual(advance(),first);
 });
}
