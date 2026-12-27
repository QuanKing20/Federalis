"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { discover, verify, BROWSER, HISTORICAL } = require("../tools/ci/browser-coverage.cjs");
function tap(names, overrides = {}) {
  const counts = { tests: names.length, pass: names.length, fail: 0, skipped: 0, cancelled: 0, todo: 0, ...overrides };
  return ["TAP version 13", ...names.map((n, i) => "ok " + (i + 1) + " - " + n),
    ...Object.entries(counts).map(([k, v]) => "# " + k + " " + v)].join("\n");
}
test("actual omitted browser inventory stays discoverable and unique", () => {
  assert.equal(BROWSER.length, 74); assert.equal(new Set(BROWSER).size, 74);
  assert.equal(HISTORICAL.length, 5); assert.equal(new Set(HISTORICAL).size, 5); assert.ok(discover().length >= 34);
});
test("all 74 exact receipts are necessary even if TAP reports success", () => {
  assert.equal(verify(tap(BROWSER), BROWSER).recovered, 74);
  assert.throws(() => verify(tap([...BROWSER.slice(1), "unrelated passing assertion"]), BROWSER), /Missing or duplicated/);
  assert.throws(() => verify(tap([...BROWSER, BROWSER[0]]), BROWSER), /Missing or duplicated/);
});
test("skips, todos, cancelled tests and partial or fabricated summaries fail closed", () => {
  for (const key of ["skipped", "todo", "cancelled", "fail"]) assert.throws(() => verify(tap(BROWSER, { [key]: 1 }), BROWSER), /Incomplete/);
  assert.throws(() => verify(tap(BROWSER).replace("# skipped 0", ""), BROWSER), /Missing TAP summary/);
  assert.throws(() => verify(tap(BROWSER).replace(" - " + BROWSER[0], " - " + BROWSER[0] + " # SKIP dependency"), BROWSER), /Missing or duplicated/);
  assert.throws(() => verify(tap(BROWSER) + "\n# pass 74", BROWSER), /Multiple TAP summaries/);
});
test("historical receipt demands all five named tests with zero skips", () => {
  assert.equal(verify(tap(HISTORICAL), HISTORICAL, { exact: true }).recovered, 5);
  assert.throws(() => verify(tap([...HISTORICAL, "unrelated"]), HISTORICAL, { exact: true }), /Incomplete/);
  assert.throws(() => verify(tap([...HISTORICAL.slice(1), "unrelated"]), HISTORICAL, { exact: true }), /Missing or duplicated/);
  assert.throws(() => verify(tap(HISTORICAL).replace(" - " + HISTORICAL[0], " - " + HISTORICAL[0] + " # SKIP missing history"), HISTORICAL, { exact: true }), /Missing or duplicated/);
});
