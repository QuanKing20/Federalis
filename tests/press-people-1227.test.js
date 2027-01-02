"use strict";
// Press: the newspaper views are newsprint with dark ink, the dark Poll Watch view is untouched, and the coverage matrix sits below the paper's stories. People: the trust meter spans the card.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
const test = (n, f) => nodeTest(n, { skip: SKIP, timeout: 240000 }, f);
async function open(browser) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href + "?plain=1"); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 8; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); });
  return p;
}
const lum = c => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
test("Press: the front page is newsprint with dark ink; the coverage matrix is below the stories; Poll Watch keeps the dark view", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "News"; render(); }); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const A = document.querySelector("section.mp-A"), spread = A.querySelector(".mp-spread"), cov = A.querySelector(".cp-press"), h = A.querySelector(".mp-lead h1,.mp-lead h2,.mp-lead h3"); return { paper: !!spread, bg: getComputedStyle(A).backgroundImage + " " + getComputedStyle(A).backgroundColor, ink: h ? getComputedStyle(h).color : "", spreadTop: spread.getBoundingClientRect().top, covTop: cov ? cov.getBoundingClientRect().top : null, fs: h ? parseFloat(getComputedStyle(h).fontSize) : 0 }; });
    assert.ok(r.paper, "newspaper view has a spread");
    assert.ok(lum(r.bg.match(/rgb\([^)]*\)/)[0]) > 0.8, "newsprint is light: " + r.bg);
    assert.ok(lum(r.ink) < 0.2, "headline ink is dark: " + r.ink);
    assert.ok(r.fs >= 40, "lead headline is large, got " + r.fs);
    assert.ok(r.covTop != null && r.covTop > r.spreadTop, "coverage matrix is below the stories");
    const sel = await p.evaluate(() => [...document.querySelectorAll("section.mp-A .mp-nav>nav,section.mp-A .mp-nav>div,section.mp-A .mp-filter")].map(g => { const on = g.querySelector('button[aria-pressed="true"]'), off = g.querySelector('button[aria-pressed="false"]'); const c = e => { const x = getComputedStyle(e); return { bg: x.backgroundColor, fg: x.color, bd: x.borderBottomColor + x.borderBottomWidth + x.boxShadow }; }; return { on: on && c(on), off: off && c(off), group: g.className || g.tagName }; }));
    assert.ok(sel.length >= 3, "three button groups, got " + sel.length);
    for (const g of sel) { assert.ok(g.on, "a selected button in " + g.group); assert.ok(lum(g.on.bg) < 0.2 && lum(g.on.fg) > 0.85 || /^(NAV|DIV)$/.test(g.group) && lum(g.on.bg) > 0.8 && lum(g.on.fg) < 0.2 && g.on.bg !== g.off.bg /* the open paper lies light on the dark desk */ || g.group === "mp-filter" && lum(g.on.fg) < 0.2 && g.on.bd !== g.off.bd /* the open section is underlined in red */, `selected is solid dark ink with paper text in ${g.group}: ${g.on.bg} / ${g.on.fg}`); if (g.off) assert.ok(lum(g.off.bg) > 0.85 || /^(NAV|DIV)$/.test(g.group) && lum(g.off.bg) > 0.55 && lum(g.off.fg) < 0.2 || /rgba\(0, 0, 0, 0\)/.test(g.off.bg) || (lum(g.off.bg) < .2 && lum(g.off.fg) > .7), "unselected is on paper, or a dark tab with light words beside the title: " + JSON.stringify(g)); }
    const off = await p.$('section.mp-A .mp-nav button[aria-pressed="false"]'); const before = await off.evaluate(e => getComputedStyle(e).backgroundColor); await off.hover(); await p.waitForTimeout(500); const hov = await off.evaluate(e => getComputedStyle(e).backgroundColor); assert.notEqual(hov, before, "hover is visible");
    await off.focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); const fo = await p.evaluate(() => { const e = document.activeElement, x = getComputedStyle(e); return { w: parseFloat(x.outlineWidth), st: x.outlineStyle, tag: e.tagName }; }); assert.ok(fo.st !== "none" && fo.w >= 2, "keyboard focus ring is visible: " + JSON.stringify(fo));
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
