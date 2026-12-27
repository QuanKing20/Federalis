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
test("the pay table keeps every other random draw of a seed unchanged (seed 5 values recorded before the change)",()=>{
 const run=start("OH",5);
 assert.equal(run(`JSON.stringify(["TX","OH","CA"].map(i=>{const s=G.S[i];return [+s.lw.toFixed(6),+s.beta.toFixed(6),+s.pb.toFixed(6),+s.h.toFixed(6)]}))`),
  "[[0.198479,0.86619,2.318791,5.369066],[0.197433,0.888631,3.284043,6.444105],[0.193202,1.294015,1.227363,4.815928]]")});
