"use strict";
// Builds the TEST VERSION with the new portraits:  node tools/new-portraits/build.js <new empty folder>
// It copies desktop-preview, adds the finished people (art/new-portraits), and for everybody else the earlier illustrated drawing from pull request 1186.
// The regular game in desktop-preview is not changed.
const fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
const ROOT = path.join(__dirname, "../.."), ART = path.join(ROOT, "art/new-portraits");
const STAND = { commit: "117ff9fad452c3e19b234f455403ef81103ed2e3", ref: "codex/portrait-webp-v11-test", dir: "desktop-preview/assets/portraits-v11" };
const PACK = `
import sys, glob
from multiprocessing import Pool
from PIL import Image
def f(p):
    im = Image.open(p).convert("RGB"); im.load(); im.save(p, "WEBP", quality=86, method=5)
with Pool() as q: q.map(f, glob.glob(sys.argv[1] + "/*.webp"), 16)
`;
const sha = b => crypto.createHash("sha256").update(b).digest("hex"), idOf = f => f.replace(/[a-g]\.webp$/, "");
function batches() {
  const people = {};
  for (const f of fs.readdirSync(ART).filter(f => /^batch-\d+\.json$/.test(f)).sort()) Object.assign(people, JSON.parse(fs.readFileSync(path.join(ART, f), "utf8")).people);
  return people;
}
// stand: a folder with the earlier drawings, or null for none (tests use null).
function build(out, { stand } = {}) {
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw Error("The folder is not empty: " + out);
  fs.cpSync(path.join(ROOT, "desktop-preview"), out, { recursive: true, filter: f => path.basename(f) !== "launcher-log.txt" });
  const to = path.join(out, "assets/portraits-new"), people = batches(), done = Object.keys(people), has = new Set(done), standIds = new Set();
  fs.mkdirSync(to);
  if (stand) for (const f of fs.readdirSync(stand)) if (/^[a-z0-9_]+[a-g]\.webp$/.test(f) && !has.has(idOf(f))) { fs.copyFileSync(path.join(stand, f), path.join(to, f)); standIds.add(idOf(f)); }
  for (const id of done) for (const l of /^bench/.test(id) ? "defg" : "abcdefg") fs.copyFileSync(path.join(ART, "files", id + l + ".webp"), path.join(to, id + l + ".webp"));
  const all = JSON.parse(fs.readFileSync(path.join(ART, "standin-labels.json"), "utf8")), labels = {};
  for (const id of Object.keys(all)) if (standIds.has(id)) labels[id] = all[id];
  Object.assign(labels, people);
  const total = JSON.parse(fs.readFileSync(path.join(ART, "total.json"), "utf8")).people;
  fs.writeFileSync(path.join(to, "index.js"), "const NEW_PORTRAITS=" + JSON.stringify({ done, stand: [...standIds].sort(), labels, total }) + ";\n");
  const page = path.join(out, "index.html"), tag = '<script src="src/newart.js"></script>', html = fs.readFileSync(page, "utf8");
  if (html.split(tag).length !== 2) throw Error("index.html does not load src/newart.js once");
  fs.writeFileSync(page, html.replace(tag, '<script src="assets/portraits-new/index.js"></script>\n' + tag));
  const rm = path.join(out, "READ-ME.txt"), nl = /\r\n/.test(fs.readFileSync(rm, "utf8")) ? "\r\n" : "\n";
  fs.writeFileSync(rm, ["THIS IS A TEST VERSION", `It shows the new portraits: ${done.length} of ${total} people are finished, and the others show an earlier drawing until theirs is.`,
    "Close the regular game before you start this one. Both use the same saved careers, and nobody in them changes.", "", ""].join(nl) + fs.readFileSync(rm, "utf8"));
  // The launcher serves only files on its list, with their checksums.
  const prof = path.join(out, "tools/runtime-profile"), inv = JSON.parse(fs.readFileSync(path.join(prof, "inventory.json"), "utf8"));
  inv["index.html"] = sha(fs.readFileSync(page));
  for (const f of fs.readdirSync(to)) inv["assets/portraits-new/" + f] = sha(fs.readFileSync(path.join(to, f)));
  const text = JSON.stringify(Object.fromEntries(Object.keys(inv).sort().map(k => [k, inv[k]])), null, 2) + "\n", lp = path.join(prof, "launch.cjs"), l = fs.readFileSync(lp, "utf8");
  fs.writeFileSync(path.join(prof, "inventory.json"), text);
  fs.writeFileSync(lp, l.replace(/const INVENTORY_SHA="[0-9a-f]{64}"/, `const INVENTORY_SHA="${sha(text)}"`));
  return { done: done.length, stand: standIds.size, build: sha(text).slice(0, 8) };
}
function standins() {
  const git = (...a) => cp.execFileSync("git", ["-C", ROOT, ...a], { maxBuffer: 1 << 30 });
  try { git("cat-file", "-e", STAND.commit); } catch (e) { git("fetch", "origin", STAND.ref); }
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "standins-"));
  cp.execFileSync("tar", ["-x", "-C", tmp], { input: git("archive", STAND.commit, STAND.dir) });
  // They are only shown until the finished drawing arrives, so they are packed small: 72 MB becomes 24 MB.
  cp.execFileSync("python3", ["-I", "-c", PACK, path.join(tmp, STAND.dir)], { stdio: "inherit" });
  return path.join(tmp, STAND.dir);
}
if (require.main === module) {
  const out = process.argv[2]; if (!out) { console.error("usage: node tools/new-portraits/build.js <new empty folder>"); process.exit(2); }
  const made = build(path.resolve(out), { stand: standins() });
  // The regular zips carry Node, so the game starts on a PC without it. A build without it must fail here, not on the player's PC.
  require("../qa/fetch-node.js").fetchNode(path.resolve(out)).then(() => console.log(made), e => { console.error("Node was not added, do not send this build: " + e.message); process.exit(1); });
}
module.exports = { build, batches, ROOT };
