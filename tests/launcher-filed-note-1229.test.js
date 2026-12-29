"use strict";
// A bill just filed, opened to work on: the "Filed" note takes a full line, and the next step stands beside the status with no empty row between them.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
nodeTest("the first bill's card keeps its rows together after filing", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Walter Haas", age: 45, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; PRO = null; tab = "Draft"; render(); });
    await p.locator("#tx").fill("Grant $10 million to schools over 3 years.");
    await p.locator("#main-content button", { hasText: /^\s*Analyze bill/ }).first().click();
    await p.locator("#dbtn").click(); await p.locator(".dfconf button.big").click();
    await p.locator("#main-content button", { hasText: "Work on this bill" }).first().click(); await p.waitForTimeout(500);
    for (const [width, height] of [[1440, 900], [1280, 720], [778, 745]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const c = document.querySelector("#main-content .ch70-work .focused>.bc"), b = s => { const x = c.querySelector(":scope>" + s).getBoundingClientRect(); return { l: x.left, t: x.top, w: x.width, b: x.bottom }; }; return { note: b(".bc-new"), stages: b(".stg"), step: b(".path"), status: b(".st"), what: b(".bc-what") }; });
      assert.ok(Math.abs(r.note.w - r.stages.w) <= 1, `${width}: the note is as wide as the stages, ${r.note.w} and ${r.stages.w}`);
      assert.ok(r.step.t >= r.what.b - 1 && r.step.t - r.what.b < 40, `${width}: the next step follows what the bill does, ${JSON.stringify(r)}`);
      assert.ok(r.status.l > r.step.l + 50 && Math.abs(r.status.t - r.step.t) < 30, `${width}: the status stands beside the next step, ${JSON.stringify(r)}`);
    }
  } finally { await browser.close(); await g.close(); }
});
