"use strict";
// Accuracy gate: no painted scene ships without a recorded comparison with the real place (or a stated reason it is generic).
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const dir = path.join(__dirname, "..", "desktop-preview", "assets", "scenes");
const manifest = vm.runInNewContext(fs.readFileSync(path.join(dir, "index.js"), "utf8") + ";SCENE_PAINT");
const led = JSON.parse(fs.readFileSync(path.join(dir, "accuracy.json"), "utf8"));
const OK = ["matches", "simplified", "generic", "repaint-queued"];
test("every painted scene has an accuracy entry, and no entry is for a scene that is gone", () => {
  const keys = Object.keys(manifest).sort(), have = Object.keys(led.scenes).sort();
  assert.deepStrictEqual(have, keys);
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".webp")).map(f => f.replace(/\.webp$/, "")).sort();
  assert.deepStrictEqual(files, keys, "a scene file is missing from the manifest, or the other way round");
});
test("each entry names what it was compared with, with links, what matches and what does not", () => {
  for (const [k, e] of Object.entries(led.scenes)) {
    assert.ok(OK.includes(e.status), k + ": status " + e.status);
    assert.ok(typeof e.real === "string" && e.real.length > 3, k + ": real place missing");
    assert.ok(Array.isArray(e.matches) && e.matches.length > 0, k + ": what matches is empty");
    assert.ok(Array.isArray(e.gaps) && e.gaps.length > 0, k + ": gaps (what does not match) is empty; write 'none found' only after a comparison");
    assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(e.checked), k + ": check date");
    if (e.status === "generic") assert.ok(e.reason && e.reason.length > 20, k + ": generic scenes need a reason");
    else { assert.ok(Array.isArray(e.links) && e.links.length > 0, k + ": links to the real place are required"); for (const l of e.links) assert.ok(/^https:\/\/[^ ]+\.[^ ]+/.test(l), k + ": bad link " + l); }
    if (e.status === "repaint-queued") assert.ok(e.queued && e.queued.length > 5, k + ": name the repaint that replaces it");
  }
});

test("the scene manifest identifies the actual painting for each review", () => {
  const { createHash } = require("node:crypto");
  for (const [key, info] of Object.entries(manifest)) {
    assert.equal(info.file, key + ".webp", key);
    const image = fs.readFileSync(path.join(dir, info.file));
    assert.equal(info.bytes, image.length, key + " size");
    assert.equal(info.sha256, createHash("sha256").update(image).digest("hex"), key + " artwork changed");
  }
});

test("the flag has alternating six and five star rows and seven red stripes", () => {
  const { runtime, ROOT } = require("./desktop-runtime");
  const svg = runtime(ROOT)("SC.flag(0,0,190,100,false)");
  const rows = new Map();
  for (const [, y] of svg.matchAll(/M[\d.]+ ([\d.]+)L/g)) rows.set(y, (rows.get(y) || 0) + 1);
  assert.deepStrictEqual([...rows.values()], [6, 5, 6, 5, 6, 5, 6, 5, 6]);
  assert.equal([...svg.matchAll(/fill="#a8392f"/g)].length, 7);
});
