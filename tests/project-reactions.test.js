"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {load} = require("./harness");
const {desktop} = require("./support/desktop");

for(const [runtime,start] of [["classic",()=>load()],["desktop",()=>desktop()]]){
  function setup(){
    const {run}=start();
    run(`
      render=()=>{};
      newGame({st:"OH",pt:"D",sd:3,nm:"Community QA",ix:-40,start:"citizen",pri:["edu"],se:"comp"});
      G.cap=4;
    `);
    return run;
  }
  test(runtime+" a shared opening needs an actual guest and can only happen once",()=>{
    const run=setup();
    run(`
      const prjQA=STY.prj.mk("edu"),guestQA=G.leg.find(m=>!m.P);
      prjQA.stg=3;prjQA.d.inc=guestQA.id;
      const priorQA=JSON.stringify(guestQA.mem);
      STY.prj.act(prjQA,"share");
    `);
    assert.ok(run("prjQA.d.done"));
    assert.equal(run("STY.prj.act(prjQA,'own')"),false);
    assert.ok(run("JSON.stringify(guestQA.mem)===priorQA"));
    run(`
      guestQA.out={how:"died",q:G.n.q};
      const drawQA=rnd;rnd=()=>0;
      try{STY.prj.finish(prjQA);STY.prj.finish(prjQA)}finally{rnd=drawQA}
    `);
    assert.equal(run("oo().proj"),1);
    assert.equal(run("JSON.stringify(guestQA.mem)===priorQA"),true);
    assert.equal(run("STY.prj.act(prjQA,'share')"),false);
    assert.equal(run("STY.prj.ask(prjQA)"),null);
    assert.equal(run("G.sx.hist.filter(h=>h.id===prjQA.id).length"),1);
  });
  test(runtime+" a project left to volunteers cannot spend more money or use a slot",()=>{
    const run=setup();
    run(`
      const localQA=STY.prj.mk("inf");
      G.cash=10;G.off=0;
    `);
    assert.equal(run("STY.prj.ask(localQA)"),null);
    assert.equal(run("STY.prj.act(localQA,'law')"),false);
    assert.equal(run("STY.prj.act(localQA,'hear')"),false);
    assert.equal(run("G.cash"),10);
    assert.equal(run("G.cap"),4);
    run("STY.prj.step(localQA)");
    assert.equal(run("localQA.open"),0);
    run("G.off=-1");
    assert.equal(run("STY.prj.act(localQA,'law')"),false);
  });

  test(runtime+" groups withhold credit and blame when the outcome cannot be attributed",()=>{
    const run=setup();
    run(`
      const checkQA=(n,overlap,du,period=6)=>{
        const snap={t:"Outcome",gs:{lab:1,cha:-1,ten:1},lg:{[period]:{ev:{n},cx:{ovn:overlap}}}};
        const before=JSON.stringify(G.grp),rx=grpJudge(snap,{du,dp:0,dh:du});
        return {changed:before!==JSON.stringify(G.grp),rx,saved:JSON.stringify(rx)===JSON.stringify(snap.rx)};
      };
    `);
    for(const [n,other,time] of [[0,0,6],[1,0,6],[2,2,6],[3,0,2]]){
      for(const du of [-1.2,1.2]){
        const r=run(`checkQA(${n},${other},${du},${time})`);
        assert.equal(r.changed,false);
        assert.equal(r.saved,true);
        assert.equal(r.rx.length,3);
        assert.ok(r.rx.every(x=>/too soon to tell/.test(x)));
      }
    }
    for(const du of [-1.2,1.2]){
      const r=run(`checkQA(3,0,${du})`);
      assert.equal(r.changed,true);
      assert.match(r.rx.join(" "),du<0?/credits you.*concedes it worked/:/not delivering.*warned you/);
    }
  });
}
