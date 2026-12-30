"use strict";
// A government shutdown is short and departments recover from it (docs/research/department-performance.md, "Shutdowns").
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const MEAN = `(()=>{const A=ags("F");return A.reduce((s,a)=>s+a.perf,0)/A.length})()`;
const pair = seed => [0, 1].map(hit => { const g = newGame("PA", "D", seed); g.run("render=function(){};fedPolitics=()=>{};for(let i=0;i<6;i++){G.inbox=[];tick(1)}"); if (hit) g.run('sdStart("F",1)'); return g; });
test("a shutdown is felt at once, is over within the quarter, and leaves departments one or two points lower a year later", () => {
  let gap0 = 0, n = 0; const later = []; // a year later the two copies of a world have drawn different events, so the middle of twelve careers is read, not their average
  for (const seed of [7, 11, 23, 31, 42, 53, 61, 72, 81, 82, 83, 84]) {
    const [a, b] = pair(seed); assert.equal(J(b, 'sdOn("F")'), true); gap0 += J(a, MEAN) - J(b, MEAN);
    assert.ok(J(b, "Object.values(G.S)[0].agf.inf") < J(a, "Object.values(G.S)[0].agf.inf") - .02, "services stop while it lasts");
    for (const g of [a, b]) g.run("G.inbox=[];tick(1)"); assert.equal(J(b, "G.ex.sd"), null, "it never lasts into a second quarter"); assert.ok(J(b, "G.F.bp") >= 0);
    for (const g of [a, b]) g.run("for(let i=0;i<3;i++){G.inbox=[];tick(1)}"); later.push(J(a, MEAN) - J(b, MEAN)); n++;
  }
  assert.ok(gap0 / n >= 4 && gap0 / n <= 9, "at once: " + gap0 / n); later.sort((x, y) => x - y); const mid = (later[5] + later[6]) / 2; assert.ok(mid >= .3 && mid <= 2.5, "a year later: " + later);
});
test("an older save with a shutdown that was to last four quarters ends it at the next quarter", () => {
  const g = newGame("PA", "D", 7); g.run('render=function(){};fedPolitics=()=>{};G.ex.sd={q:G.n.q,l:"F",end:G.n.q+3,npc:1};G.inbox=[];tick(1)'); assert.equal(J(g, "G.ex.sd"), null);
});
test("the notes give the sources", () => {
  const t = fs.readFileSync("docs/research/department-performance.md", "utf8"); for (const u of ["history.house.gov/Institution/Shutdown", "76 days", "64.4", "68.1", "2026-12-30"]) assert.ok(t.includes(u), u);
});
