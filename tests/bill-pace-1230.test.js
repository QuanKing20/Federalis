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
  assert.match(at(7), /This is the last quarter: the legislature ends when Q1 2029 begins, and a bill that is not law by then starts again\.$/);
  assert.deepEqual(J(g, "pathOf(b).nx"), ["None before the legislature ends. You can file it again in Q1 2029."]); g.run('b.st="exec"'); assert.equal(g.run("sessNote(b)"), "");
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

test("every letter about a stuck bill gives the date the bill really dies", () => {
  const g = start("OH", "D", 504); g.run('var mk=()=>{const id=G.bid++;fileBill(mkB("Bridge Act",parse("Spend $10 million on infrastructure.",h0(),false).P,{id:0,p:G.me.p},h0(),id),pch(),false);return G.bills.find(b=>b.id==id)}');
  const body = (q, code) => { g.run(`G.n.q=${q};G.inbox=[]`); return g.run(`(()=>{const b=mk(),C=cmte(b.ch,b.cm),chair=members(b.ch).find(m=>!m.P);${code};return G.inbox.map(i=>i.body).join(" | ")})()`); };
  for (const [q, want] of [[0, /it dies in 8 quarters, when the legislature ends\./], [4, /it dies in 4 quarters, when the legislature ends\./], [7, /it dies when this quarter ends, because the legislature ends too\./]]) assert.match(body(q, "chairNote(b,chair,C)"), want);
  for (const [q, want] of [[4, /It dies in 4 quarters, when the legislature ends\./], [7, /It dies when this quarter ends, because the legislature ends too\./]]) assert.match(body(q, 'const s=fbOwn;fbOwn=()=>false;b.st="calendar";b.cal=1;try{calendarNote(b)}finally{fbOwn=s}'), want);
  assert.match(body(0, 'b.st="calendar";b.cal=3;G.inbox.push({id:1,k:"x",body:dieSay(b,floorLeft(b))})'), /^in about 6 quarters$/, "nine quarters on the calendar can still come first");
  g.run("G.n.q=7"); assert.equal(g.run('dieSay(...(x=>[x,dieIn(x)])({lvl:"S",st:"committee",age:0,qn:G.n.q}))'), "when this quarter ends, because the legislature ends too");
  const f = require("node:fs"); for (const x of ["office.js", "followbill.js", "drafting.js"]) assert.doesNotMatch(f.readFileSync("desktop-preview/src/" + x, "utf8"), /left=Math\.max\(1,9-|nine quarters\. Change/, x + " counts nine quarters by itself");
});
test("no bill of the player's dies with the legislature unannounced: one letter each, wherever it stands", () => {
  let died = 0, told = 0; for (const [st, pt, sd] of [["OH", "D", 504], ["PA", "R", 501], ["CA", "D", 505], ["GA", "R", 502], ["MI", "D", 506], ["WI", "R", 507]]) { const g = start(st, pt, sd);
    for (let q = 0; q < 9; q++) { g.run("if(G.en)enClose();G.mm=[]"); if (q !== 1 && q !== 7 && q < 8) g.run(`if(pch()){const id=G.bid++;fileBill(mkB("Act "+id,parse("Spend $${10 + q * 7} million on ${["infrastructure", "", "housing", "education", "welfare", "housing", "healthcare"][q]}.",h0(),false).P,{id:0,p:G.me.p},h0(),id),pch(),false)}`);
      if (q === 7) g.run('globalThis.last=G.bills.filter(b=>b.sp.id==0&&["committee","calendar","conference"].includes(b.st)).map(b=>b.id)'); g.run("tick(1)"); }
    const r = J(g, 'last.filter(id=>G.done.some(b=>b.id==id&&/ended before the bill became law/.test(b.why||""))).map(id=>G.inbox.filter(i=>i.bill==id&&(i.sub=="sesswarn"||/^cx/.test(i.key||""))).map(i=>i.t))');
    for (const x of r) { died++; assert.ok(x.length >= 1 && x.length <= 2, st + ": " + JSON.stringify(x)); if (x.some(t => /has two quarters left|dies when this quarter ends/.test(t))) told++; } }
  assert.ok(died >= 6 && told >= 3, `${died} bills died with the legislature, ${told} letters of the new kind`);
});
