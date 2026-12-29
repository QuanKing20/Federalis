"use strict";
// Hearing witnesses must fill their rows: no hole beside a box, whatever their number.
const test = require("node:test"), assert = require("node:assert/strict"), { openLauncher } = require("./helpers/launcher.js");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* the shards without a browser skip it; browser-tests runs it */ }
test("one to six witnesses leave no hole at 1440, 1280, 1138 and 950", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async t => {
  const L = require("../tools/qa/screens/lib.js"), l = await openLauncher(), b = await chromium.launch(); t.after(async () => { await b.close(); l.close(); });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await p.goto(l.url); await p.waitForTimeout(1500); await L.career(p, "legislator");
  await p.evaluate(() => { G.mm = []; QREP = null; const b = mkB("Veterans credit", parse("Give a tax credit of $200 to every veteran.", h0()).P, { id: 0, p: G.me.p }, h0(), G.bid++); fileBill(b, "SH", false); b.hd = G.n.q + 1; b.hn = 0; G.foc = b.id; CHV = "SH"; window.WC = witCands; });
  for (const n of [1, 2, 3, 4, 5, 6]) {
    await p.evaluate(n => { witCands = (b, v) => { const w = WC(b, v); return Array.from({ length: n }, (_, i) => ({ ...w[i % w.length], id: "t" + i })); }; tab = "Legislature"; render(); }, n);
    for (const [width, height] of [[1440, 900], [1280, 720], [1138, 613], [950, 700]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(350);
      const { r, l: left, w } = await p.evaluate(() => { const E = [...document.querySelectorAll(".ch70-work .wt")], c = E[0].parentElement, s = getComputedStyle(c), q = c.getBoundingClientRect(); return { r: E.map(e => { const z = e.getBoundingClientRect(); return [z.x, z.y, z.right]; }), l: q.x + parseFloat(s.paddingLeft), w: q.right - parseFloat(s.paddingRight) }; });
      assert.equal(r.length, n); const rows = {}; for (const z of r) (rows[Math.round(z[1])] = rows[Math.round(z[1])] || []).push(z);
      const at = `${n} witnesses at ${width}: `, sizes = Object.keys(rows).map(Number).sort((a, b) => a - b).map(k => rows[k].length);
      for (const k in rows) { const z = rows[k]; assert.ok(Math.abs(Math.min(...z.map(x => x[0])) - left) < 3 && Math.abs(Math.max(...z.map(x => x[2])) - w) < 3, at + "a row has a hole, rows of " + sizes); }
      if (n === 3) assert.deepEqual(sizes, width >= 1400 ? [3] : [2, 1], at + sizes); if (n === 5) assert.deepEqual(sizes, width >= 1400 ? [3, 2] : [2, 2, 1], at + sizes);
      if (n === 3 || n === 5) { await p.evaluate(() => document.querySelector(".ch70-work .wt").scrollIntoView({ block: "center" })); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/wit${n}-${width}.png` }); }
    }
  }
});
