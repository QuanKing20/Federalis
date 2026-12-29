"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { profileStore } = require("../candidate-qa/ch151-profiles.cjs");
function failure(code) {
  return Object.assign(Error(code), { code });
}

test("two callers share one cleanup while the browser releases its files", async () => {
  const waits = [],
    locks = ["EBUSY", "EPERM", "ENOTEMPTY", "EMFILE", "ENFILE"];
  let calls = 0;
  const store = profileStore({
    sleep: async (ms) => waits.push(ms),
    remove: async (p, opts) => {
      if (calls++ < locks.length) throw failure(locks[calls - 1]);
      await fs.promises.rm(p, opts);
    },
  });
  const dir = store.create("example");
  fs.writeFileSync(path.join(dir, "chrome_debug.log"), "fixture");
  await Promise.all([store.dispose(dir), store.dispose(dir)]);
  assert.equal(calls, 6);
  assert.deepEqual(waits, [100, 200, 300, 400, 500]);
  assert.equal(fs.existsSync(dir), false);
  await assert.rejects(store.dispose(dir), /Unexpected/);
});

test("permanent locks and non-transient errors are reported", async () => {
  for (const [code, max] of [
    ["EBUSY", 9],
    ["EACCES", 1],
  ]) {
    const delays = [];
    let calls = 0;
    const store = profileStore({
      remove: async () => {
        calls++;
        throw failure(code);
      },
      sleep: async (ms) => delays.push(ms),
    });
    const dir = store.create("locked");
    try {
      await assert.rejects(store.dispose(dir), { code });
      assert.equal(calls, max);
      assert.equal(
        delays.reduce((a, b) => a + b, 0),
        max === 9 ? 3600 : 0,
      );
      assert(fs.existsSync(dir));
    } finally {
      fs.rmdirSync(dir);
    }
  }
});

test("lookalike and unrelated browser profiles stay untouched", async () => {
  const a = profileStore(),
    b = profileStore();
  assert.throws(() => a.create("../other"), /Invalid/);
  const dir = a.create("owned");
  try {
    for (const target of [
      os.tmpdir(),
      path.join(os.tmpdir(), "ch151-example-123456"),
      dir,
    ]) {
      await assert.rejects(b.dispose(target), /Unexpected/);
    }
    assert(fs.existsSync(dir));
  } finally {
    await a.dispose(dir);
  }
});
