"use strict";
// Background pictures: every one is drawn after a named photograph (tools/scenes/photos.json), and the page shows it at the top right, not stretched behind the cards.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const R = path.join(__dirname, ".."), dir = path.join(R, "desktop-preview/assets/scenes"), J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const man = vm.runInNewContext(fs.readFileSync(path.join(dir, "index.js"), "utf8") + ";SCENE_PAINT"), acc = J(path.join(dir, "accuracy.json")).scenes, src = J(path.join(R, "tools/scenes/photos.json")).scenes;
nodeTest("every background picture names its photograph, its page and its rights, and the file is the one that was checked", () => {
  assert.deepEqual(Object.keys(src).sort(), Object.keys(man).sort());
  assert.deepEqual(Object.keys(require("../tools/scenes/draw.js").S).sort(), Object.keys(man).sort(), "every picture can be drawn again from code");
  assert.equal(new Set(Object.values(src).map(p => p.id)).size, Object.keys(src).length, "no photograph is used twice");
  for (const [k, p] of Object.entries(src)) {
    assert.match(p.page, new RegExp("^https://www\\.loc\\.gov/item/" + p.id + "/$"), k); assert.ok(p.title.length > 8, k + " title");
    assert.deepEqual([acc[k].links[0], acc[k].photo, acc[k].rights], [p.page, p.file, "No known restrictions on publication."], k);
    const b = fs.readFileSync(path.join(dir, k + ".webp")); assert.equal(crypto.createHash("sha256").update(b).digest("hex"), man[k].sha256, k);
    assert.deepEqual([man[k].width, man[k].height], [1600, 900], k); assert.ok(b.length < 120000, k + " is " + b.length);
  }
});
const { openLauncher } = require("./helpers/launcher");
nodeTest("on every main page the picture stands at the top right at less than the page's width, and the Office header does not draw it twice", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200);
    await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); G.intro = 0; MN.on = 0; G.mm = []; });
    for (const t of ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"]) {
      await p.evaluate(t => { tab = t; G.mm = []; QREP = null; render(); }, t); await p.waitForTimeout(350);
      const r = await p.evaluate(() => { const m = document.querySelector("main.view"), c = getComputedStyle(m), i = m.querySelector(".office-head>img.scene-paint"); return { stage: [...m.querySelectorAll(".bst .bst-pic")].some(e => e.offsetWidth > 150 && e.offsetHeight > 150 && e.querySelector("img,svg")), w: m.clientWidth, img: c.backgroundImage, size: parseFloat(c.backgroundSize.split(",").pop()), pos: c.backgroundPosition.split(",").pop().trim(), rep: c.backgroundRepeat, twice: i ? getComputedStyle(i).visibility : "hidden" }; });
      if (["Stories", "People"].includes(t)) { assert.ok(r.stage, t + ": a large person stands on the page instead of a place"); assert.equal(r.img, "none", t); continue; } // stage.js
      assert.match(r.img, /assets\/scenes\/[a-z-]+\.webp/, t + " has its picture"); assert.ok(r.size > 300 && r.size < r.w * .62, t + ": " + r.size + " of " + r.w); assert.match(r.pos, /^(?:100%|calc\(100% - 0px\)) (0|-\d+(\.\d+)?)px$/, t); assert.equal(r.twice, "hidden", t);
    }
  } finally { await b.close(); await g.close(); }
});
