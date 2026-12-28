"use strict";
// Losing the seat must not leave constituent letters open whose only buttons ("pledge", "take the case") cannot work without an office.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");
function load() { const run=runtime(ROOT); run("render=()=>{};startFresh()"); return {run}; }
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
test("open constituent letters expire when the seat is lost, with a stated reason", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:7,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  let it = null;
  for (let q = 0; q < 10 && !it; q++) { g.run("tick()"); it = J(g, `(G.inbox.find(i=>i.k=="con"&&i.st=="open"&&!i.sub)||null)`); }
  assert.ok(it, "a constituent letter reached the desk");
  g.run(`G.off=-1;G.run='none';syncSeat();expireInbox()`);
  const after = J(g, `G.inbox.find(i=>i.id==${it.id})`);
  assert.equal(after.st, "expired");
  assert.match(after.res, /term ended/i);
  assert.equal(J(g, `openI().filter(i=>i.k=="con"&&!i.sub).length`), 0, "no unanswerable letters stay open");
});
test("while in office the same letter stays open", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:7,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  let it = null;
  for (let q = 0; q < 10 && !it; q++) { g.run("tick()"); it = J(g, `(G.inbox.find(i=>i.k=="con"&&i.st=="open"&&!i.sub)||null)`); }
  assert.ok(it);
  g.run("expireInbox()");
  assert.equal(J(g, `G.inbox.find(i=>i.id==${it.id}).st`), "open");
});
test("'Announce a run' without ballot access keeps the offer open and says what to do", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:7,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;G.off=-1;G.run='none';syncSeat();G.me.lost=1`);
  let it = null;
  for (let q = 0; q < 30 && !it; q++) { g.run("tick()"); it = J(g, `(G.inbox.find(i=>i.k=="run"&&i.st=="open")||null)`); }
  assert.ok(it, "a 'run again' offer arrived");
  g.run("G.me.aff='I';G.cash=0;G.me.cit=1;G.me.fld={}");
  assert.equal(g.run("balRoute('seat').ok"),false);
  g.run(`msg='';inboxAct(${it.id},"yes")`);
  const m = g.run("msg"), st = J(g, `G.inbox.find(i=>i.id==${it.id}).st`);
  assert.match(m, /cannot run/i, m);
  assert.match(m, /stays open|retry while this invitation is open/i, m);
  assert.equal(st, "open", "the offer is not consumed by a refusal");
});
test("an election milestone does not print a second headline for the same night; other milestones still do", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:7,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;G.news.length=0`);
  g.run(`milestone("won0x2028","Won the state legislative race");milestone("back2028","Comeback: back in office after 1 defeat");milestone("case1","Your office closed its first constituent case")`);
  const heads = J(g, "G.news.map(n=>n.h)");
  assert.deepEqual(heads, ["Your office closed its first constituent case"]);
  assert.equal(J(g, "G.ms.length"), 3, "all three are still recorded in the career history");
});
test("'Noted' on a stalled-bill warning closes it and says how long the bill has", () => {
  const g = load();
  g.run(`newGame({st:"TX",pt:"R",sd:3,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  assert.equal(J(g, `(()=>{TXT="Title: Roads Act\\nSpend $90 million on roads.";if(typeof dfSplit=="function")dfSplit();tab="Draft";const n=G.bills.length;an();intro();return G.bills.length-n})()`), 1, "bill filed");
  const id = J(g, `(()=>{const b=G.bills.find(x=>x.sp.id==0);b.st="committee";const ch=members(b.ch).find(m=>!m.P);return post("chair",{key:"cx"+b.id,mid:ch.id,bill:b.id,ch:b.ch,t:"stalled",body:"Chair has not scheduled it.",why:"w",dl:3,opts:[{id:"talk",l:"Meet the chair"},{id:"ok",l:"Noted"}]}).id})()`);
  g.run(`msg='';inboxAct(${id},"ok")`);
  assert.equal(J(g, `G.inbox.find(i=>i.id==${id}).st`), "done", "the button closes the item");
  assert.match(g.run("msg"), /You noted it\. .*Roads Act.*quarter/);
});
