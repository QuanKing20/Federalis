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
  const g = start("OH", "D", 7); g.run("delete G.ldx;CHALL.forEach(organize)"); assert.ok(both(g).length > 0);
});
