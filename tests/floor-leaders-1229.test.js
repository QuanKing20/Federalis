"use strict";
// House Republican Conference Rules, 115th Congress, Rule 2(d)(1): the Speaker "in no case" chairs a standing committee (docs/research/legislative-procedure.md).
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
const start = (st, pt, sd) => { const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st, pt, sd, nm: "A B", start: "office", age: 40 })});G.mm=[]`); return g; };
const both = g => JSON.parse(g.run(`JSON.stringify(CHALL.filter(c=>G.ld[c]).flatMap(c=>G.cm[c].filter(x=>x.chair===G.ld[c].lead||x.rank===G.ld[c].min).map(x=>c+" "+x.id)))`));
test("no Speaker or floor leader runs a committee in a new career, at the start and three years on", () => {
  for (const [st, pt, sd] of [["OH", "D", 7], ["TX", "R", 3], ["NE", "R", 5]]) {
    const g = start(st, pt, sd); assert.deepEqual(both(g), [], st); assert.ok(g.run("G.cm.USH.every(x=>x.chair!=null&&who(x.chair).p===G.ld.USH.maj)"), "every committee still has a chair of the majority");
    for (let q = 0; q < 12; q++) g.run("tick(1);G.mm=[];EN=null;QREP=null"); assert.deepEqual(both(g), [], st + " after three years");
  }
});
test("a career from before keeps its chairs", () => {
  const g = start("OH", "D", 7); // an older career's Speaker, senior enough to have become a chair under the old rule
  g.run("delete G.ldx;who(G.ld.USH.lead).yrs=40;G.cm.USH[0].chair=G.ld.USH.lead;const O=G.cm.USH[0].chair;globalThis.OLD=O;CHALL.forEach(organize)");
  assert.equal(g.run("G.cm.USH[0].chair===OLD&&G.ld.USH.lead===OLD"), true); assert.ok(both(g).length > 0);
});
test("a player who becomes the leader is told that the chair goes to someone else", () => {
  const g = start("OH", "R", 7); g.run("globalThis.SAID=[];digest=t=>{SAID.push(t)};G.cm.SH[0].chair=0;globalThis.LS=leadSc;leadSc=(M,p)=>{const f=LS(M,p);return m=>m.P?999:f(m)};organize('SH')");
  assert.equal(g.run("G.ld.SH.lead"), 0); assert.ok(!g.run("G.cm.SH.some(c=>c.chair===0)")); assert.match(g.run("SAID.join(' ')"), /You lead the State House now, so you gave up the chair of the .+ Committee\./);
  g.run("SAID=[];organize('SH')"); assert.equal(g.run("SAID.length"), 0, "said once");
});
