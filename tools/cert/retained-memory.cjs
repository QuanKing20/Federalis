"use strict";
// Separate from timing and peak-RSS certification: forced GC is intentionally excluded from
// that benchmark. Match the baseline career, compare retained heap after two full collections,
// and report serialized career size, RSS and heap at each 30-quarter checkpoint.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  cp = require("node:child_process");
const MIB = 1024 * 1024,
  QUARTERS = [30, 60, 90, 120];
function compareRetained(base, current) {
  for (const [name, samples] of [
    ["base", base],
    ["current", current],
  ]) {
    assert.ok(
      Array.isArray(samples) && samples.length === QUARTERS.length,
      name + " incomplete",
    );
    for (let i = 0; i < QUARTERS.length; i++) {
      const r = samples[i];
      assert.equal(r.q, QUARTERS[i], name + " checkpoint order");
      for (const k of ["bytes", "heapUsed", "rss"])
        assert.ok(
          Number.isSafeInteger(r[k]) && r[k] > 0,
          name + " invalid " + k,
        );
      assert.match(r.hash, /^[a-f0-9]{64}$/, name + " invalid checkpoint hash");
    }
  }
  const checkpoints = base.map((a, i) => {
    const b = current[i],
      excess = b.heapUsed - a.heapUsed;
    return {
      q: a.q,
      base: a,
      current: b,
      excess,
      ratio: b.heapUsed / a.heapUsed,
      flag: b.heapUsed > a.heapUsed * 1.1 && excess > 8 * MIB,
    };
  });
  const sustained = checkpoints.some(
    (r, i) => i > 0 && r.flag && checkpoints[i - 1].flag,
  );
  const final = checkpoints.at(-1),
    catastrophic = final.ratio > 1.25 && final.excess > 32 * MIB;
  return {
    checkpoints,
    sustained,
    catastrophic,
    pass: !sustained && !catastrophic,
  };
}
function run(base, current, output) {
  assert.ok(
    base && current && output,
    "usage: retained-memory.cjs <base> <candidate> <receipt>",
  );
  const receipt = {
      node: process.version,
      platform: process.platform,
      cases: [],
    },
    endurance = path.join(__dirname, "retained-career.cjs");
  for (const st of ["OH", "TX"])
    for (const resume of [false, true]) {
      const pair = { st, resume };
      for (const key of resume ? ["base", "current"] : ["current", "base"]) {
        pair[key] = JSON.parse(
          cp.execFileSync(
            process.execPath,
            [
              "--expose-gc",
              endurance,
              "--retained-child",
              key === "base" ? base : current,
              st,
              String(resume),
            ],
            { encoding: "utf8", timeout: 240000 },
          ),
        );
        assert.equal(pair[key].st, st);
        assert.equal(pair[key].resume, resume);
        assert.deepEqual(
          pair[key].restored,
          resume ? QUARTERS : [],
          "missing reload",
        );
        assert.equal(
          pair[key].hash,
          pair[key].retained.at(-1).hash,
          "terminal save changed",
        );
        const prior = receipt.cases.find((x) => x.st === st);
        if (prior) {
          assert.equal(
            pair[key].hash,
            prior[key].hash,
            "retained-memory diagnostic continuation differed",
          );
          assert.deepEqual(
            pair[key].retained.map((x) => x.hash),
            prior[key].retained.map((x) => x.hash),
            "retained-memory diagnostic checkpoint diverged",
          );
        }
      }
      pair.result = compareRetained(pair.base.retained, pair.current.retained);
      receipt.cases.push(pair);
      fs.writeFileSync(output, JSON.stringify(receipt, null, 2));
      console.log(
        st,
        resume,
        pair.result.checkpoints.map((r) => ({
          q: r.q,
          heapDeltaMiB: r.excess / MIB,
          ratio: r.ratio,
        })),
        pair.result.pass,
      );
    }
  assert.ok(
    receipt.cases.every((c) => c.result.pass),
    "sustained or catastrophic retained-heap regression",
  );
}
if (require.main === module) run(...process.argv.slice(2));
module.exports = { compareRetained };
