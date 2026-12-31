"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");

test("a factory can receive state money only from the governor and only once", () => {
  const {run} = newGame("OH","D",5);
  run("tick(1);G.S[G.home].res=100;globalThis.factory=STY.ind.mk(G.sx.biz.find(x=>x.st===G.home));factory.pend=1;factory.due=G.n.q+2");
  const funds = () => run("sxRes(G.home)");
  const initial = funds(), cost = run("Math.round(G.S[G.home].pop*3+5)");
  for (const off of [0,2,3,4,5,1]) {
    run("G.off="+off);
    const lock = run("STY.ind.ask(factory).opts.find(o=>o.id==='self').lock");
    if (off===1) assert.ok(!lock);
    else assert.match(lock,/only the governor/);
    run("sxDo0(factory.id,'self')");
    assert.ok(Math.abs(funds()-(off===1?initial-cost:initial))<1e-6);
    assert.equal(run("factory.d.ok"),off===1?1:0);
  }
  run("sxDo0(factory.id,'self')");
  assert.ok(Math.abs(funds()-(initial-cost))<1e-6);
});

test("the three papers give distinct accounts of each stage of an investment and a bridge failure", () => {
  const {run} = newGame("OH","D",5);
  for (const [kind,h,b] of [
    ["shortl","Lake Works shortlists 3 states for 1,200-job plant","Finalists: Ohio, Michigan, Georgia."],
    ["chose","Lake Works chooses Ohio for 1,200-job plant","The package: $24 million. The losing finalists: Michigan, Georgia."],
    ["opens","Lake Works plant opens in Ohio","900 workers are on the payroll, short of the 1,200 promised."],
    ["fails","The Route 9 Bridge fails","Traffic and freight reroute for months. Inspectors had warned 2 quarters earlier."]
  ]) {
    const item=JSON.stringify({q:4,h,b});
    assert.equal(run("pdRead("+item+").R.t"),kind);
    const articles=JSON.parse(run("JSON.stringify(PDO.map(o=>({...pdWrite("+item+",o),b:pdText(pdRead("+item+"),o,pdWrite("+item+",o).b,true)})))"));
    assert.equal(articles.length,3);
    assert.equal(new Set(articles.map(a=>a.h)).size,3,kind);
    assert.equal(new Set(articles.map(a=>a.b)).size,3,JSON.stringify(articles));
    for (const a of articles) {
      assert.ok(a.h && a.b && !a.wire);
      assert.doesNotMatch(a.h+a.b,/undefined|NaN/);
    }
  }
});
