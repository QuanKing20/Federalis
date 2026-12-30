"use strict";
// Elections during a race: no picture lies under the timeline, and the table of what helps and hurts has room for its words.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
nodeTest("a race: nothing is drawn behind the timeline, and the table of what moves the vote is wide enough", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const { openLauncher } = require("./helpers/launcher"), g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200);
    for (const k of ["seat", "pres"]) {
      const ph = await p.evaluate(k => { newGame({ st: "PA", pt: "D", sd: 7, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); G.intro = 0; MN.on = 0;
        if (k === "pres") { setExec("gov", G.me, "x"); G.me.tm = 1; G.off = 1; syncSeat(); }
        const step = () => { if (G.en) enClose(); G.mm = []; tick(1); }; for (let i = 0; i < 4; i++) step(); if (k === "pres") { G.cash = 9000; cdAsk("pres"); cdFile("pres"); }
        for (let n = 0; G.camp && G.camp.ph !== "gen" && n < 9; n++) { if (k === "pres") G.camp.hop.D = [G.me]; step(); } G.mm = []; G.en = null; QREP = null; tab = "Elections"; render(); return G.camp && G.camp.k + G.camp.ph; }, k);
      assert.equal(ph, k + "gen");
      for (const [w, h] of [[1706, 919], [1138, 613], [778, 745]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(350);
        const r = await p.evaluate(() => { const s = [...document.querySelectorAll("#main-content details>summary")].find(x => /polls and what moves/.test(x.textContent)); if (s) s.parentElement.open = true; const f = document.querySelector(".rk-forces"); return { bg: getComputedStyle(document.querySelector("#main-content")).backgroundImage, phase: !!document.querySelector(".rk-phase"), f: f && f.getBoundingClientRect().width }; });
        assert.ok(r.phase); assert.equal(r.bg, "none", `${k} ${w}`); if (k === "seat") assert.ok(r.f >= 500, `${w}: the table is ${r.f} wide`); }
    }
  } finally { await b.close(); await g.close(); }
});
