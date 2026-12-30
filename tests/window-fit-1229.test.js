"use strict";
// Windows under 900 px wide (window-fit.css): the list on People starts high enough to be a list, and a second waiting story is in view on Stories.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, f);
const { openLauncher } = require("./helpers/launcher");
const game = (p, start) => p.evaluate(start => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start }); G.intro = 0; MN.on = 0; G.mm = []; QREP = null; }, start);
const show = async (p, t) => { await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(800); };
test("People at 778x745 opens on one person with an answer in view, and the list shows four names or more when it is reached, the filters open on request, and no text is cut", async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 778, height: 745 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); await game(p, "office"); await show(p, "People");
    const look = () => p.evaluate(() => { const bar = document.querySelector(".qbar,.command-bar,.statusbar,#next"), end = innerHeight - 50, R = [...document.querySelectorAll(".r80-row")].filter(r => r.getBoundingClientRect().bottom <= end); return { rows: R.length, cut: R.filter(r => { const e = r.querySelector(".r80-gnd"); return e && e.scrollWidth > e.clientWidth + 1; }).length, filters: !!document.querySelector(".people-filters").offsetHeight }; });
    assert.ok(await p.evaluate(() => [...document.querySelectorAll(".bst .bst-c button")].filter(e => e.getBoundingClientRect().bottom <= document.querySelector("#bar").getBoundingClientRect().top).length >= 1), "an answer about the first person is in view");
    await p.evaluate(() => document.querySelector(".r80-flt").closest(".r80-bar").scrollIntoView({ block: "start" })); await p.waitForTimeout(300);
    const a = await look(); assert.ok(a.rows >= 4, "names in view: " + a.rows); assert.equal(a.cut, 0); assert.equal(a.filters, false);
    await p.locator(".r80-flt").click(); await p.waitForTimeout(200); assert.equal((await look()).filters, true, "the filters are one click away");
  } finally { await b.close(); await g.close(); }
});
test("Stories at 778x745: the first choices are in view, and one press leads from the top to a citizen's second story", async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 778, height: 745 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); await game(p, "citizen"); await show(p, "Stories");
    const r = await p.evaluate(() => { const end = innerHeight - 50, y = e => Math.round(e.getBoundingClientRect().bottom); return { rows: [...document.querySelectorAll(".sty-row")].map(y), title: y(document.querySelector(".ox-fit>.chx .chx-t,.ox-fit>.chx button")), top: Math.round(document.querySelector(".ox-fit>.chx").getBoundingClientRect().top), end }; });
    assert.ok(r.rows.length >= 2, "two stories wait"); assert.ok(r.top + 60 < r.end, "the first choices have begun: " + JSON.stringify(r));
    const link = p.locator(".sty-below"); assert.equal(await link.textContent(), "1 more story below"); assert.ok(await link.evaluate(e => e.getBoundingClientRect().bottom < 260), "said at the top"); await link.click(); await p.waitForTimeout(400);
    assert.ok(await p.evaluate(() => { const q = document.querySelectorAll(".sty-row")[1].getBoundingClientRect(); return q.top > 0 && q.bottom <= document.querySelector("#bar").getBoundingClientRect().top; }), "the second story is in view");
    await p.locator(".sty-row").nth(1).click(); await p.waitForTimeout(600);
    assert.equal(await p.evaluate(() => document.querySelectorAll(".sty-row")[1].classList.contains("on")), true, "the second story opens");
  } finally { await b.close(); await g.close(); }
});
test("Stories at 778x745: a portrait keeps its own room, and no words run over it", async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 778, height: 745 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); await game(p, "office");
    await p.evaluate(() => { setExec("gov", G.me, "defeated"); G.off = 1; syncSeat(); for (let i = 0; i < 6; i++) { G.mm = []; tick(1); if (G.en) enClose(); } G.mm = []; }); await show(p, "Stories");
    const r = await p.evaluate(() => { const c = document.querySelector(".ch67-card.has-face"), f = c && c.querySelector(".ch67-face:not(.sty-pic)"), w = c && c.querySelector(".sty-why"); if (!f || !w) return null; const im = f.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(w); return [...t.getClientRects()].filter(q => q.top < im.bottom - 2 && q.bottom > im.top + 2 && q.left < im.right - 2 && q.right > im.left + 2).length; });
    assert.notEqual(r, null, "a story with a person's portrait is open"); assert.equal(r, 0, "lines of text over the portrait: " + r);
  } finally { await b.close(); await g.close(); }
});
test("People from 1100 px up: no role breaks inside a word or leaves its column, before and after the first dealings", async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); await game(p, "office");
    for (const met of [false, true]) {
      if (met) await p.evaluate(() => { for (const m of members("SH").filter(m => !m.P).slice(0, 8)) { m.rel = 20; remember(m, "help", 12, "you helped them"); } });
      for (const [w, h] of [[1920, 1080], [1706, 919], [1440, 900], [1280, 720], [1138, 613]]) { await p.setViewportSize({ width: w, height: h }); await show(p, "People");
        const r = await p.evaluate(() => [...document.querySelectorAll(".r80-row .r80-badge")].map(e => { const t = document.createRange(); t.selectNodeContents(e); return { t: e.textContent, lines: new Set([...t.getClientRects()].map(q => Math.round(q.top))).size, over: e.getBoundingClientRect().right > e.closest(".r80-role").getBoundingClientRect().right + 1 }; }));
        const tall = await p.evaluate(() => { const r = document.querySelector(".r80-row"), y = [...r.children].filter(e => e.offsetParent).map(e => e.getBoundingClientRect()), top = Math.max(...y.map(q => q.top)), end = Math.min(...y.map(q => q.bottom)); return { h: r.offsetHeight, one: top < end }; });
        assert.ok(tall.one, w + " met " + met + ": every cell of a name stands on one line, row " + tall.h);
        assert.ok(r.some(x => x.t === "Chair, Infrastructure"), "the longest role is there"); assert.deepEqual(r.filter(x => x.lines > 1 || x.over), [], w + " met " + met); }
    }
  } finally { await b.close(); await g.close(); }
});
