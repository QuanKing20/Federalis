"use strict";
// Records two real careers from an OLDER build (before casting) as save fixtures plus the face every person showed.
// Usage: ROOT=/path/to/older/desktop-preview node tools/casting/make-fixtures.js
const fs = require("fs"), zlib = require("zlib"), path = require("path");
const { runtime, ROOT: R0 } = require("../../tests/lib/desktop-runtime.js"), ROOT = process.env.ROOT || R0;
const FLAGS = require("./flags.js");
for (const [name, st, seed, q] of [["oh-40q", "OH", 3, 40], ["tx-80q", "TX", 5, 80]]) {
  const run = runtime(ROOT, FLAGS);
  run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt: "D", sd: seed, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`);
  for (let i = 0; i < q; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
  const faces = JSON.parse(run(`JSON.stringify(Object.fromEntries(pid75Roster().map(r=>[r[1],(pfPick(r[2])||{}).i||null])))`));
  const save = run("saveText()");
  fs.writeFileSync(path.join(__dirname, "../../tests/fixtures/casting", name + ".save.gz"), zlib.gzipSync(save, { level: 9 }));
  fs.writeFileSync(path.join(__dirname, "../../tests/fixtures/casting", name + ".faces.json"), JSON.stringify({ q, faces }));
  console.log(name, "people", Object.keys(faces).length, "save KB", (save.length / 1024) | 0);
}
