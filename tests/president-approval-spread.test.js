"use strict";
// A President's job approval moves as far as real ones do (docs/research/presidential-reelection.md), and only through what happened.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const game = off => { const g = load(); g.run(`render=()=>{};MN.on=0;newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:50});G.intro=0;G.pub=[];G.off=${off}`); return g; };
test("the same news moves a President's approval much further than a governor's or a legislator's", () => {
  for (const off of [0, 1, 4]) { const g = game(off); g.run('pub("law",-4,"a bad law")'); assert.equal(g.run("appr()"), 46, "office " + off); }
  const g = game(2); g.run('pub("law",-4,"a bad law")'); assert.equal(g.run("appr()"), 36);
});
test("with no news a President stands at 50, and entries from before the presidency keep their size", () => {
  const g = game(1); g.run('pub("law",4,"a good law");G.off=2'); assert.equal(g.run("appr()"), 54);
  assert.equal(game(2).run("appr()"), 50);
});
test("an ethics case counts the same for whoever committed it", () => {
  const s = off => { const g = game(off); g.run('pub("ethics",-3,"a finding")'); return g.run("ethicsStanding()"); };
  assert.equal(s(1), -3); assert.ok(Math.abs(s(2) + 3) < .01, "" + s(2));
});
test("two years of a deep slump leave a President near the lowest real standing, and a boom near the highest", () => {
  const run = m => { const g = game(2); return g.run(`(()=>{for(let i=0;i<8;i++){G.n.q++;G.n.mood=${m};econAppr()}return appr()})()`); };
  const lo = run(-2), hi = run(2); assert.ok(lo >= 18 && lo <= 40, "slump " + lo); assert.ok(hi >= 60 && hi <= 82, "boom " + hi);
});
