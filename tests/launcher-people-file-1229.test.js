"use strict";
// People page: clicking a name must show that person's file on the screen. At 1440 it opened 9,600 pixels below the page.
const test = require("node:test"), assert = require("node:assert/strict"), { openLauncher } = require("./helpers/launcher.js"), L = require("../tools/qa/screens/lib.js");
test("a clicked colleague's file opens in view at every desktop width", { timeout: 120000 }, async t => {
  const { chromium } = require("playwright"), l = await openLauncher(), b = await chromium.launch(); t.after(async () => { await b.close(); l.close(); });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); await p.goto(l.url); await p.waitForTimeout(1500); await L.career(p, "legislator");
  await p.evaluate(() => { G.mm = []; QREP = null; tab = "People"; render(); }); await p.waitForTimeout(800);
  for (const [width, height] of [[1440, 900], [1500, 900], [1560, 900], [1706, 919], [1280, 720], [1138, 613]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
    const row = p.locator(".r80-row").nth(2), nm = (await row.innerText()).split("\n")[0].trim(); await row.click(); await p.waitForTimeout(600);
    const file = p.locator(".drawer:visible").first(), box = await file.boundingBox(); assert.ok(box, `${width}: a file opened`);
    assert.ok(box.y < height * .75 && box.y + box.height > 100, `${width}: the file starts at ${Math.round(box.y)} in a window ${height} high`); assert.ok((await file.innerText()).includes(nm), `${width}: it is ${nm}'s file`);
    await file.locator(".x").first().click(); await p.waitForTimeout(300);
  }
});
