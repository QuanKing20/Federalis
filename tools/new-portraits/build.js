"use strict";
// Builds the TEST VERSION with the new portraits:  node tools/new-portraits/build.js <new empty folder>
// It copies desktop-preview, adds the finished people (art/new-portraits), and for everybody else the earlier illustrated drawing from pull request 1186.
// The regular game in desktop-preview is not changed.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const ROOT = path.join(__dirname, "../.."), ART = path.join(ROOT, "art/new-portraits");
const sha = b => crypto.createHash("sha256").update(b).digest("hex"), idOf = f => f.replace(/[a-g]\.webp$/, "");
function batches(field = "people") {
  const people = field === "judges" ? [] : {};
  for (const f of fs.readdirSync(ART).filter(f => /^batch-\d+\.json$/.test(f)).sort()) {
    const batch = JSON.parse(fs.readFileSync(path.join(ART, f), "utf8"));
    if (field === "judges") people.push(...(batch.judges || []));
    else Object.assign(people, batch.people);
  }
  return people;
}
// stand: a folder with the earlier drawings, or null for none (tests use null).
function build(out, { stand } = {}) {
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw Error("The folder is not empty: " + out);
  fs.cpSync(path.join(ROOT, "desktop-preview"), out, { recursive: true, filter: f => path.basename(f) !== "launcher-log.txt" });
  const to = path.join(out, "assets/portraits-new"), people = batches(), done = Object.keys(people), has = new Set(done), standIds = new Set();
  const judges = batches("judges");
  for (const id of judges) has.add(id);
  fs.mkdirSync(to);
  if (stand) for (const f of fs.readdirSync(stand)) if (/^[a-z0-9_]+[a-g]\.webp$/.test(f) && !has.has(idOf(f))) { fs.copyFileSync(path.join(stand, f), path.join(to, f)); standIds.add(idOf(f)); }
  for (const id of done) for (const l of "abcdefg") {
    const file = id + l + ".webp", revised = path.join(ART, "revisions", file);
    fs.copyFileSync(fs.existsSync(revised) ? revised : path.join(ART, "files", file), path.join(to, file));
  }
  for (const id of judges) for (const l of "defg") {
    const file = id + l + ".webp";
    fs.copyFileSync(path.join(ART, "judges", file), path.join(to, file));
  }
  const all = JSON.parse(fs.readFileSync(path.join(ART, "standin-labels.json"), "utf8")), labels = {};
  for (const id of Object.keys(all)) if (standIds.has(id)) labels[id] = all[id];
  Object.assign(labels, people);
  const total = JSON.parse(fs.readFileSync(path.join(ART, "total.json"), "utf8")).people;
  fs.writeFileSync(path.join(to, "index.js"), "const NEW_PORTRAITS=" + JSON.stringify({ done, judges, stand: [...standIds].sort(), labels, total }) + ";\n");
  const page = path.join(out, "index.html"), tag = '<script src="src/newart.js"></script>', html = fs.readFileSync(page, "utf8");
  if (html.split(tag).length !== 2) throw Error("index.html does not load src/newart.js once");
  fs.writeFileSync(page, html.replace(tag, '<script src="assets/portraits-new/index.js"></script>\n' + tag));
  const rm = path.join(out, "READ-ME.txt"), nl = /\r\n/.test(fs.readFileSync(rm, "utf8")) ? "\r\n" : "\n";
  fs.writeFileSync(rm, ["THIS IS A TEST VERSION", `It shows the new portraits: ${done.length} of ${total} people are finished on the portrait wall. All 15 active judges have four ages each.`,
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
if (require.main === module) {
  const out = process.argv[2]; if (!out) { console.error("usage: node tools/new-portraits/build.js <new empty folder>"); process.exit(2); }
  const made = build(path.resolve(out), { stand: path.join(ART, "standins") });
  // The regular zips carry Node, so the game starts on a PC without it. A build without it must fail here, not on the player's PC.
  require("../qa/fetch-node.js").fetchNode(path.resolve(out)).then(() => console.log(made), e => { console.error("Node was not added, do not send this build: " + e.message); process.exit(1); });
}
module.exports = { build, batches, ROOT };
