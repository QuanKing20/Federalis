// Builds the playable distribution: only what a player needs (index.html + src + the readme), no tests, QA material or tools.
// Usage: node tools/package.js   -> dist/Federalis/ and dist/Federalis.zip (if `zip` is installed). Open dist/Federalis/index.html.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const root = path.join(__dirname, ".."), out = path.join(root, "dist", "Federalis");
fs.rmSync(path.join(root, "dist"), { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(path.join(root, "index.html"), path.join(out, "index.html"));
fs.cpSync(path.join(root, "src"), path.join(out, "src"), { recursive: true });
if (fs.existsSync(path.join(root, "assets"))) fs.cpSync(path.join(root, "assets"), path.join(out, "assets"), { recursive: true });
fs.writeFileSync(path.join(out, "HOW_TO_PLAY.txt"), "Federalis: Political Sandbox\n\nDouble-click index.html to play. It works offline in any modern browser. Your career saves in the browser on this computer.\n");
const html = fs.readFileSync(path.join(out, "index.html"), "utf8"), missing = [...html.matchAll(/(?:src|href)="((?:src|assets)\/[^"]+)"/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(out, f)));
if (missing.length) { console.error("missing files:", missing); process.exit(1); }
try { cp.execSync("zip -qr Federalis.zip Federalis", { cwd: path.join(root, "dist") }); console.log("dist/Federalis.zip"); } catch (e) { console.log("(zip not installed; copy the dist/Federalis folder instead)"); }
console.log("playable build in dist/Federalis (" + fs.readdirSync(path.join(out, "src")).length + " source files)");
