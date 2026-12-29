"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  { compareRetained } = require("../tools/cert/retained-memory.cjs");
const M = 1024 * 1024,
  rows = (values) =>
    values.map((v, i) => ({
      q: (i + 1) * 30,
      bytes: 2 * M + i * M,
      hash: "a".repeat(64),
      heapUsed: v * M,
      rss: (100 + 10 * i) * M,
    }));
test("matched normal career growth is not a leak", () =>
  assert.equal(
    compareRetained(rows([35, 40, 45, 50]), rows([35, 41, 45, 51])).pass,
    true,
  ));
test("isolated retained heap spike doesn't imply sustained leak", () =>
  assert.equal(
    compareRetained(rows([40, 45, 50, 55]), rows([40, 58, 51, 56])).pass,
    true,
  ));
test("two consecutive sustained relative and absolute excesses fail", () => {
  const r = compareRetained(rows([40, 45, 50, 55]), rows([40, 45, 60, 68]));
  assert.equal(r.sustained, true);
  assert.equal(r.pass, false);
});
test("large final retained heap regression fails even without previous spike", () => {
  const r = compareRetained(rows([40, 45, 50, 55]), rows([40, 45, 50, 90]));
  assert.equal(r.catastrophic, true);
  assert.equal(r.pass, false);
});
test("relative excess alone and absolute excess alone do not fail", () => {
  assert.equal(
    compareRetained(rows([10, 11, 12, 13]), rows([15, 16, 17, 18])).pass,
    true,
  );
  assert.equal(
    compareRetained(rows([100, 110, 120, 130]), rows([109, 119, 129, 139]))
      .pass,
    true,
  );
});
test("missing, reordered, and malformed inputs fail closed", () => {
  const a = rows([40, 45, 50, 55]);
  assert.throws(() => compareRetained(a, a.slice(0, 3)));
  assert.throws(() => compareRetained(a, [a[1], a[0], ...a.slice(2)]));
  assert.throws(() =>
    compareRetained(a, [{ ...a[0], heapUsed: NaN }, ...a.slice(1)]),
  );
  assert.throws(() =>
    compareRetained(a, [{ ...a[0], hash: "bad" }, ...a.slice(1)]),
  );
});
