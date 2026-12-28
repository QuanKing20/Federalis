"use strict";
// The packaged game must load every script, style, picture and font through the launcher, and the creator must show no placeholder portraits.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path");
test("the shipped desktop build loads everything in a real browser", { timeout: 240000 }, async t => {
  try { require("playwright"); } catch (e) { return t.skip("Playwright not installed"); }
  const problems = await require("../tools/qa/check-zip.js").checkDir(path.join(__dirname, "..", "desktop-preview"), { log() {} });
  assert.deepEqual(problems, []);
});
