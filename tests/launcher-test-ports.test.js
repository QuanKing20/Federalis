"use strict";
// Launcher tests that listen on a fixed port must stay below 32768. Linux hands out 32768-60999 to ordinary outgoing connections, so a browser
// connection from an earlier test can hold the port and the launcher then stops with EADDRINUSE (launcher-fit-1229 on port 47864, 2026-12-28).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
test("launcher tests listen on ports the system never gives to outgoing connections", () => {
  const seen = [];
  for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith(".test.js") && f !== path.basename(__filename))) {
    const s = fs.readFileSync(path.join(__dirname, f), "utf8"); if (!/\.listen\(\)/.test(s)) continue;
    for (const m of s.matchAll(/testPort: ?(\d+)/g)) if (+m[1]) seen.push([f, +m[1]]);
  }
  assert.ok(seen.length >= 8, `only ${seen.length} ports found`);
  assert.deepEqual(seen.filter(([, p]) => p >= 32768), []);
});
