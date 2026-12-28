"use strict";
// History: the record in numbers sits above the approval chart and the numbers are large. Geometry measured in a real browser.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
nodeTest("History: the career timeline comes first, then the record strip with large figures", { skip: SKIP, timeout: 240000 }, async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href + "?plain=1"); await p.waitForTimeout(600);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 8; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); tab = "History"; render(); });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const t = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top : null; }; const v = document.querySelector(".history-report .vrtile-v"); return { rec: t(".history-report>.c .vrtiles"), chart: t(".history-report>.cp-record"), hero: t(".history-report>header"), size: v ? parseFloat(getComputedStyle(v).fontSize) : 0, n: document.querySelectorAll(".history-report .vrtile-v").length }; });
    assert.ok(r.rec != null && r.chart != null && r.hero != null, "record strip, chart and hero all exist");
    assert.ok(r.hero < r.chart && r.chart < r.rec, `order hero ${r.hero} < timeline ${r.chart} < record ${r.rec}`);
    assert.ok(r.size >= 36, "figures are large, got " + r.size);
    assert.equal(r.n, 5);
  } finally { await browser.close(); }
});
