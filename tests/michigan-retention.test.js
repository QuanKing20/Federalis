const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
function game() {
  const read = p => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
  const ctx = vm.createContext({console});
  const run = code => vm.runInContext(code, ctx);
  for (const [,file] of read("index.html").matchAll(/<script src="([^"]+)"/g)) {
    if(file !== "src/main.js") vm.runInContext(read(file), ctx, {filename:file});
  }
  run('render=()=>{}; newGame({st:"MI",sd:721,pt:"D",nm:"Test"}); G.off=1');
  return run;
}
function offer(run) {
  run('G.S.MI.res=2000; let t=STY.clo.mk("MI",1); sxAsk(t,0); let before=sxRes("MI")');
  assert.match(run("t.why"),/Detroit|Flint|Lansing/);
  assert.match(run('sxDo(t.id,"retain")'),/Michigan reserved/);
  assert.ok(run('Math.abs(before-sxRes("MI")-t.d.need)<1e-7'));
  for(const id of ["inc","retain"]) assert.equal(run('sxDo(t.id,"'+id+'")'),"");
}
for(const [kind,margin,seed] of [["stay",7,1],["down",3,1],["move",0,2],["close",0,1]]) {
  test("Michigan retained jobs after reload • "+kind,()=>{
    const run=game();
    offer(run);
    assert.equal(run('loadText(JSON.stringify({G,R,v:SAVE_VER}))'),true);
    run('t=G.sx.st.find(x=>x.id===t.id);G.n.q+=3;let z=G.S.MI.ec.ind[1];z.d=1;z.m='+margin+';R='+seed+'; STY.clo.step(t)');
    assert.equal(run('t.d.res.k'),kind);
    assert.ok(run('Math.abs(before-sxRes("MI")-t.d.need*(1-t.d.res.lost/t.d.jobs))<1e-7'));
    assert.equal(run('!!t.d.waste'),false);
    assert.equal(run('sxSettleRetention(t,t.d.res.lost)'),"");
    assert.ok(run('JSON.stringify(t.log).includes("Michigan kept")'));
  });
}
test("all states and sectors, role, funds and incompatible offers",()=>{
  const run=game();
  assert.deepEqual([...run('Object.keys(G.S).filter(st=>sxAutoBrief(st,1,{id:"B3"}))')],["MI"]);
  assert.equal(run('Object.keys(G.S).length'),50);
  assert.equal(run('IND.filter((_,i)=>sxAutoBrief("MI",i,{id:"B1"})).length'),1);
  run('let t=STY.clo.mk("MI",1);sxAsk(t,0);G.off=0');
  assert.equal(run('sxDo(t.id,"retain")'),"");
  assert.equal(run('G.off=1;G.S.MI.res=0;sxDo(t.id,"retain")'),"");
  assert.ok(run('G.S.MI.res=2000;sxDo(t.id,"inc")'));
  assert.equal(run('sxDo(t.id,"retain")'),"");
  assert.equal(run('t.d.escrow'),undefined);
});
test("all 50 home states • manufacturing case availability",()=>{
  const run=game();
  for(const st of run("Object.keys(G.S)")){
    const offered=run(`G.home="${st}";G.S[G.home].res=2000;
      STY.clo.ask(STY.clo.mk(G.home,1)).opts.some(o=>o.id==="retain"&&!o.lock)`);
    assert.equal(offered,st==="MI",st);
  }
});
