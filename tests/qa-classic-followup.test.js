"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");
const { Bot } = require("../tools/qa/play/bot");
const { STRATEGIES } = require("../tools/qa/play/strategies");

test("an expired conversation is ignored by rendering and cleared by simulation", () => {
  const g = newGame("OH", "D", 106);
  g.run("G.cv={mid:1,bid:-1}");
  const saved = g.run("JSON.stringify(G)");
  assert.equal(g.run("convoH()"), "");
  assert.ok(g.run("JSON.stringify(G)") === saved);
  g.run("tick(1)");
  assert.equal(g.run("G.cv"), null);
});

test("withdrawing a bill ends its conversation before the next render", () => {
  const g = newGame("OH", "D", 106);
  assert.equal(g.run(`(()=>{
    const b=mkB("Road Safety Act",[{t:"sp",k:"inf",d:44,o:1}],G.me,h0(),G.bid++);
    fileBill(b,"SH",false);
    G.cv={mid:1,bid:b.id};
    render=()=>{};
    withdraw(b.id);
    return G.cv;
  })()`), null);
});

test("a climber does not abandon a seat campaign for an unwinnable presidential primary and keeps the same age", () => {
  const b = new Bot({st:"OH",pt:"D",sd:108,start:"office",se:"comp"}, {label:"climb",controlled:false});
  b.g.run("ensureCamp()");
  assert.equal(b.state().camp, "seat");
  const age = b.state().age;
  for (let i=0;i<4;i++) {
    STRATEGIES.climber.quarter(b,i);
    if (!i) assert.equal(b.state().camp, "seat");
    b.tick();
  }
  assert.deepEqual(b.errors, []);
  assert.ok(b.state().age >= age);
});

test("cached portraits at different sizes have separate SVG definitions", () => {
  const g = newGame("OH", "D", 42);
  for (const [a,b] of [[40,52],[150,224]]) {
    const ids = size => [...g.run("portraitSvg(G.me,"+size+",'')").matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    const first = ids(a), second = ids(b);
    assert.ok(first.length && second.length);
    assert.ok(first.every(id=>!second.includes(id)));
    assert.deepEqual(ids(a),first);
  }
});

test("zero enactments stay high severity and identify confirmed sponsor losses", () => {
  const { aggregate } = require("../tools/qa/play/aggregate");
  const b = new Bot({st:"OH",pt:"D",sd:108,start:"office",se:"comp"}, {label:"sponsor",controlled:false});
  b.g.run(`(()=>{
    const bill = mkB("Road Safety Act",[{t:"sp",k:"inf",d:44,o:1}],G.me,h0(),G.bid++);
    fileBill(bill,"SH",false);
    G.off=-1;
    abandonBills();
    G.arch.push(slimB(G.done.shift()));
  })()`);
  b.finish();
  assert.equal(b.m.bills.sponsorLost,1);
  b.m.bills.filed=12;
  const report = () => aggregate([{spec:{strategy:"legislator"},metrics:b.m}])
    .observations.find(o=>o.check==="obs.nolaw-legislator");
  assert.equal(report().sev,"high");
  assert.match(report().actual,/Sponsor departure ended 1 /);
  delete b.m.bills.sponsorLost;
  assert.equal(report().sev,"high");
  assert.doesNotMatch(report().actual,/Sponsor departure/);
  b.m.bills.enacted=1;
  assert.equal(report(),undefined);
});
