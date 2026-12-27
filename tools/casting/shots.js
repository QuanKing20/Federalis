"use strict";
// Screenshots of the casting result: a state chamber and Congress.  node tools/casting/shots.js <outdir>
const { chromium } = require("playwright"), path = require("path");
(async () => {
  const out = process.argv[2] || "/tmp/casting-shots", root = process.argv[3] || path.join(__dirname, "..", "..", "desktop-preview"), b = await chromium.launch();
  const FLAGS = "?storage=idb&saveworker=1&tfui=1&pid75=1&ch80=1&ch79=on&ch76=on&ch70c=B&ch70h=A&ch67l=A&ch67s=B&ch59=on&ch59v=A&elx=1&ofx=1&ch89=1&ch57cat=1&ch92=1&ch94=1&ch95=1&ch96=1&ch97=1&ch98=1&ch100=1&ch101=1&ch102=1&ch103=1&ch104=1&ch105=1&ch106=1&ch107=1&ch109=1&techsave=1"; // exactly the shipped launcher query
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
