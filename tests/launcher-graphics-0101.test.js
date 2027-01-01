"use strict";
// Faults found while the ten worst pages were redrawn (2027-01-01), each kept from coming back: a page wider than its window, cards cut by the bottom bar, paper over the first-day Office, and words lost under a folder.
const { test } = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs"), skip = chromium ? false : "playwright is not installed";
test("redrawn pages fit their window, and nothing that can be pressed is hidden", { skip, timeout: 300000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30893, desktop: true }); await game.listen();
  const B = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await B.newContext({ viewport: { width: 778, height: 745 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 11, ix: -40, se: "up", nm: "Walter Haas", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    const go = async (t, w, h) => { await p.setViewportSize({ width: w, height: h }); await p.evaluate(t => { G.mm = []; QREP = null; tab = t; render(); }, t); await p.waitForTimeout(700); };
    for (const t of ["Justice", "Laws", "Office", "Draft"]) { await go(t, 778, 745); const o = await p.evaluate(() => { const m = document.querySelector("#main-content"); return m.scrollWidth - m.clientWidth; }); assert.ok(o <= 2, t + " is " + o + " px wider than its page at 778x745"); }
    await go("Office", 778, 745);
    assert.equal(await p.evaluate(() => { const l = document.querySelector(".dk-list"); return l ? getComputedStyle(l, "::after").content : "none"; }), "none", "the sheet under the list has come loose and covers the page");
    await go("Draft", 1706, 919);
    const d = await p.evaluate(() => { const e = document.querySelector("section.dfstart"), b = [...e.querySelectorAll("button")].map(x => x.getBoundingClientRect()), c = e.getBoundingClientRect(), t = document.querySelector("#tx").getBoundingClientRect(); return { wide: c.width > 1100, in: b.length >= 3 && b.every(x => x.width > 60 && x.left >= c.left && x.right <= c.right && x.bottom <= c.bottom), below: t.top >= c.bottom }; });
    assert.deepEqual(d, { wide: true, in: true, below: true }, "on the first day the three starter bills lie whole above the blank bill");
    await go("Justice", 1706, 919);
    const j = await p.evaluate(() => { const B = s => document.querySelector(s).getBoundingClientRect(), f = B(".cpj-row"); return { over: [...document.querySelectorAll(".cpj-do button,.cpj-hundred p")].filter(e => e.getBoundingClientRect().height && e.matches("p") && e.getBoundingClientRect().bottom > f.top + 2).length, right: f.right <= innerWidth }; });
    assert.deepEqual(j, { over: 0, right: true }, "the count of a hundred people stays clear of the folder");
    assert.deepEqual(faults, []);
  } finally { await B.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
