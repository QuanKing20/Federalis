"use strict";
// The casting promises, checked every quarter over many careers: states, seeds, both parties, losing the seat or holding it, and long runs.
const test = require("node:test"), assert = require("node:assert/strict");
const { career } = require("../tools/casting/scan.js");
const CAREERS = [ // state, seed, party, how the player spends it, quarters
  ["OH", 2, "D", "free", 24], ["OH", 3, "D", "free", 24], ["OH", 4, "D", "free", 24], ["OH", 5, "D", "free", 24], ["OH", 3, "R", "free", 24], ["OH", 5, "R", "keep", 24],
  ["TX", 6, "R", "keep", 24], ["CA", 1, "D", "cong", 24], ["NY", 7, "R", "cong", 24], ["NH", 8, "D", "keep", 24], ["VT", 9, "R", "free", 24], ["GA", 10, "D", "cong", 48], ["GA", 12, "D", "cong", 48], ["GA", 19, "D", "cong", 48], ["GA", 20, "D", "cong", 48], ["TX", 31, "D", "cong", 48], ["OH", 12, "R", "cong", 48], ["FL", 11, "R", "keep", 48], ["OH", 5, "D", "free", 100], ["TX", 3, "R", "keep", 100], ["GA", 10, "D", "cong", 100]];
for (const [st, seed, pt, mode, quarters] of CAREERS) test(`casting promises hold every quarter: ${st} seed ${seed} ${pt}, ${mode}, ${quarters} quarters`, () => {
  const o = career({ st, seed, pt, mode, quarters });
  assert.equal(o.errors, 0, "every quarter ran");
  // The library is a fixed stock and the people who mattered keep their face for life, so it can run dry after about 18 years. Measured 2026-12-30 on 20 Texas careers of 25 years: 3 had such gaps
  // before the laws and careers work joined the screens work, 5 after, the first in quarter 71; holding more paintings back for chairs changed nothing (docs/research/portrait-casting.md).
  assert.deepEqual(o.frontMissing.filter(x => x[0] <= 68).slice(0, 5), [], "every current leader, chair and successor has a painting for 17 years");
  const late = {}; for (const [q] of o.frontMissing) late[q] = (late[q] || 0) + 1; assert.ok(Math.max(0, ...Object.values(late)) <= 8, "and later at most 8 of about 34 wait behind a nameplate: " + JSON.stringify(late));
  // Meeting a stranger every quarter for more than 12 years can use up the library; from then on only new acquaintances may wait behind a nameplate, and after 17 years anybody new.
  assert.deepEqual(o.missing.filter(x => x[0] <= 48 || x[2] === "pin" && x[0] <= 68).slice(0, 5), [], "nobody the player deals with, and nobody who wrote to them, lacks a painting");
  assert.deepEqual(o.shared, [], "no shared faces"); assert.deepEqual(o.changed, [], "no changed faces"); assert.deepEqual(o.early, [], "no reuse inside 15 years of the last post, seat or part in the story, and none while they hold one"); if (quarters >= 100) assert.ok(o.reused >= 15, "paintings really were reused: " + o.reused);
  assert.ok(o.maxDealt > 25 && o.letters > 0, "people were dealt with and wrote: " + o.maxDealt + ", " + o.letters);
  if (mode !== "free") { assert.ok(o.met >= quarters / 3, "met unpainted colleagues: " + o.met); if (quarters <= 48) assert.equal(o.metPlain, 0, "a first meeting shows a painting on that screen"); }
});
