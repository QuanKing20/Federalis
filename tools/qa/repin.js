"use strict";
// Re-pins desktop-preview/tools/runtime-profile/inventory.json (sha256 of every shipped file) and INVENTORY_SHA in launch.cjs.
// Run after changing, adding or removing any shipped file under desktop-preview/ that the inventory lists.  node tools/qa/repin.js [file ...]  (extra files to add)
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
// Guard: a file the page asks for, or any file under src/ or assets/, that is not in the inventory would be a 404 in the launcher. Fail loudly instead of shipping that.
{
  const walk = (d, base) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name)).split(path.sep).join("/")]);
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8"), asked = [...html.matchAll(/(?:src|href)="((?:src|assets)\/[^"?#]+)/g)].map(m => m[1]);
  const missing = [...new Set([...asked, ...walk(path.join(root, "src"), root), ...walk(path.join(root, "assets"), root)])].filter(f => !(f in out) && f !== "assets/scenes/accuracy.json");
  if (missing.length) { console.error("repin FAILED: not in the inventory (the launcher would answer 404). Run: node tools/qa/repin.js " + missing.join(" ") + "\n  " + missing.slice(0, 30).join("\n  ")); process.exit(1); }
}
