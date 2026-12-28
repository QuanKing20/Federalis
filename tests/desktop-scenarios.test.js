"use strict";
const {test} = require("node:test");
const {execFileSync} = require("node:child_process");
const {resolve} = require("node:path");
const {readdirSync} = require("node:fs");
const assert = require("node:assert/strict");
const cwd = resolve(__dirname, "..");
const folder = resolve(cwd, "candidate-qa");
const scenarios = readdirSync(folder).filter(f => /^hourly-[a-z0-9-]+[.]cjs$/.test(f)).sort();
assert.ok(scenarios.length > 0);
for (const name of scenarios) {
  test(name, () => {
    const log = execFileSync(process.execPath, [resolve(folder, name), "desktop-preview"],
      {cwd, encoding: "utf8", timeout: ["hourly-letter-rotation.cjs", "hourly-review-wording.cjs", "hourly-next-election-date.cjs"].includes(name) ? 360000 : 90000, windowsHide: true});
    assert.doesNotMatch(log, /^FAIL\b/m);
  });
}
