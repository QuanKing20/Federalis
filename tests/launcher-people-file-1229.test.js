"use strict";
// People page: clicking a name must show that person's file on the screen. At 1440 it opened 9,600 pixels below the page.
const test = require("node:test"), assert = require("node:assert/strict"), { openLauncher } = require("./helpers/launcher.js");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* the shards without a browser skip it; browser-tests runs it */ }
test("a clicked colleague's file opens in view at every desktop width", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async t => {
  const L = require("../tools/qa/screens/lib.js"), l = await openLauncher(), b = await chromium.launch(); t.after(async () => { await b.close(); l.close(); });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await p.goto(l.url); await p.waitForTimeout(1500); await L.career(p, "legislator");
  await p.evaluate(() => { G.mm = []; QREP = null; tab = "People"; render(); }); await p.waitForTimeout(800);
  for (const [width, height] of [[1440, 900], [1500, 900], [1560, 900], [1706, 919], [1280, 720], [1138, 613], [778, 745]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
    for (const n of [0, 12, 40]) {
      const row = p.locator(".r80-row").nth(n), nm = (await row.locator(".r80-who b").first().innerText()).trim(); await row.scrollIntoViewIfNeeded(); await row.click(); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const d = [...document.querySelectorAll(".drawer")].find(e => e.offsetWidth), b = e => e.getBoundingClientRect(), x = b(d.querySelector(".x")), hit = document.elementFromPoint(x.x + x.width / 2, x.y + x.height / 2); return { bar: b(document.querySelector(".top.dossier-ribbon")).bottom, card: b(d.querySelector(".profile-identity")).top, w: b(d).width, h2: d.querySelector("h2").innerText, x: !!hit && hit.classList.contains("x") }; });
      const at = `${width}, person ${n + 1}: `; assert.ok(nm.includes(r.h2) || r.h2.includes(nm), at + `${r.h2} is not ${nm}`); assert.ok(r.x, at + "the close button can be clicked"); assert.ok(r.w >= 300, at + `the file is only ${Math.round(r.w)} wide`);
      assert.ok(r.card >= r.bar - 1 && r.card < height * .6, at + `the name card starts at ${Math.round(r.card)}; the bar ends at ${Math.round(r.bar)}, the window at ${height}`);
      await p.locator(".drawer:visible .x").first().click(); await p.waitForTimeout(250);
      const y = await row.boundingBox(); assert.ok(y.y > 0 && y.y < height, at + `closing gives the place in the list back (${Math.round(y.y)})`);
    }
  }
});
