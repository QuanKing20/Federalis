// The "Why you lost" chart on a front page stands beside the story's portrait and never runs behind it.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
nodeTest("the election chart and the portrait never overlap on the front page", { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, async () => {
  const G0 = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30891, desktop: true }); await G0.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(G0.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, nm: "Dana Whitfield", start: "office", age: 40, se: "up", ix: -40, bg: "teacher", pri: ["edu", "hlt"] }); G.intro = 0; setRun("seat");
      for (let i = 0; i < 12 && !(G.ms || []).some(m => /^lost/.test(m.k)); i++) { G.inbox = []; tick(1); } if (G.en) G.en.seen = 1; G.mm = []; QREP = null; tab = "News"; render(); });
    await p.waitForSelector(".pd-body .press-why", { state: "attached" }); await p.waitForSelector(".pd-body figure.pd-face", { state: "attached" });
    for (const [w, h] of [[1440, 900], [1557, 1490], [1038, 993], [960, 600]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const a = document.querySelector(".pd-body .press-why").getBoundingClientRect(), f = document.querySelector(".pd-body figure.pd-face").getBoundingClientRect(); return { a: [a.left, a.top, a.right, a.bottom], f: [f.left, f.top, f.right, f.bottom], over: a.left < f.right && f.left < a.right && a.top < f.bottom && f.top < a.bottom, w: a.width }; });
      assert.equal(r.over, false, w + " " + JSON.stringify(r)); assert.ok(r.w >= 260, "wide enough to read at " + w + ": " + r.w);
    }
  } finally { await b.close(); G0.server.close(); if (G0.server.closeAllConnections) G0.server.closeAllConnections(); }
});
