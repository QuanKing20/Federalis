const test=require("node:test"),assert=require("node:assert");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
const start=(st,sd)=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:${sd},nm:"T",start:"office",age:40});MN.on=0;G.intro=0`);return run};
const pay=run=>JSON.parse(run("JSON.stringify(Object.fromEntries(Object.values(G.S).map(s=>[s.id,s.w])))"));
test("starting pay follows the BLS state order on every seed, and Ohio is mid-table",()=>{
 for(const sd of [5,9,21]){const p=pay(start("OH",sd)),ids=Object.keys(p);
  assert.equal(ids.length,50);
  const rank=id=>1+ids.filter(k=>p[k]>p[id]).length;
  assert.ok(rank("OH")>=24&&rank("OH")<=34,"Ohio rank "+rank("OH")+" seed "+sd);
  for(const top of ["MA","WA","CA","NY"])assert.ok(rank(top)<=5,top+" rank "+rank(top));
  for(const low of ["MS","AR","SD","OK"])assert.ok(rank(low)>=45,low+" rank "+rank(low));
  assert.ok(Math.abs(p.MA/p.MS-1894/1038)<.01,"ratio follows the source")}
});
test("starting poverty and housing cost follow the Census figures and keep their differences for 16 years",()=>{
 const run=start("OH",5),g=()=>JSON.parse(run("JSON.stringify(Object.fromEntries(Object.values(G.S).map(s=>[s.id,[s.pov,s.h]])))"));
 const a=g();assert.equal(a.LA[0],18.1);assert.equal(a.NH[0],6.2);assert.equal(a.OH[0],12.4);
 assert.ok(a.HI[1]>9&&a.CA[1]>8&&a.WV[1]<3.5&&a.OH[1]<4.2,"housing: "+JSON.stringify([a.HI[1],a.CA[1],a.WV[1],a.OH[1]]));
 for(let q=0;q<64;q++)run("G.mm=[];tick(1);G.mm=[];if(G.en)enClose()");
 const b=g(),ids=Object.keys(a),sd=k=>{const v=ids.map(i=>b[i][k]),m=v.reduce((x,y)=>x+y)/v.length;return Math.sqrt(v.reduce((x,y)=>x+(y-m)**2,0)/v.length)};
 const rank=(o,k)=>{const r={};ids.slice().sort((x,y)=>o[x][k]-o[y][k]).forEach((i,n)=>r[i]=n);return r};
 const r0=rank(a,1),r1=rank(b,1);let d=0;for(const i of ids)d+=(r0[i]-r1[i])**2;const rho=1-6*d/(50*2499);
 assert.ok(rho>.8,"housing order kept, rho "+rho);assert.ok(sd(1)>.9,"housing spread kept "+sd(1))});
test("the pay table keeps every other random draw of a seed unchanged (seed 5 values recorded before the change)",()=>{
 const run=start("OH",5);
 assert.equal(run(`JSON.stringify(["TX","OH","CA"].map(i=>{const s=G.S[i];return [+s.lw.toFixed(6),+s.beta.toFixed(6),+s.pb.toFixed(6)]}))`),
  "[[0.198479,0.86619,2.318791],[0.197433,0.888631,3.284043],[0.193202,1.294015,1.227363]]")});
