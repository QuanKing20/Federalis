"use strict";
// Amounts written as words mean what they say, or are refused with a reason; they never fall back to a default in silence.
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("OH", "D", 5), P = (t, fed = false) => JSON.parse(g.run(`JSON.stringify((()=>{const r=parse(${JSON.stringify(t)},h0(),${fed});return{p:r.P,bad:r.bad.map(b=>b.why)}})())`));
const same = (a, b, fed) => { const x = P(a, fed), y = P(b, fed); assert.equal(x.bad.length, 0, a + ": " + x.bad); assert.ok(x.p.length); assert.deepEqual(x.p, y.p, a + " = " + b); };
test("a share in words is the same bill as the percentage", () => {
  same("Streamline solar permitting by a third.", "Streamline solar permitting by 33.3 percent.");
  same("Shorten nuclear licensing by two-thirds.", "Shorten nuclear licensing by 66.7 percent.", true);
  same("Speed up wind permits by one quarter.", "Speed up wind permits by 25 percent.");
  for (const [w, n] of [["a third", 33.3], ["one-fifth", 20], ["a quarter", 25], ["three quarters", 75], ["a tenth", 10], ["one half", 50]]) {
    same(`Cut the sales tax by ${w}.`, `Cut the sales tax by ${n} percent.`); same(`Cut housing spending by ${w}.`, `Cut housing spending by ${n} percent.`); }
  assert.equal(P("Streamline solar permitting.").p[0].d, .3, "no amount written: the usual size, shown to the player");
});
test("fractions of a point stay points", () => {
  same("Raise the sales tax by half a point.", "Raise the sales tax by 0.5 points."); same("Raise the sales tax by a quarter point.", "Raise the sales tax by 0.25 points.");
  same("Raise the corporate tax by one and a half points.", "Raise the corporate tax by 1.5 points."); same("Raise the sales tax by three quarters of a point.", "Raise the sales tax by 0.75 points.");
});
test("an amount in words that cannot be read is refused with a reason", () => {
  for (const t of ["Streamline solar permitting by several notches.", "Streamline solar permitting by a lot.", "Raise tariffs by a quarter."]) { const r = P(t, /tariff/.test(t)); assert.equal(r.p.length, 0, t + JSON.stringify(r.p)); assert.ok(r.bad[0], t); }
});
