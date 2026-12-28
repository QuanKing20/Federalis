// A window at 200% scaling is under 840 pixels wide (1557x1490 is 778x745). The whole design must still apply: the quarter report covers the page, it never stands beside it.
const { test: nodeTest } = require("node:test"); const assert = require("node:assert/strict"), path = require("path");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { chromium = null; }
nodeTest("launcher: in a narrow window the year report covers the page, Continue is on screen, and every page keeps its design", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30889, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 778, height: 745 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 11, ix: -40, se: "comp", nm: "Walter Haas", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    for (const t of ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"]) {
      await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(150);
      const r = await p.evaluate(() => { const m = document.querySelector("#main-content"), b = m.getBoundingClientRect(); return { side: document.documentElement.scrollWidth - innerWidth, main: b.width / innerWidth, own: m.scrollWidth - m.clientWidth }; });
      assert.ok(r.side <= 0 && r.own <= 2 && r.main > .85, t + " fits the window: " + JSON.stringify(r));
    }
    await p.evaluate(() => { tab = "Courts"; render(); }); await p.locator("button", { hasText: "Advance a year" }).first().click(); await p.waitForSelector("#qr-ok");
    for (const [w, h] of [[839, 800], [778, 745], [700, 745], [1038, 993], [1557, 1490], [778, 745]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
      const v = await p.evaluate(() => { const q = document.querySelector(".qr-back"), b = q.getBoundingClientRect(), k = document.querySelector("#qr-ok").getBoundingClientRect(), m = document.querySelector("#main-content").getBoundingClientRect(), o = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); return { pos: getComputedStyle(q).position, left: b.left, wide: b.width - innerWidth, main: m.width / innerWidth, on: !!o && !!o.closest("#qr-ok") && k.bottom <= innerHeight }; });
      assert.deepEqual({ pos: v.pos, left: v.left, wide: Math.round(v.wide), on: v.on }, { pos: "fixed", left: 0, wide: 0, on: true }, `${w}x${h}`); assert.ok(v.main > .8, `${w}: the page behind keeps its width ${v.main}`);
    }
    await p.locator("#qr-ok").click(); assert.equal(await p.evaluate(() => !!document.querySelector(".qr-back")), false);
    assert.deepEqual(faults, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
