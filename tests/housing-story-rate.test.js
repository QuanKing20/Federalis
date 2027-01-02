const test=require("node:test"),assert=require("node:assert");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
const start=(st,pt,sd)=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"T",start:"office",age:42});MN.on=0;G.intro=0`);return run};
const step=run=>run("G.mm=[];tick(1);G.mm=[];if(G.en)enClose()");
test("in a calm 24-quarter career the housing story appears now and then: not never, not constantly, never two at once",()=>{
 let total=0,openQ=0,qs=0,maxOpen=0;
 for(const [st,pt,sd] of [["OH","D",3],["MA","D",5],["CA","D",7],["GA","D",9]]){const run=start(st,pt,sd),seen=new Set();
  for(let q=0;q<24;q++){step(run);const o=JSON.parse(run(`JSON.stringify(G.sx.st.filter(s=>s.k=="hou").map(s=>[s.id,s.open]))`));o.forEach(x=>seen.add(x[0]));const n=o.filter(x=>x[1]).length;maxOpen=Math.max(maxOpen,n);if(n)openQ++;qs++}
  total+=seen.size}
 assert.ok(total>=2,"housing stories in 4 games: "+total);assert.ok(total<=16,"too many: "+total);assert.ok(openQ/qs<.6,"one open in "+openQ+" of "+qs+" quarters");assert.equal(maxOpen,1);
});
test("a state whose housing gets worse than its own start gets the story quickly; a state that has always been expensive does not",()=>{
 const run=start("CA","D",7);
 assert.equal(run("STY.hou.scan().length"),0,"expensive from day one is not news");
 run("G.S.CA.h*=1.3;G.S.CA.ec.hs.rt=1.2");
 for(let q=0;q<4&&!run("sxOpen().some(s=>s.k=='hou'&&s.sc=='CA')");q++)step(run);
 assert.equal(run("sxOpen().some(s=>s.k=='hou'&&s.sc=='CA')"),true);
});
test("a lasting high mortgage rate lowers house prices once, not every quarter",()=>{
 const run=start("OH","D",3);for(let q=0;q<2;q++)step(run);
 const r=run(`(()=>{const mk=mr=>{const c=JSON.parse(JSON.stringify(G.S.OH));return c},a=mk(),b=mk(),out=[];
  for(let q=0;q<24;q++){const N={...NATD(),mr:q<2?6.5:9.5},M={...NATD(),mr:6.5};stepS(a,N);stepS(b,M);out.push(+(a.h/b.h).toFixed(4))}
  return JSON.stringify(out)})()`);
 const v=JSON.parse(r);assert.ok(v[5]<.97&&v[5]>.8,"a step down after the rate rise: "+v[5]);
 assert.ok(Math.abs(v[23]-v[8])<.06,"the gap stops widening: "+v[8]+" to "+v[23]);
});
