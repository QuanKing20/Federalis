"use strict";
// New careers have the real spread of House districts (2026 Cook Partisan Voting Index) and a House that can change hands: docs/research/house-districts.md
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const start = (st, sd) => { const g = load(); g.run(`render=()=>{};MN.on=0;newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:45,se:"comp"});G.intro=0`); return g; };
test("the table is the published one: 204 districts lean Democratic, 224 Republican, 7 even, and the median is R+2", () => {
  const g = start("NC", 5), T = J(g, "PVIH"), a = Object.values(T).flat().sort((x, y) => x - y);
  assert.equal(a.length, 435); assert.equal(a.filter(x => x > 0).length, 204); assert.equal(a.filter(x => x < 0).length, 224); assert.equal(a[217], -2);
  assert.equal(a.filter(x => Math.abs(x) > 25).length, 34); assert.equal(a.filter(x => Math.abs(x) > 30).length, 16);
  assert.deepEqual(T.NC, [24, 23, 17, -5, -5, -6, -7, -8, -8, -8, -9, -9, -9, -10]);
});
test("a new career's districts are as lopsided as the real ones, in every state", () => {
  for (const [st, sd] of [["NC", 5], ["OH", 12]]) { const g = start(st, sd), L = J(g, "G.USH.map(m=>[m.st,m.dl])"), T = J(g, "PVIH");
    const far = L.filter(x => Math.abs(x[1]) > 51).length; assert.ok(far >= 28 && far <= 42, "won by more than 51: " + far);
    for (const s in T) { const d = L.filter(x => x[0] === s).map(x => x[1]); if (d.length < 5) continue; assert.ok(Math.max(...d) <= Math.max(2 * T[s][0], 0) + 1.6, s + " top " + Math.max(...d)); assert.ok(Math.min(...d) >= Math.min(2 * T[s][T[s].length - 1], 0) - 1.6, s + " bottom " + Math.min(...d)); } }
});
test("a career begun before this keeps its districts and its elections", () => {
  const g = start("NC", 5); g.run("delete G.hd"); const b = J(g, "G.USH.map(m=>m.dl)"), t = g.run("saveText()"); g.run(`loadText(${JSON.stringify(t)})`);
  assert.deepEqual(J(g, "G.USH.map(m=>m.dl)"), b); assert.equal(g.run('congTide("USH",2030)'), 0); assert.ok(!g.run("G.hd"));
});
test("the country moves elections to Congress: a midterm costs the President's party, within limits, with nothing drawn from the random stream", () => {
  const g = start("NC", 5), r0 = g.run("R"); g.run("G.n.mood=0;G.n.u=4");
  const avg = (pp, mid) => { g.run(`G.n.pp="${pp}"`); let s = 0, n = 0; for (let salt = 1; salt <= 40; salt++) { g.run(`G.sx.ps=${salt * 31}`); const v = g.run(`congTide("USH",${mid ? 2030 : 2032})`); assert.ok(Math.abs(v) <= 5); s += v; n++; } return s / n; };
  assert.ok(avg("R", 1) > 1.2 && avg("D", 1) < -1.2, "midterm"); assert.ok(Math.abs(avg("R", 0)) < .6, "presidential year");
  for (const m of [-3, 3]) { g.run(`G.n.mood=${m}`); assert.ok(Math.abs(g.run('congTide("USH",2032)') + (g.run("G.n.pp") === "D" ? 1 : -1) * m * 3.5) <= 5.01); }
  assert.equal(g.run('congTide("SH",2030)'), 0); assert.equal(g.run("R"), r0);
});
