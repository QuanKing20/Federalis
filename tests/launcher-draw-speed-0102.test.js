"use strict";
// 2027-01-02: the drawn places made every draw three to four times slower (Office 200 ms against 48). Causes: the browser tried the style rules of all pages on each page, a page was measured
// before its place stood, one picture length changed after every draw, and the map's coast was laid out again each time. Each of these is held here, with the time itself as the last check.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* the style sheet is still read */ }
nodeTest("no rule of a drawn place looks inside the whole page before it applies", () => {
  const s = fs.readFileSync(path.join(root, "desktop-preview/src/back.css"), "utf8");
  assert.doesNotMatch(s, /\.bk-on:has\(/); assert.equal((s.match(/^@media all\{\/\* \w+ \*\/$/gm) || []).length, new Set(s.match(/data-screen="\w+"/g)).size, "one block to a page");
});
nodeTest("drawing a page with its place costs little more than without it", { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, async () => {
  const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs"), Q = require("../tools/qa/screens/lib.js");
  const game = start(path.join(root, "desktop-preview"), { testPort: 30871, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await b.newContext({ viewport: { width: 1138, height: 613 } })).newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto("http://127.0.0.1:30871/index.html"); await p.waitForTimeout(1000); await Q.career(p, "legislator"); await Q.adv(p, 3);
    const pages = await p.evaluate(() => Object.keys(BK_AT)), got = [];
    const measure = t => p.evaluate(async t => {
      const wait = n => new Promise(r => setTimeout(r, n)), best = async () => { let m = 1e9; for (let i = 0; i < 9; i++) { const a = performance.now(); render(); await 0; void document.body.offsetHeight; m = Math.min(m, performance.now() - a); await wait(25); } return m; };
      G.mm = []; QREP = null; tab = t; render(); await wait(500); render(); await wait(60);
      const on = bkBlocks.filter(x => x[1].media.mediaText === "all").map(x => x[0]).join();
      render(); const early = !!document.querySelector("#main-content>.bk");  await wait(60); const placed = !!document.querySelector("#main-content>.bk"); // the observer has not run yet here: the place came in with the draw
      const withIt = await best(), a = BK_AT[t], k = bkBlocks.find(x => x[0] === t); delete BK_AT[t]; if (k) k[1].media.mediaText = "not all"; render(); await wait(200); const without = await best(); BK_AT[t] = a; if (k) k[1].media.mediaText = "all"; bkFor = null;
      return { t, on, early, placed, withIt: Math.round(withIt), without: Math.round(without), block: !!k };
    }, t);
    // a busy machine can spoil one reading, never five in a row: a slow page is read again and its best times count
    const slow = r => r.withIt > r.without * 1.8 + 15;
    for (const t of pages) { let r = await measure(t); for (let i = 0; i < 4 && slow(r); i++) { await p.waitForTimeout(1500); const q = await measure(t); r = { ...r, withIt: Math.min(r.withIt, q.withIt), without: Math.min(r.without, q.without) }; } got.push(r); }
    console.log(got.map(r => `${r.t} ${r.withIt}/${r.without}`).join(" | "));
    for (const r of got) { assert.equal(r.on, r.block ? r.t : "", r.t + ": only its own rules are on"); assert.ok(r.early || !r.placed /* this career has nothing to place here now */ || /^(Stories|Laws)$/.test(r.t) /* their cards mount after the draw */, r.t + ": the place stands before the page is measured"); assert.ok(r.withIt <= r.without * 1.8 + 15, `${r.t} draws in ${r.withIt} ms with its place and ${r.without} ms without`); }
    assert.ok(got.filter(r => r.early).length >= 8, "most pages have their place at once: " + got.filter(r => r.early).map(r => r.t)); assert.deepEqual(errs, []);
  } finally { await b.close(); game.server.close(); }
});
