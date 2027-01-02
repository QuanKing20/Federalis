"use strict";
// Cards that used to repeat: agency rules, lawsuits and the orders on the desk (docs/research/agency-rules.md, presidential-desk-1228.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), E = (g, c) => g.run(c), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
function start(off, sd = 5) {
  const g = load(); E(g, `newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};for(let i=0;i<3;i++){G.en=null;tick(1)}G.inbox=[];G.mm=[];G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me)`); return g;
}
test("a President's departments propose federal rules, never a state license for teachers, doctors or small shops", () => {
  const g = start(2), F = J(g, 'ags("F").flatMap(a=>ruleSet("F",a.id))');
  assert.ok(F.length >= 18); for (const R of F) { assert.doesNotMatch(R[0], /licensing|class-size|tenant habitability/i); assert.ok(R[3].length > 20, R[0]); assert.equal(R[2].length, 2, R[0]); }
  assert.equal(new Set(F.map(R => R[0])).size, F.length);
  assert.ok(J(g, 'ruleSet("S","edu").map(R=>R[0])').includes("Teacher-licensing reform"), "a governor keeps it");
});
test("the card for a rule says who is for it and who is against it, matching what approval does", () => {
  const g = start(2);
  assert.equal(E(g, 'ruleSides(["x",.4,[["tea",5],["tpa",-3]]])'), "The Teachers’ Union is for it. The Taxpayers Association is against it.");
  assert.equal(E(g, 'ruleSides(["x",-.6,[["cha",3],["lab",3]]])'), "The Chamber of Commerce and the Labor Federation are for it.");
  assert.match(E(g, 'ruleSides(["x",-.6,[["rea",3],["ten",-3]]])'), /Builders are for it\. The Tenants Union is against it/);
});
const suit = 'const o=mkOrder("F",{nm:"Test order",doc:"ultra",key:"reg",P:()=>[{t:"reg",d:1,len:12,o:1}],dir:-.5,g:[["cha",-5]]});G.ct.pend=[];G.inbox=[];const c=ctOpen({src:"order",ord:o.id,lv:"F",t:o.nm,P:[{t:"reg",d:1}],doc:"ultra",au:.4,par:"D"},o);const cards=()=>G.inbox.filter(i=>i.sub==="ctarg"&&i.st==="open")';
test("winning lawyers keep the line you chose; losing brings one more question, never two", () => {
  const g = start(2);
  const r = J(g, `(()=>{${suit};const n=[cards().length];ctAct(cards()[0],"a_purp");c.inv=[];c.st="appeal";ctDefence(c,1);n.push(cards().length);c.inv=[0];ctDefence(c,1);n.push(cards().length);const b=cards()[0].body;ctAct(cards()[0],"a_text");c.st="sc";ctDefence(c,1);n.push(cards().length);return{n,b,arg:c.arg}})()`);
  assert.deepEqual(r.n, [1, 0, 1, 0]); assert.match(r.b, /You argued “the purpose” and lost/); assert.equal(r.arg, "text");
});
test("arguments are worded for the ground of the case, and the card names the judge", () => {
  const g = start(2), r = J(g, `(()=>{${suit};const f=k=>{c.claim=k;G.inbox=[];ctDefence(c);return cards()[0]};return{a:Object.keys(CLAIM).map(k=>f(k).opts.map(o=>o.l).join("|")),b:cards()[0].body,j:c.judge.nm}})()`);
  assert.equal(new Set(r.a).size, r.a.length, "every ground reads differently"); assert.ok(r.b.includes(r.j + " hears it first"), r.b); assert.ok(!r.a.join().includes("undefined"));
});
test("the orders on the desk are ones you can sign, and they change over a term", () => {
  const g = start(2), names = h => [...h.matchAll(/aria-label="Sign: ([^"]+)"/g)].map(m => m[1]);
  const seen = new Set(); for (let q = 0; q < 8; q++) { const n = names(E(g, 'officeOrdersH("F")')); assert.equal(n.length, 2); n.forEach(x => seen.add(x)); E(g, "G.n.q++"); } assert.ok(seen.size >= 5, [...seen].join("; "));
  E(g, 'G.cap=4;xOrder("wage",null);G.cap=4;xOrder("tariff",null)'); for (let q = 0; q < 8; q++) { for (const x of names(E(g, 'officeOrdersH("F")'))) assert.doesNotMatch(x, /wage floor|tariffs/i); E(g, "G.n.q++"); }
});
