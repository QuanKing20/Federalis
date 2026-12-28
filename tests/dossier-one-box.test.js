"use strict";
// The dossier shows "How they deal with people" once: one visible heading and no box inside a box (the personality block sits in the graphics slot).
// Runs through the real launcher; skips without playwright.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { openLauncher } = require("./helpers/launcher");
test("dossier: one heading and one box for how they deal, never a nested box", async () => {
  const g = await openLauncher(), browser = await chromium.launch(), errs = [];
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
    p.on("pageerror", e => errs.push(String(e.message).slice(0, 160)));
    await p.goto(g.url); await p.waitForTimeout(800);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.inbox = []; for (let i = 0; i < 2; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } tab = "People"; render(); });
    await p.waitForTimeout(700);
    await p.getByText('Speaker').first().click(); await p.waitForTimeout(900);
    const r = await p.evaluate(() => {
      const s = document.querySelector('[data-slot="personality"]'); if (!s) return null;
      const vis = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.display !== "none" && c.visibility !== "hidden"; };
      const kick = [...s.querySelectorAll("small")].filter(vis).map(e => e.textContent.trim());
      const inner = s.querySelector(".chr-box"), cs = inner && getComputedStyle(inner);
      const gl = document.querySelector('.r80-doss .r80-glance'); const glance = gl ? gl.textContent : "";
      return { kick, glance, innerBorder: cs ? cs.borderTopWidth + "/" + cs.borderLeftWidth : "none" };
    });
    assert.ok(r, "the personality slot must be in the open dossier");
    assert.equal(r.kick.length, 1, "exactly one visible heading, found: " + JSON.stringify(r.kick));
    assert.ok(r.innerBorder === "none" || r.innerBorder === "0px/0px", "no box inside the box, inner border is " + r.innerBorder);
    assert.ok(!/Born|Toward you|Standing|Nothing on record/.test(r.glance), "the old facts table must not repeat what the dossier already says: " + r.glance.slice(0, 80));
    assert.match(r.glance, /Committees/, "the committees row stays");
    assert.deepEqual(errs, [], "page errors");
  } finally { await browser.close(); await g.close(); }
});
