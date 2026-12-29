"use strict";
// The packaged game must load every script, style, picture and font through the launcher, and the creator must show no placeholder portraits.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path");
// The tool's fixed port lies in the range Linux hands out at random, so another program sometimes holds it (seen online 2026-12-28).
const freePort = () => new Promise((ok, no) => { const s = require("net").createServer(); s.once("error", no); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });
test("the shipped desktop build loads everything in a real browser", { timeout: 240000 }, async t => {
  try { require("playwright"); } catch (e) { return t.skip("Playwright not installed"); }
  const problems = await require("../tools/qa/check-zip.js").checkDir(path.join(__dirname, "..", "desktop-preview"), { log() {}, port: await freePort() });
  assert.deepEqual(problems, []);
});
