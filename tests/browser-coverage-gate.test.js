"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const {
  discover,
  verify,
  BROWSER,
} = require("../tools/ci/browser-coverage.cjs");
function tap(names, overrides = {}) {
  const counts = {
    tests: names.length,
    pass: names.length,
    fail: 0,
    skipped: 0,
    cancelled: 0,
    todo: 0,
    ...overrides,
  };
  return [
    "TAP version 13",
    ...names.map((n, i) => "ok " + (i + 1) + " - " + n),
    ...Object.entries(counts).map(([k, v]) => "# " + k + " " + v),
  ].join("\n");
}
test("browser discovery covers both conditional loading styles", () => {
  const files = discover();
  assert(files.includes("tests/town-hall-tile.test.js"));
  assert(files.includes("tests/presidential-experience.test.js"));
  assert.equal(new Set(BROWSER).size, BROWSER.length);
});
test("require all named results and allow additional passing tests", () => {
  assert.equal(
    verify(tap([...BROWSER, "new test"]), BROWSER).recovered,
    BROWSER.length,
  );
  assert.throws(
    () => verify(tap([...BROWSER.slice(1), "unrelated"]), BROWSER),
    /Missing or duplicated/,
  );
  assert.throws(
    () => verify(tap([...BROWSER, BROWSER[0]]), BROWSER),
    /Missing or duplicated/,
  );
});
test("skips, cancellations, failures and incomplete output fail the check", () => {
  for (const key of ["skipped", "cancelled", "todo", "fail"])
    assert.throws(
      () => verify(tap(BROWSER, { [key]: 1 }), BROWSER),
      /Incomplete/,
    );
  const data = tap(BROWSER);
  for (const bad of [
    data.replace(/^ok 1 .*$/m, ""),
    data.replace("ok 1 ", "not ok 1 "),
    data.replace(/# pass .*/, ""),
    data + "\n# tests 1",
    data + "\nBail out!",
  ]) {
    assert.throws(() => verify(bad, BROWSER));
  }
});
