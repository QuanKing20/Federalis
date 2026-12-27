"use strict";
// Press: the newspaper views are newsprint with dark ink, the dark Poll Watch view is untouched, and the coverage matrix sits below the paper's stories. People: the trust meter spans the card.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
const test = (n, f) => nodeTest(n, { skip: SKIP, timeout: 240000 }, f);
async function open(browser) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 8; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); });
  return p;
}
const lum = c => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
test("Press: the front page is newsprint with dark ink; the coverage matrix is below the stories; Poll Watch keeps the dark view", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "News"; render(); }); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const A = document.querySelector("section.mp-A"), spread = A.querySelector(".mp-spread"), cov = A.querySelector(".cp-press"), h = A.querySelector(".mp-lead h1,.mp-lead h2,.mp-lead h3"); return { paper: !!spread, bg: getComputedStyle(A).backgroundImage, ink: h ? getComputedStyle(h).color : "", spreadTop: spread.getBoundingClientRect().top, covTop: cov ? cov.getBoundingClientRect().top : null, fs: h ? parseFloat(getComputedStyle(h).fontSize) : 0 }; });
    assert.ok(r.paper, "newspaper view has a spread");
    assert.ok(lum(r.bg.match(/rgb\([^)]*\)/)[0]) > 0.8, "newsprint is light: " + r.bg);
    assert.ok(lum(r.ink) < 0.2, "headline ink is dark: " + r.ink);
    assert.ok(r.fs >= 40, "lead headline is large, got " + r.fs);
    assert.ok(r.covTop != null && r.covTop > r.spreadTop, "coverage matrix is below the stories");
    await p.click('.mp-nav >> text="Poll Watch"'); await p.waitForTimeout(500);
    const d = await p.evaluate(() => { const A = document.querySelector("section.mp-A"); return { spread: !!A.querySelector(".mp-spread"), bg: getComputedStyle(A).backgroundImage + " " + getComputedStyle(A).backgroundColor }; });
    assert.equal(d.spread, false, "Poll Watch has no newspaper spread");
    assert.ok(!/243, 237, 222/.test(d.bg), "Poll Watch is not on newsprint: " + d.bg);
  } finally { await browser.close(); }
});
test("People: every card's trust meter spans the card and sits under the role", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "People"; render(); }); await p.waitForTimeout(400);
    const r = await p.evaluate(() => [...document.querySelectorAll(".person-card")].slice(0, 12).map(c => { const m = c.querySelector(".rb2").getBoundingClientRect(), k = c.getBoundingClientRect(); return { w: m.width, cw: k.width, h: m.height }; }));
    assert.ok(r.length >= 8, "cards shown: " + r.length);
    for (const x of r) { assert.ok(x.w >= x.cw * 0.7, `meter ${x.w} spans card ${x.cw}`); assert.ok(x.h >= 9, "meter is tall enough to read, " + x.h); }
  } finally { await browser.close(); }
});
