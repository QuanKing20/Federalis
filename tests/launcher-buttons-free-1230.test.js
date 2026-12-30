"use strict";
// Every button a player can see must take the press. At 960 and narrower an invisible title box lay over "Start with the Speaker" and
// "Find a mentor", and on a President's race the calendar lay over "How sure is this?": both looked fine in pictures and did nothing.
const test = require("node:test"), assert = require("node:assert/strict"), { openLauncher } = require("./helpers/launcher.js");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* the shards without a browser skip it; browser-tests runs it */ }
for (const role of ["legislator", "governor", "president", "citizen"]) test(`no button in the first view of any page is covered, as a ${role}`, { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, async t => {
  const L = require("../tools/qa/screens/lib.js"), l = await openLauncher(), b = await chromium.launch(); t.after(async () => { await b.close(); l.close(); });
  const p = await (await b.newContext({ viewport: { width: 1138, height: 613 } })).newPage(); await p.goto(l.url); await p.waitForTimeout(1200); await L.career(p, role); await L.adv(p, 4);
  const tabs = await p.evaluate(() => TABS.map(x => x[0])), bad = []; let seen = 0;
  for (const [width, height] of [[1706, 919], [1440, 900], [1138, 613], [960, 600], [778, 745]]) {
    await p.setViewportSize({ width, height });
    for (const T of tabs) {
      await p.evaluate(T => { G.mm = []; QREP = null; PRO = null; tab = T; render(); appMain().scrollTop = 0; }, T); await p.waitForTimeout(300);
      const r = await p.evaluate(() => {
        const top = document.querySelector(".top.dossier-ribbon").getBoundingClientRect().bottom, bar = document.querySelector("#bar").getBoundingClientRect().top, out = []; let n = 0;
        for (const e of document.querySelectorAll("main.view :is(button,a[href],select,input,summary)")) {
          const q = e.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2;
          if (!q.width || !q.height || e.disabled || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || y < top + 2 || y > bar - 2 || x < 0 || x > innerWidth) continue;
          let clip = false; for (let a = e.parentElement; a && a.id !== "main-content"; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX !== "visible" || c.overflowY !== "visible") { const k = a.getBoundingClientRect(); if (x < k.left || x > k.right || y < k.top || y > k.bottom) { clip = true; break; } } } if (clip) continue; /* further along a list that scrolls by itself */
          n++; const h = document.elementFromPoint(x, y); if (!h || !(e.contains(h) || h.closest("label") && h.closest("label").contains(e))) out.push(e.textContent.trim().slice(0, 40) + " under " + (h ? h.tagName + "." + (h.className.baseVal ?? h.className) : "nothing"));
        }
        return { out, n };
      });
      seen += r.n; for (const x of r.out) bad.push(`${T} at ${width}: ${x}`);
    }
  }
  assert.ok(seen > 200, seen + " buttons were looked at"); assert.deepEqual(bad, []);
});
