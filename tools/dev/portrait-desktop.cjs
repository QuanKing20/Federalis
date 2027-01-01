"use strict";
// Source launch for developers. The distributed desktop launcher stays self-contained.
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto");
const {build, ROOT} = require("../new-portraits/build.js");
const source = path.join(ROOT,"desktop-preview");
const baseline = "5063f999b447590f834cdb903d0f4a81d5b53c8fc85d062313b0a68375cf1e9e";
const digest = crypto.createHash("sha256");
function add(file) {
  digest.update(path.relative(ROOT,file).split(path.sep).join("/")+"\0");
  digest.update(crypto.createHash("sha256").update(fs.readFileSync(file)).digest());
}
async function main() {
  // Reject stale pins even if a previous build is cached.
  const original = require(path.join(source,"tools/runtime-profile/launch.cjs"));
  original.start(source,{desktop:true,testPort:31078}).server.close();
  add(__filename);
  add(require.resolve("../new-portraits/build.js"));
  add(path.join(source,"tools/runtime-profile/launch.cjs"));
  const art = path.join(ROOT,"art/new-portraits");
  for (const file of fs.readdirSync(art,{recursive:true}).sort()) {
    if (/\.(json|webp)$/i.test(file)) add(path.join(art,file));
  }
  const cache = path.join(ROOT,".federalis-dev");
  const out = path.join(cache,digest.digest("hex").slice(0,20));
  if (!fs.existsSync(out)) {
    fs.mkdirSync(cache,{recursive:true});
    const temp = fs.mkdtempSync(path.join(cache,"stage-"));
    const result = build(temp);
    if (result.done !== 256 || result.stand !== 0) throw Error("Incomplete portrait set");
    fs.renameSync(temp,out);
  }
  const profile = path.join(out,"tools/runtime-profile");
  const args = process.argv.slice(2);
  const {receipt,server} = require(path.join(profile,"launch.cjs")).start(out,{desktop:true,testPort:31078});
  server.close();
  const images = fs.readdirSync(path.join(out,"assets/portraits-new")).filter(f=>f.endsWith(".webp"));
  if (images.length !== 1852) throw Error("Expected 1,852 finished portrait images");
  console.log(JSON.stringify({out,receipt,portraits:images.length,baseline:receipt.hash===baseline}));
  if (args.includes("--verify-baseline")) {
    if (receipt.hash !== baseline) throw Error("Development build differs from the approved baseline");
    return;
  }
  if (!args.includes("--build-only")) await require(path.join(profile,"desktop.cjs")).launch(args);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
