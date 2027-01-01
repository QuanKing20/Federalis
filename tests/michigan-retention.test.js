const test = require("node:test");
const assert = require("node:assert/strict");
const {newGame}=require("./desktop-hourly-harness");
function game(){const {run}=newGame("MI","D",721);run("G.off=1");return run}
function offer(run) {
  run('G.S.MI.res=2000; let t=STY.clo.mk("MI",1); sxAsk(t,0); let before=sxRes("MI")');
  assert.match(run("t.why"),/Detroit|Flint|Lansing/);
  assert.match(run('sxDo(t.id,"retain")'),/Michigan reserved/);
  assert.ok(run('Math.abs(before-sxRes("MI")-t.d.need)<1e-7'));
  for(const id of ["inc","retain"]) assert.equal(run('sxDo(t.id,"'+id+'")'),"");
}
for(const [kind,margin,seed] of [["stay",7,1],["down",2.5,1],["move",0,2],["close",0,1]]) {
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
test("Michigan profiles, district card, vote weights and town halls survive a reload",()=>{
  const run=game();
  run('G.off=0;let C=G.camp=buildContest("seat",2028),d=G.me.dst,profile=districtProfile(d)');
  assert.ok(run("C.miSite && C.miSite===d.nm"));
  assert.ok(run("distH().includes(profile.local)"));
  assert.ok(run("Math.abs(C.bl.u+C.bl.s+C.bl.r-1)<1e-10"));
  assert.ok(run("JSON.stringify(C.bl)!==JSON.stringify(blocsOf('MI'))"));
  assert.equal(run('outreachNext(C).k'),run('profile.pri[0]'));
  assert.ok(run('let topic=outreachNext(C).k,prev=G.sal?.[topic]||0;outreach(); C.th===1 && G.sal[topic]>prev'));
  run('let dem=cand(C,"D"),rep=cand(C,"R");cs(C,dem).pr.u=.8;cs(C,rep).pr.u=.1');
  assert.ok(run('Math.abs(termsOf(C,{poll:1}).x.P.find(p=>p[0]==="Local presence")[1]-C.bl.u*.7*2.4)<1e-9'));
  const prior=run('JSON.stringify([G.me.dst,C.bl,C.iss,outreachNext(C),pollOf(C)])');
  assert.ok(run('loadText(JSON.stringify({G,R,v:SAVE_VER}))'));
  assert.equal(run('C=G.camp; JSON.stringify([G.me.dst,C.bl,C.iss,outreachNext(C),pollOf(C)])'),prior);
});
test("regional selection consumes no extra draws and keeps generic districts intact",()=>{
  const run=game();
  run('R=902;let mi=distBuild(0,500,"MI"),end=R;R=902;let other=distBuild(0,500,"OH")');
  assert.ok(run('end===R && other.every(d=>!d.miSite)'));
  assert.equal(run('new Set(mi.map(d=>d.nm)).size'),13);
  assert.ok(run('mi.every(d=>{const p=districtProfile(d);return p.local && new Set(p.pri).size===3 && p.pri.every(k=>CATS[k]) && IND[d.ind]})'));
  assert.ok(run('G.off=0;delete G.me.dst.miSite;let old=buildContest("seat",2028);!old.miSite && JSON.stringify(old.iss)===JSON.stringify(issuesOf("MI"))'));
  assert.ok(run('!buildContest("gov",2028).miSite'));
});
test("pre-tuning aid retains original value and new terms apply only to new offers",()=>{
  const run=game();
  offer(run);
  assert.ok(run("t.d.miTerms===1 && Math.abs(sxAidWeight(t.d)-.36*.85*t.d.need*50/t.d.jobs)<1e-10"));
  run('delete t.d.miTerms');
  assert.ok(run('loadText(JSON.stringify({G,R,v:SAVE_VER}))'));
  run('t=G.sx.st.find(x=>x.id===t.id);G.n.q+=3;G.S.MI.ec.ind[1].d=1;G.S.MI.ec.ind[1].m=3;R=1;STY.clo.step(t)');
  assert.equal(run('t.d.res.k'),"down");
  assert.equal(run('sxAidWeight({inc:18,jobs:1000})'),.4*.9);
});
