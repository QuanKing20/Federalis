"use strict";
// Every main page's painting reaches across the whole page, through the real launcher. (The Energy painting once stopped at its own 1,024 pixels.)
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
nodeTest("the painting behind every main page covers its full width", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1706, height: 919 } })).newPage();
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    const short = [];
    for (const t of await p.evaluate(() => TABS.map(x => x[0]))) {
      const r = await p.evaluate(async t => {
        PRO = null; tab = t; render(); await new Promise(z => setTimeout(z, 350));
        const c = getComputedStyle(document.querySelector("main.view")), split = s => s.split(/,(?![^(]*\))/).map(x => x.trim()), L = []; let d = 0, cur = "";
        for (const ch of c.backgroundImage) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { L.push(cur.trim()); cur = ""; } else cur += ch; } L.push(cur.trim());
        const i = L.findIndex(x => /scenes\//.test(x)); if (i < 0) return { t, none: 1 };
        const S = split(c.backgroundSize), size = S[i % S.length], img = new Image(); img.src = /url\("([^"]+)"\)/.exec(L[i])[1]; await img.decode();
        const [w, h = "auto"] = size.split(" "), ratio = img.naturalWidth / img.naturalHeight, px = (v, whole) => v.endsWith("%") ? parseFloat(v) / 100 * whole : parseFloat(v);
        const width = size === "cover" ? 1e9 : w !== "auto" ? px(w, innerWidth) : h !== "auto" ? px(h, innerHeight) * ratio : img.naturalWidth;
        return { t, size, width: Math.round(width), need: Math.round(document.querySelector("main.view").getBoundingClientRect().width) };
      }, t);
      if (r.none || r.width < r.need) short.push(r);
    }
    assert.deepEqual(short, []);
  } finally { await browser.close(); await g.close(); }
});
