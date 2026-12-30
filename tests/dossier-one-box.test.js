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
    const head = await p.evaluate(() => document.querySelector("#main-content header.scene").getBoundingClientRect().height);
    assert.ok(head < 100, "in a tall window the title row stays one row, no sentence one word to a line: " + head);
    for (const speaker of [true, false]) {
      const person = speaker ? p.getByText('Speaker') : p.getByText(/^Chair, /).filter({ visible: true });
      await person.first().click(); await p.waitForTimeout(900);
      const r = await p.evaluate(() => {
        const s = document.querySelector('[data-slot="personality"]'); if (!s) return null;
        const vis = e => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 0 && b.height > 0 && c.display !== "none" && c.visibility !== "hidden"; };
        const kick = [...s.querySelectorAll("small")].filter(vis).map(e => e.textContent.trim());
        const inner = s.querySelector(".chr-box"), cs = inner && getComputedStyle(inner);
        const gl = document.querySelector('.r80-doss .r80-glance'); const glance = gl ? gl.textContent : "";
        const dr = document.querySelector(".r80-doss .drawer"), id = +document.querySelector("[data-r80-sel]").dataset.r80Sel;
        return { kick, glance, file: dr.textContent, seats: G.cm.SH.filter(c => c.mem.includes(id)).map(c => c.nm), innerBorder: cs ? cs.borderTopWidth + "/" + cs.borderLeftWidth : "none" };
      });
      assert.ok(r, "the personality slot must be in the open dossier");
      assert.equal(r.kick.length, 1, "exactly one visible heading, found: " + JSON.stringify(r.kick));
      assert.ok(r.innerBorder === "none" || r.innerBorder === "0px/0px", "no box inside the box, inner border is " + r.innerBorder);
      assert.ok(!/Born|Toward you|Standing|Nothing on record/.test(r.glance), "the old facts table must not repeat what the dossier already says: " + r.glance.slice(0, 80));
      if (speaker) assert.match(r.glance, /Committees/, "the committees row stays");
      else assert.ok(r.seats.length && r.seats.every(n => r.file.includes(n)), "the file names every committee the person sits on: " + r.seats);
    }
    assert.deepEqual(errs, [], "page errors");
  } finally { await browser.close(); await g.close(); }
});
