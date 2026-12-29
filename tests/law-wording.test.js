// Ordinary ways of asking for a law the game already has must be understood, and mean what the words say.
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const run = newGame("PA", "R", 7).run;
const read = t => JSON.parse(run("JSON.stringify((x=>({P:x.P,bad:x.bad,warn:x.warn}))(parse(__qaData,h0())))", t));
const one = t => { const r = read(t); assert.equal(r.bad.length, 0, t + " " + JSON.stringify(r.bad)); assert.equal(r.P.length, 1, t); return r.P[0]; };
const near = (a, b, t) => assert.ok(Math.abs(a - b) < .02 * Math.abs(b) + .01, `${t}: ${a} against ${b}`);

test("police, courts and rehabilitation accept a percentage of today's budget", () => {
  const b = JSON.parse(run("JSON.stringify((h0().jx||jxInit(h0())).b)"));
  for (const [t, k, key, f] of [["Increase police funding by 10 percent", "police", "p", .1], ["Cut police funding by 20%", "police", "p", -.2], ["Increase court funding by 15 percent", "courts", "c", .15], ["Double funding for rehabilitation", "rehab", "r", 1]]) { const p = one(t); assert.equal(p.k, k); near(p.d, b[key] * f, t); }
  assert.match(read("Raise police funding to 20 percent").bad[0].why, /by 10 percent/, "a share of nothing in particular is refused, with an example");
});
test("double, triple, halve and in half mean their percentage", () => {
  assert.equal(one("Double sentences for violent crime").m, 2); assert.equal(one("Cut drug sentences in half").m, .5); assert.equal(one("Halve sentences for drug offenses").m, .5);
  near(one("Double education spending").d, run("h0().sp.edu"), "edu"); near(one("Double housing spending for 3 years").d, run("h0().sp.hou"), "hou"); assert.equal(one("Double housing spending for 3 years").len, 12);
  near(one("Cut the sales tax by half a point").d, -.5, "half a point stays half a point");
});
test("teacher raises cost the state its share of a raise for the state's real number of teachers", () => {
  // 3,231,992 teachers, average pay $74,495, states pay 48.0% of school money: NEA, Rankings and Estimates, August 2026
  near(run("TEACHPER"), 3231992 / (run("natPop()") * 1e6), "teachers for each resident"); assert.equal(run("TEACHPAY"), 74495); assert.equal(run("TEACHSH"), .48);
  for (const t of ["Pay teachers $5,000 more a year", "Give teachers a $5,000 raise", "Raise teacher pay by $5,000"]) { const p = one(t); assert.equal(p.t + p.k, "spedu"); near(p.d, 22.8, t); }
  near(one("Raise teacher pay by 5 percent").d, 16.98, "percent"); assert.ok(one("Cut teacher salaries by 5 percent").d < 0);
  assert.match(read("Raise teacher pay").bad[0].why, /\$3,000/);
});
test("a request with no size says how to give one", () => { assert.match(read("Expand Medicaid").bad[0].why, /increase healthcare spending by 5 percent/); });
