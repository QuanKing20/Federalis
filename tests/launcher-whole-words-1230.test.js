"use strict";
// No word may break in the middle of a line, and no text may run past the window's edge: every page, four window sizes, three moments of a career. Check written by the builds thread, 2026-12-30.
const { test } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher"), skip = chromium ? false : "playwright is not installed";
const look = () => {
  const out = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t, n = 0;
  while ((t = tw.nextNode())) {
    const s = t.data.trim(), e = t.parentElement; if (s.length < 4) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || !e.getClientRects().length || e.closest("svg,script,style,[aria-hidden=true]")) continue;
    n++; const re = /[A-Za-z]{4,}/g; let m;
    while ((m = re.exec(t.data))) {
      const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
      const T = [...r.getClientRects()].filter(x => x.width > 1).map(x => x.top), q = r.getBoundingClientRect();
      if (T.length && Math.max(...T) - Math.min(...T) > 8) { out.push(`broken word "${m[0]}" in "${s.slice(0, 40)}"`); break; }
      if (q.width > 1 && q.left < innerWidth && q.right > innerWidth + 3 && cs.position !== "fixed") {
        let o = e, sc = false; while ((o = o.parentElement)) if (o !== document.body && o !== document.documentElement && /auto|scroll|hidden|clip/.test(getComputedStyle(o).overflowX)) sc = true;
        if (!sc) out.push(`past the edge "${s.slice(0, 40)}"`); break;
      }
    }
  }
  return { n, out: [...new Set(out)] };
};
test("words stay whole on every page at four window sizes", { skip, timeout: 400000 }, async () => {
  const g = await openLauncher(), b = await chromium.launch(), bad = new Set(), seen = [];
  try {
    await Promise.all([[1138, 613], [1280, 720], [1440, 900], [778, 745]].map(async ([w, h]) => {
      const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.on("pageerror", e => bad.add(`${w} page error ${e}`));
      await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof TABS !== "undefined"); await p.waitForTimeout(800);
      for (const [q, ties] of [[0, 1], [7, 0], [15, 1]]) {
        await p.evaluate(([q, ties]) => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Jordan Ellis", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < q; i++) { if (G.en) enClose(); tick(1); } if (G.en) enClose(); G.mm = []; QREP = null; if (ties) { const M = members(pch() || "SH").filter(m => !m.P); M[0].rel = 60; M[1].rel = -60; G.apH = [50, 49]; } }, [q, ties]);
        for (const n of await p.evaluate(() => TABS.map(t => t[0]))) { await p.evaluate(n => { tab = n; render(); }, n); await p.waitForTimeout(300); const r = await p.evaluate(look); seen.push(r.n); r.out.forEach(x => bad.add(`${w}x${h} ${n}: ${x}`)); }
      }
    }));
  } finally { await b.close(); await g.close(); }
  assert.equal(seen.length, 180); assert.ok(Math.min(...seen) > 20, "every page has words to read");
  assert.deepEqual([...bad], []);
});
