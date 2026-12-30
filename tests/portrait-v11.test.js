"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const flags = require("../tools/casting/flags.js");

function setup() {
  const run = runtime(ROOT, flags);
  run('render=()=>{}; startFresh(); newGame({st:"AL",pt:"D",sd:9182,start:"office",age:40,se:"comp",app:{...NGD().app,pid:"cast071"}}); MN.on=0');
  return run;
}

test("all reviewed age frames resolve in both save orders, including the bench", () => {
  const run = setup();
  const dir = "assets/portraits-v11/";
  const files = fs.readdirSync(path.join(ROOT, dir)).sort();
  const inventory = require("../desktop-preview/tools/runtime-profile/inventory.json");
  assert.equal(files.length, 256 * 7 + 15 * 4);
  for (const file of files) {
    assert.match(file, /^[a-z0-9_]+[a-g]\.webp$/);
    assert.ok(inventory[dir + file], file);
  }
  const initial = run("JSON.stringify([G.cast.f,G.cast.old,G.pf,G.me.app.pid,R])");
  for (const ag of [0, 1]) {
    const frames = run(`(() => {
      G.cast.ag = __qaData;
      const paths = [];
      for (const e of [...PFL, ...courtPortraits.values()]) {
        const retired = PF_OUT.has(e.i) || courtRetired.has(e.i);
        for (const age of (e.bench ? [50,60,70,80] : [22,30,40,50,60,70,80])) {
          const f = e.i + pfBand(age,e), src = ppSrc(f,"D",640);
          if (retired) {
            if (src !== ppLegacySrc(f)) throw Error("Retired ID remapped: " + f);
            continue;
          }
          if (!pfThumb(e,age,48,"R").includes(src)) throw Error("Thumbnail mismatch: " + f);
          paths.push(src);
        }
      }
      return paths;
    })()`, ag);
    assert.deepEqual(Array.from(frames).sort(), files.map(f => dir + f));
    assert.equal(run('pfBand(70,pfKnown("cast071"))'), "e");
    assert.equal(run('pfBand(60,pfKnown("studio2019"))'), "f");
    assert.equal(run("JSON.stringify([G.cast.f,G.cast.old,G.pf,G.me.app.pid,R])"), initial);
  }
});

test("a missing reviewed frame tries the same person's original file first", () => {
  const run = setup();
  for (const [file, expected] of [["cast071e","assets/portraits/"], ["bench0014g","assets/judges/portraits/"]]) {
    const src = run(`(() => {
      const img = {parentNode:true, getAttribute:()=>ppSrc(__qaData,"N",80)};
      pfRecover(img);
      return img.src;
    })()`, file);
    assert.equal(src, expected + file + ".webp");
    assert.ok(fs.existsSync(path.join(ROOT, src)));
  }
});
