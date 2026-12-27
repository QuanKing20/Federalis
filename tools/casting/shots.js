"use strict";
// Screenshots of the casting result: a state chamber and Congress.  node tools/casting/shots.js <outdir>
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const out = process.argv[2] || "/tmp/casting-shots", root = process.argv[3] || path.join(__dirname, "..", "..", "desktop-preview"), b = await chromium.launch();
  const FLAGS = require("./flags.js"); // exactly the shipped launcher query
  for (const [name, st, cong] of [["state-OH", "OH", 0], ["congress-OH", "OH", 1]]) {
    const p = await b.newPage({ viewport: { width: +(process.env.W||1440), height: +(process.env.H||1000) }, deviceScaleFactor: 1 });
    await p.goto("file://" + path.join(root, "index.html") + (process.env.GRID ? FLAGS.replace("&ch80=1","") : FLAGS)); await p.waitForTimeout(500);
    await p.evaluate(({ st, cong }) => {
      startFresh(); newGame({ st, pt: "D", sd: 2, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" }); G.intro = 0; MN.on = 0; G.inbox = [];
      if (cong) { const me = G.leg.find(m => m.P); G.USH[0] = me; G.off = 4; pid75Sync("shot"); }
      for (let i = 0; i < 6; i++) { try { G.mm = []; if (G.en) enClose(); G.inbox = []; tick(1); } catch (e) {} }
    }, { st, cong });
    for (const t of ["Legislature", "People"]) {
      await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(1800);
      await p.screenshot({ path: path.join(out, `${name}-${t}.png`) });
    }
    await p.close();
  }
  await b.close();
})();
