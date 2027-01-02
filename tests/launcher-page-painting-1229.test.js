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
        // a page that stands in a drawn room (back.js) has its picture across the whole page, from the very top
        { const room = document.querySelector("#main-content>.bk>:is(.bk-pic,.bk-wall)"); if (room) { const q = room.getBoundingClientRect(), v = document.querySelector("main.view").getBoundingClientRect(), im = new Image(), u = /url\("([^"]+)"\)/.exec(getComputedStyle(room).backgroundImage); im.src = u ? u[1] : ""; const ok = await im.decode().then(() => im.naturalWidth >= 1800, () => false); return { t, room: ok && Math.round(q.width) >= Math.round(v.width) && Math.abs(q.top - v.top) < 2 && q.height >= 60 }; } }
        const c = getComputedStyle(document.querySelector("main.view")), split = s => s.split(/,(?![^(]*\))/).map(x => x.trim()), L = []; let d = 0, cur = "";
        for (const ch of c.backgroundImage) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { L.push(cur.trim()); cur = ""; } else cur += ch; } L.push(cur.trim());
        const i = L.findIndex(x => /scenes\//.test(x)); if (i < 0) { const B = document.querySelector("#main-content .bst"), box = e => { const q = e.getBoundingClientRect(); return { left: Math.round(q.left), top: Math.round(q.top), width: Math.round(q.width), height: Math.round(q.height), loaded: e.tagName !== "IMG" || (e.complete && e.naturalWidth > 0) }; }; if (B) { for (const im of B.querySelectorAll("img")) await im.decode().catch(() => 0); return { t, stage: box(B), main: Math.round(document.querySelector("main.view").getBoundingClientRect().width), art: [...B.querySelectorAll(".bst-art")].map(box), people: [...B.querySelectorAll(".bst-pic")].map(box) }; } return { t, none: 1 }; }
        const S = split(c.backgroundSize), size = S[i % S.length], img = new Image(); img.src = /url\("([^"]+)"\)/.exec(L[i])[1]; await img.decode();
        const [w, h = "auto"] = size.split(" "), ratio = img.naturalWidth / img.naturalHeight, px = (v, whole) => v.endsWith("%") ? parseFloat(v) / 100 * whole : parseFloat(v);
        const width = size === "cover" ? 1e9 : w !== "auto" ? px(w, innerWidth) : h !== "auto" ? px(h, innerHeight) * ratio : img.naturalWidth;
        return { t, size, width: Math.round(width), need: Math.round(document.querySelector("main.view").getBoundingClientRect().width) };
      }, t);
      if ("room" in r) { if (!r.room) short.push(r); continue; }
      if (r.stage) { // these pages open on a stage (stage.js): the picture fills the panel behind one large person, or three large people stand on it
        const S = r.stage, inside = q => q.loaded && q.left >= S.left && q.top >= S.top && q.left + q.width <= S.left + S.width && q.top + q.height <= S.top + S.height;
        const art = r.art.length === 1 && r.art[0].loaded && r.art[0].left === S.left && r.art[0].top === S.top && r.art[0].width === S.width && r.art[0].height === S.height, big = r.people.length && r.people.every(q => inside(q) && q.width >= (r.art.length ? 260 : 180) && q.height > q.width);
        if (S.width < r.main * .9 || S.top > 220 || !big || !(art || (!r.art.length && r.people.length === 3))) short.push(r); continue; }
      if (r.none || r.width < r.need * .25 || r.width > r.need * .6) short.push(r);
    }
    assert.deepEqual(short, []);
  } finally { await browser.close(); await g.close(); }
});
