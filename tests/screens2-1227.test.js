"use strict";
// Laws leads with the rules in force; Stories shows closed cases side by side under a large lead case. Geometry is measured in a real browser.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
const test = (n, f) => nodeTest(n, { skip: SKIP, timeout: 240000 }, f);
const URL_ = pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href + "?plain=1";
async function page(browser) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(URL_); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 16; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); });
  return p;
}
const go = async (p, t) => { await p.evaluate(t => { tab = t; PRO = null; render(); }, t); await p.waitForTimeout(400); };
test("Laws: the rules in force come before the activity chart and the lawbook", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await page(browser); await go(p, "Laws");
    const r = await p.evaluate(() => { const t = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top : null; }; return { base: t(".view .law-baseline"), reg: t(".view .law-register"), head: t(".view header.scene") }; });
    assert.ok(r.base != null && r.reg != null && r.head != null, "all three blocks exist");
    assert.ok(r.head < r.base && r.base < r.reg, `order header ${r.head} < rules ${r.base} < lawbook ${r.reg}`);
    assert.ok(r.base < 400, "rules in force are in the first screen");
  } finally { await browser.close(); }
});
test("Stories: closed cases sit two to a row and the lead story painting is the page background", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await page(browser); await go(p, "Stories");
    const r = await p.evaluate(() => { const c = [...document.querySelectorAll(".view article.case.closed")].map(e => e.getBoundingClientRect()), a = document.querySelector(".view article.case:not(.closed) .case-art"); return { n: c.length, tops: c.map(x => Math.round(x.top)), lefts: c.map(x => Math.round(x.left)), bg: document.querySelector("main.view").style.getPropertyValue("--office-bg") }; });
    assert.ok(r.n >= 2, "at least two closed cases to compare, got " + r.n);
    assert.equal(r.tops[0], r.tops[1], "the first two closed cases share a row");
    assert.ok(r.lefts[1] > r.lefts[0] + 200, "and sit side by side");
    assert.ok(r.bg && /assets\/scenes\//.test(r.bg), "lead story painting is the page, got " + r.bg);
  } finally { await browser.close(); }
});
test("Executive: the cabinet is a grid of portrait cards, four to a row, each with its head's own portrait and score", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await page(browser); await go(p, "Executive");
    const r = await p.evaluate(() => { const rows = [...document.querySelectorAll(".view .graphics-cabinet .xm-card[data-ag]")], b = rows.map(e => e.getBoundingClientRect()), im = rows.map(e => { const i = e.querySelector(".xm-face img.pf") && e.querySelector(".xm-face"); return i ? i.getBoundingClientRect().width : 0; }); return { acting: rows.filter(e => /acting head/i.test(e.textContent)).length, n: rows.length, tops: b.map(x => Math.round(x.top)), lefts: b.map(x => Math.round(x.left)), faces: im, scores: rows.map(e => +(e.querySelector(".xg-perf b") || {}).textContent) }; });
    assert.ok(r.n >= 4, "cabinet rows exist, got " + r.n);
    assert.equal(new Set(r.tops.slice(0, 3)).size, 1, "beside the lieutenant governor, three departments share the first row");
    assert.ok(r.lefts[1] > r.lefts[0] + 150, "side by side");
    assert.ok(r.faces.filter(w => w >= 84).length >= r.n - r.acting, "every filled seat has a large portrait frame, got " + r.faces.join(","));
    assert.ok(r.acting <= 2, "only a few seats are run by acting heads, got " + r.acting);
    for (const s of r.scores) assert.ok(s > 0 && s <= 100, "score shown " + s);
  } finally { await browser.close(); }
});
