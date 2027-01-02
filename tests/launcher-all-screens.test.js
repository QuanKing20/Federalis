"use strict";
// Opens the game through the real launcher (only inventory-listed files are served) and visits all 15 screens of a running career.
// Fails on any request that errors, any script error, any placeholder portrait, any broken picture. Skips without playwright.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { openLauncher } = require("./helpers/launcher");
test("through the launcher, a career opens and all 15 screens load every file they need", async () => {
  const g = await openLauncher(), browser = await chromium.launch(), bad = [];
  try {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    page.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); });
    page.on("requestfailed", r => bad.push("failed " + r.url()));
    page.on("pageerror", e => bad.push("page error: " + String(e.message).slice(0, 160)));
    await page.goto(g.url); await page.waitForTimeout(800);
    await page.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } });
    const names = await page.evaluate(() => TABS.map(t => t[0]));
    assert.equal(names.length, 15, "tab count " + names.length);
    for (const n of names) {
      await page.evaluate(n => { tab = n; render(); }, n); await page.waitForTimeout(500);
      await page.evaluate(() => document.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager"));
      // On a slow machine a picture may still be on its way: wait for every one to finish, then judge. One that never finishes, or finishes empty, still counts as broken.
      // Waiting and judging are one step, so a picture added in between is waited for too, and each broken one is named.
      const broken = await page.evaluate(async () => {
        const left = () => (document.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager") /* also for a picture added after the tab opened */, [...document.querySelectorAll("img")].filter(i => i.src && (!i.complete || !i.naturalWidth)).map(i => i.src.split("/").slice(-2).join("/")).concat([...document.querySelectorAll(".portrait-error")].map(() => "portrait placeholder")));
        const end = performance.now() + 15000; let b; while ((b = left()).length && performance.now() < end) await new Promise(r => setTimeout(r, 50)); return b;
      });
      if (broken.length) bad.push(n + ": broken pictures or placeholders: " + broken.join(", "));
    }
    assert.deepEqual([...new Set(bad)], [], "files or scripts that failed");
  } finally { await browser.close(); await g.close(); }
});
