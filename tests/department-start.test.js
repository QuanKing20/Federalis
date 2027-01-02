"use strict";
// A new government's departments do not all start at the same score, and the spread does not move the average.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const start = (st, sd) => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`); return JSON.parse(g.run(`JSON.stringify({S:G.ex.ag.S.map(a=>[a.id,a.perf,a.stf]),F:G.ex.ag.F.map(a=>[a.id,a.perf,a.stf])})`)); };
test("departments start with different, believable scores centred on 62", () => {
  const a = start("OH", 5);
  for (const l of ["S", "F"]) {
    const p = a[l].map(x => x[1]);
    assert.ok(new Set(p).size >= 4, l + " scores differ: " + p);
    assert.ok(Math.max(...p) - Math.min(...p) >= 6, "a visible spread: " + p);
    assert.ok(p.every(v => v >= 40 && v <= 85), "believable range: " + p);
    assert.ok(Math.abs(p.reduce((x, y) => x + y, 0) / p.length - 62) <= 0.8, "average stays at 62: " + p);
  }
  assert.deepEqual(start("OH", 5), a, "the same seed gives the same start");
  assert.notDeepEqual(start("TX", 5).S.map(x => x[1]), a.S.map(x => x[1]), "another state starts differently");
});
