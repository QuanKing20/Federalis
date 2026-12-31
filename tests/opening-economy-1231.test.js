"use strict";
// The wage floor a career opens on is not a new cost (2026-12-31). Counted as one, it took 2 to 6% of the nation's hospitality jobs in the first year of every career; the first quarter alone took 1.8%.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const step = `(mw,n,neutral)=>{const s=JSON.parse(JSON.stringify(G.S.OH));const i=SECT.hos,e0=s.ec.ind[i].e;if(mw)s.mw=mw(s);for(let q=0;q<n;q++)stepS(s,{...G.n,gap:0,rec:0});return s.ec.ind[i].e/e0}`;
test("low-wage industries keep their jobs at the opening wage, whatever that wage is", () => {
  const { run } = newGame("OH", "D", 20); run(`globalThis.zzS=${step}`);
  const same = run("zzS(null,8)"), up = run("zzS(s=>s.mw*1.5,8)"), down = run("zzS(s=>s.mw*.8,8)");
  assert.ok(same > .985, "unchanged floor: " + same); assert.ok(up < same - .02, "a much dearer floor costs jobs: " + up); assert.ok(down >= same, "a lower floor does not: " + down);
});
test("the first quarter of real careers starts level in hotels and restaurants", () => {
  const X = [["OH", 20], ["WA", 27], ["GA", 25], ["TX", 22], ["NY", 24], ["CA", 23]].map(([st, sd]) => { const { run } = newGame(st, "D", sd); run("tick(1)"); return run("(()=>{let a=0,b=0;for(const s of Object.values(G.S)){a+=s.pop*s.ec.ind[SECT.hos].d;b+=s.pop}return a/b})()"); });
  const m = X.reduce((a, x) => a + x, 0) / X.length; assert.ok(Math.abs(m - 1) < .012, `demand after one quarter, six careers: ${m} (it was about .97) ${X}`);
});
