"use strict";
// Keeps two safeguards alive: the planted mistakes in tools/qa/planted-faults.js are all noticed, and AGENTS.md still sends Codex to the project's rules.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { spawnSync } = require("node:child_process");
const ROOT = path.join(__dirname, "..");
test("every mistake planted in the shipped rules is noticed by a test", { timeout: 600000 }, () => {
  const r = spawnSync(process.execPath, ["tools/qa/planted-faults.js"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /All \d\d planted mistakes were noticed/);
});
test("Codex is sent to the project's rules, and the files it is sent to exist", () => {
  const t = fs.readFileSync(path.join(ROOT, "AGENTS.md"), "utf8");
  for (const f of ["CLAUDE.md", "docs/OWNER-DIRECTIVE.md", "tools/qa/repin.js"]) { assert.ok(t.includes(f), f); assert.ok(fs.existsSync(path.join(ROOT, f)), f); }
  assert.ok(Buffer.byteLength(t) < 32768, "Codex stops reading at 32 KB");
});
