"use strict";
// Screenshots of the casting result: a state chamber and Congress.  node tools/casting/shots.js <outdir>
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const out = process.argv[2] || "/tmp/casting-shots", b = await chromium.launch();
  for (const [name, st, cong] of [["state-OH", "OH", 0], ["congress-OH", "OH", 1]]) {
    const p = await b.newPage({ viewport: { width: 1440, height: 1700 }, deviceScaleFactor: 1 });
    await p.goto("file://" + path.join(__dirname, "..", "..", "desktop-preview", "index.html") + "?pid75=1&ch80=1&ch92=1&ch102=1&ch57cat=1"); await p.waitForTimeout(500);
    await p.evaluate(({ st, cong }) => {
      startFresh(); newGame({ st, pt: "D", sd: 2, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" }); G.intro = 0; MN.on = 0; G.inbox = [];
      if (cong) { const me = G.leg.find(m => m.P); G.USH[0] = me; G.off = 4; pid75Sync("shot"); }
      for (let i = 0; i < 6; i++) { try { G.mm = []; if (G.en) enClose(); G.inbox = []; tick(1); } catch (e) {} }
    }, { st, cong });
    for (const t of ["Legislature", "People"]) {
      await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(out, `${name}-${t}.png`) });
    }
    await p.close();
  }
  await b.close();
})();
