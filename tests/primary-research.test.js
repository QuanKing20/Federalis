"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

function primary(p) {
  const g = newGame("TX",p,121);
  g.run(`
    render=()=>{};G.run="pres";G.camp=null;ensureCamp();
    const C=G.camp,opp=mainOpp(C),aligned=G.me.p=="R"?.7:-.7;
    Object.assign(opp,{ideo:aligned,yrs:5,cash:50,sc:0});
    const offer=()=>{
      adOffer(C,opp,{sub:"gaf",opts:[{id:"high"}]},0,"Buy");
      return G.inbox.at(-1)
    };
  `);
  return g;
}

for(const p of ["D","R"]){
  test(p+" primary uses the same ideological direction for attacks and nomination support",()=>{
    const g=primary(p);
    const alignedScore=g.run("primScore(opp,opp.p)");
    assert.equal(g.run("weak(C,opp)[0]"),.25);
    g.run("opp.ideo=-aligned");
    assert.ok(g.run("primScore(opp,opp.p)")<alignedScore);
    assert.deepEqual(Array.from(g.run("weak(C,opp)")),[.6,"positions out of step with primary voters"]);
    g.run("opp.ideo=-Math.sign(aligned)*.6");
    assert.equal(g.run("weak(C,opp)[0]"),.25);
  });

  test(p+" primary advice requires research and an ill-judged attack still costs money and support",()=>{
    const g=primary(p);
    assert.equal(g.run("offer().opts[0].id"),"ad");
    g.run("C.rev=1;const item=offer(),s=cs(C,G.me),before=s.fav;G.cash=item.price");
    assert.equal(g.run("item.opts.map(o=>o.id).join()"),"high,ad");
    g.run("inboxAct(item.id,'ad')");
    assert.equal(g.run("G.cash"),0);
    assert.ok(g.run("s.fav<before"));
    g.run("opp.sc=1");
    assert.equal(g.run("offer().opts[0].id"),"ad");
    assert.equal(g.run("weak(C,opp)[0]"),.9);
  });

  test(p+" primary excludes district lean, which still applies in the general election",()=>{
    const g=primary(p);
    g.run("C.dl=20*Math.sign(aligned)");
    assert.equal(g.run("weak(C,opp)[0]"),.25);
    g.run('C.ph="gen"');
    assert.equal(g.run("weak(C,opp)[0]"),.6);
    g.run("C.dl*=-1");
    assert.equal(g.run("weak(C,opp)[0]"),.25);
  });
}
