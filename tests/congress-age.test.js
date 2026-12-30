// Congress counts age when a member is sworn in, not when the papers go in (Congressional Research Service R41946; docs/research/candidacy.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const at = (age, q) => JSON.parse(newGame("OH", "D", 11).run(`(()=>{G.me.age0=${age};G.n.q=${q};G.off=-1;const o={};for(const k of ["ush","uss","pres"]){o[k]=eligP(k)}o.need=NEXTY();o.item=legal("uss").items[0];return JSON.stringify(o)})()`));
test("someone who is 29 when filing and 30 in January may run for the Senate", () => {
  // age 28 in 2027 is 29 in 2028, the election year, and 30 when sworn in in January 2029
  const r = at(28, 4); assert.equal(r.need, 2028); assert.equal(r.uss, ""); assert.equal(r.item.t, "Age 30 when sworn in (the law asks for 30)"); assert.equal(r.item.ok, true); assert.match(r.pres, /must be 35/);
});
test("someone who would still be 29 when sworn in may not, and is told which January counts", () => {
  const r = at(27, 4); assert.match(r.uss, /30 by the time you would be sworn in \(January 2029\)/); assert.equal(r.item.ok, false); assert.equal(r.ush, "");
});
test("the House works the same way at 25", () => { assert.equal(at(23, 4).ush, ""); assert.match(at(22, 4).ush, /25 by the time/); });
