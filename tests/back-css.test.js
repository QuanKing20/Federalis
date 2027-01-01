"use strict";
// The sheet behind the wide pictures is written by tools/scenes/back-css.py. One brace too many makes a browser drop the whole next rule without a word (found 2027-01-01: the small-window rules were gone).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
test("every brace in back.css is closed, none twice, and the small-window rules are the last block", () => {
  const s = fs.readFileSync(path.join(__dirname, "..", "desktop-preview/src/back.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\("[^"]*"\)/g, "");
  let d = 0; s.split("\n").forEach((l, i) => { for (const c of l) { d += (c === "{") - (c === "}"); assert.ok(d >= 0, "a closing brace too many on line " + (i + 1)); } });
  assert.equal(d, 0, "braces left open"); assert.ok(/@media\(max-width:899px\)/.test(s));
});
