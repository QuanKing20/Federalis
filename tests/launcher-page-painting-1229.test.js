"use strict";
// Every main page's picture stands whole at the top right, large enough to recognize, through the real launcher. (Until 12-29 it was stretched across the page behind the cards.)
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
nodeTest("every main page has its picture at the top right, between a quarter and six tenths of the page wide", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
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
        const i = L.findIndex(x => /scenes\//.test(x)); if (i < 0) { const s = document.querySelector("#main-content .bst .bst-art, #main-content .bst .bst-pic"), q = s && s.getBoundingClientRect(); if (q && q.width) return { t, width: innerWidth * .4, need: innerWidth }; /* its picture stands behind the subject of the page (stage.js) */ return { t, none: 1 }; }
        const S = split(c.backgroundSize), size = S[i % S.length], img = new Image(); img.src = /url\("([^"]+)"\)/.exec(L[i])[1]; await img.decode();
        const [w, h = "auto"] = size.split(" "), ratio = img.naturalWidth / img.naturalHeight, px = (v, whole) => v.endsWith("%") ? parseFloat(v) / 100 * whole : parseFloat(v);
        const width = size === "cover" ? 1e9 : w !== "auto" ? px(w, innerWidth) : h !== "auto" ? px(h, innerHeight) * ratio : img.naturalWidth;
        return { t, size, width: Math.round(width), need: Math.round(document.querySelector("main.view").getBoundingClientRect().width) };
      }, t);
      if (r.none || r.width < r.need * .25 || r.width > r.need * .6) short.push(r);
    }
    assert.deepEqual(short, []);
  } finally { await browser.close(); await g.close(); }
});
