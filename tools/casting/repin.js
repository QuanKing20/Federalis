"use strict";
// Re-pins desktop-preview/tools/runtime-profile/inventory.json (sha256 of every shipped file) and INVENTORY_SHA in launch.cjs.
// Run after changing, adding or removing any shipped file under desktop-preview/ that the inventory lists.  node tools/casting/repin.js [file ...]  (extra files to add)
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, "../../desktop-preview"), sha = b => crypto.createHash("sha256").update(b).digest("hex");
const invPath = path.join(root, "tools/runtime-profile/inventory.json"), inv = JSON.parse(fs.readFileSync(invPath, "utf8"));
const sorted = Object.keys(inv).join() === Object.keys(inv).slice().sort().join();
for (const f of process.argv.slice(2)) inv[f] = "";
let changed = [];
for (const f of Object.keys(inv)) { const h = sha(fs.readFileSync(path.join(root, f))); if (inv[f] !== h) { changed.push(f); inv[f] = h; } }
const out = {}; for (const k of (sorted ? Object.keys(inv).sort() : Object.keys(inv))) out[k] = inv[k];
const text = JSON.stringify(out, null, 2) + "\n"; fs.writeFileSync(invPath, text);
const lp = path.join(root, "tools/runtime-profile/launch.cjs"); let l = fs.readFileSync(lp, "utf8");
l = l.replace(/const INVENTORY_SHA="[0-9a-f]{64}"/, `const INVENTORY_SHA="${sha(text)}"`); fs.writeFileSync(lp, l);
console.log("updated:", changed.join(", ") || "(none)", "\nINVENTORY_SHA", sha(text));
