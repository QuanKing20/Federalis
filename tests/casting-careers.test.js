"use strict";
// The casting promises, checked every quarter over many careers: states, seeds, both parties, losing the seat or holding it, and long runs.
const test = require("node:test"), assert = require("node:assert/strict");
const { career } = require("../tools/casting/scan.js");
const CAREERS = [ // state, seed, party, how the player spends it, quarters
  ["OH", 2, "D", "free", 24], ["OH", 3, "D", "free", 24], ["OH", 4, "D", "free", 24], ["OH", 5, "D", "free", 24], ["OH", 3, "R", "free", 24], ["OH", 5, "R", "keep", 24],
  ["TX", 6, "R", "keep", 24], ["CA", 1, "D", "cong", 24], ["NY", 7, "R", "cong", 24], ["NH", 8, "D", "keep", 24], ["VT", 9, "R", "free", 24], ["GA", 10, "D", "cong", 48], ["GA", 12, "D", "cong", 48], ["GA", 19, "D", "cong", 48], ["GA", 20, "D", "cong", 48], ["TX", 31, "D", "cong", 48], ["OH", 12, "R", "cong", 48], ["FL", 11, "R", "keep", 48], ["OH", 5, "D", "free", 100], ["TX", 3, "R", "keep", 100], ["GA", 10, "D", "cong", 100]];
// Leaders and chairs come first (the coordinating session's decision, 2026-12-31; docs/research/portrait-casting.md, "Leaders and chairs first"): 32 men's and 32 women's paintings are kept back for them and for lifelong people.
// So this check became STRICTER for leaders and chairs: every quarter of every career here, 25 years included (it was 17 years, and 15 and a half in Georgia 10, an exception that is gone).
// And it became LOOSER for new acquaintances: they are promised a painting for 8 years, not 12, because turnover among leaders needs those paintings (in these careers the first one waits in quarter 39).
const NEW = 32;
for (const [st, seed, pt, mode, quarters] of CAREERS) test(`casting promises hold every quarter: ${st} seed ${seed} ${pt}, ${mode}, ${quarters} quarters`, () => {
  const o = career({ st, seed, pt, mode, quarters });
  assert.equal(o.errors, 0, "every quarter ran");
  assert.deepEqual(o.frontMissing.slice(0, 5), [], "every current leader, chair and successor has a painting in every quarter");
  // The library is a fixed stock and faces rest for 15 years, so new acquaintances can find it used up after 8 years; anybody who matters for good is painted for 24 years (it was 17). One in Ohio 5 waits in the last two quarters of year 25, the same as before the change.
  assert.deepEqual(o.missing.filter(x => x[0] < NEW || x[2] === "pin" && x[0] <= 96).slice(0, 5), [], "nobody the player deals with, and nobody who wrote to them, lacks a painting");
  assert.deepEqual(o.shared, [], "no shared faces"); assert.deepEqual(o.changed, [], "no changed faces"); assert.deepEqual(o.early, [], "no reuse inside 15 years of the last post, seat or part in the story, and none while they hold one"); if (quarters >= 100) assert.ok(o.reused >= 15, "paintings really were reused: " + o.reused);
  assert.ok(o.maxDealt > 25 && o.letters > 0, "people were dealt with and wrote: " + o.maxDealt + ", " + o.letters);
  if (mode !== "free") { assert.ok(o.met >= quarters / 3, "met unpainted colleagues: " + o.met); assert.deepEqual(o.metQ.filter(q => q < NEW), [], "a first meeting shows a painting on that screen, for 8 full years"); }
});
