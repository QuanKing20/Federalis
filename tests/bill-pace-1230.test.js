"use strict";
// How fast a bill becomes law and what ends it (docs/research/bill-pace.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const start = (st, pt, sd) => { const g = newGame(st, pt, sd); g.run("render=function(){};MN.on=0;G.intro=0"); return g; };
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));

test("no law of a two-year legislature was filed in an earlier one, and the usual law takes about a year", () => {
  const took = []; let died = 0;
  for (const [st, pt, sd] of [["OH", "R", 803], ["CA", "D", 804], ["TX", "R", 805]]) {
    const g = start(st, pt, sd); g.run("var SEEN={}");
    for (let q = 0; q < 20; q++) {
      g.run("G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)");
      for (const b of J(g, "G.done.filter(b=>!SEEN[b.id]&&(SEEN[b.id]=1)&&b.qn!=null).map(b=>({st:b.st,qn:b.qn,q:G.n.q,why:b.why,live:G.bills.length}))")) {
        if (b.st === "law") { took.push(b.q - b.qn); assert.ok(Math.floor(b.qn / 8) === Math.floor(b.q / 8) || b.q % 8 === 0, `${st}: filed in quarter ${b.qn}, law in ${b.q}`); }
        else if (/ended before the bill became law/.test(b.why)) { died++; assert.equal(b.q % 8, 0, "only when the legislature turns over"); }
      }
      if (g.run("G.n.q%8==0&&G.n.q>0")) assert.deepEqual(J(g, "G.bills.filter(b=>b.st!='exec'&&b.qn<G.n.q-1).map(b=>b.t)"), [], "nothing old is still pending");
    }
  }
  took.sort((a, b) => a - b); const mid = took[took.length >> 1];
  assert.ok(took.length > 15 && died > 40, `${took.length} laws, ${died} died with the legislature`);
  assert.ok(mid >= 3 && mid <= 4, `the median law took ${mid} quarters; 339 days is 3.7`);
});
test("members file more in the first year, as the Senate's counts say", () => {
  const F = J(start("OH", "R", 3), "FILEN"), y = F.slice(0, 4).reduce((a, b) => a + b), all = F.reduce((a, b) => a + b);
  assert.equal(all, 8); const sh = y / all; assert.ok(sh >= 10170 / 16603 && sh <= 12185 / 19306, `${sh} lies between the 116th and the 118th Congress`);
});
test("the player's own pressed bill with a friendly committee is law in five quarters or fewer", () => {
  for (const [st, sd] of [["PA", 501], ["FL", 505]]) {
    const g = start(st, "R", sd);
    g.run('var tid=G.bid++;fileBill(mkB("Bridge Repair Act",parse("Spend $10 million on infrastructure.",h0(),false).P,{id:0,p:G.me.p},h0(),tid),pch(),false)');
    let q = 0; const find = () => J(g, "(b=>b&&{st:b.st,why:b.why,h:b.hist.map(e=>e.q+' '+e.ev)})(G.done.find(b=>b.id==tid))||null"); let b = null;
    while (!b && q < 8) { g.run("(b=>{if(b)b.pq=G.n.q})(G.bills.find(b=>b.id==tid));G.inbox=[];tick();if(G.en)G.en.seen=1"); q++; b = find(); }
    assert.equal(b && b.st, "law", `${st}: ${JSON.stringify(b)}`); assert.ok(q <= 5, `${st}: ${q} quarters`);
  }
});
test("in the last quarter no hearing is promised that the clock would cancel", () => {
  const g = start("PA", "R", 501); g.run('var tid=G.bid++;G.n.q=6;fileBill(mkB("Late Act",parse("Spend $10 million on infrastructure.",h0(),false).P,{id:0,p:G.me.p},h0(),tid),pch(),false);G.n.q=7;var b=G.bills.find(b=>b.id==tid);b.pq=7;stepCommittee(b)');
  const b = J(g, "{hd:b.hd||0,t:b.hist[b.hist.length-1].t}"); assert.equal(b.hd, 0); assert.match(b.t, /no room for a hearing before the legislative session ends/);
  assert.equal(g.run("sessLeft(b)"), 1); g.run("G.n.q=8;procTick()"); assert.match(g.run("G.done.find(x=>x.id==tid).why"), /ended before the bill became law: it was in the .+ Committee of the .+ without a hearing/);
});
test("in its last year, the player's bill says when time runs out and what is still ahead", () => {
  const g = start("PA", "R", 501); g.run('var tid=G.bid++;fileBill(mkB("Bridge Act",parse("Spend $10 million on infrastructure.",h0(),false).P,{id:0,p:G.me.p},h0(),tid),pch(),false);var b=G.bills.find(b=>b.id==tid)');
  const at = q => { g.run(`G.n.q=${q}`); return g.run("pathOf(b).L.join(' ')"); };
  assert.doesNotMatch(at(3), /quarters are left/); assert.match(at(5), /3 quarters are left: the legislature ends when Q1 2029 begins, and a bill that is not law by then starts again\. The State Senate still has to act, and a bill people press for moves sooner/);
  assert.match(at(7), /This is the last quarter: .+ still has to act\./); g.run('b.st="exec"'); assert.equal(g.run("sessNote(b)"), "");
});
test("no card about a bill stays open once the bill is law or dead", () => {
  let laws = 0, seen = 0;
  for (const [st, sd] of [["PA", 501], ["FL", 505], ["CA", 504]]) {
    const g = start(st, st === "CA" ? "D" : "R", sd);
    for (let q = 0; q < 9; q++) {
      if (q % 2 === 0) g.run('if(pch())fileBill(mkB("Act "+G.n.q,parse(["Spend $10 million on infrastructure.","Spend $12 million on housing.","Spend $9 million on education."][(G.n.q/2)%3],h0(),false).P,{id:0,p:G.me.p},h0(),G.bid++),pch(),false)');
      g.run("tick();if(G.en)G.en.seen=1;G.mm=[]");
      seen += +g.run("G.inbox.filter(i=>i.bill&&i.st=='open').length"); laws = Math.max(laws, +g.run("G.done.filter(b=>b.sp.id==0&&b.st=='law').length"));
      assert.deepEqual(J(g, `G.inbox.filter(i=>i.st=="open"&&i.bill&&G.done.some(b=>b.id==i.bill)&&!["fail","bye","sign"].includes(i.k)&&i.opts.some(o=>!["ok","go"].includes(o.id))/* a report such as "an ally brought you a vote" asks nothing and stays to be read */).map(i=>i.k+": "+i.t)`), [], `${st}, quarter ${q}`);
    }
  }
  assert.ok(laws > 0 && seen > 10, `${laws} laws, ${seen} cards`);
});
