"use strict";
// Order of events when the player advances: first the warning about open decisions (nothing advances), then the advance only after
// "Advance anyway", then the quarter report. In an election year the campaign-season note reads the same published poll as Elections.
// Runs through the real launcher; skips without playwright.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { openLauncher } = require("./helpers/launcher");
test("advance: warning first, then the advance, then the quarter report; season note uses the published poll", async () => {
  const g = await openLauncher(), browser = await chromium.launch(), errs = [];
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    p.on("pageerror", e => errs.push(String(e.message).slice(0, 160)));
    await p.goto(g.url); await p.waitForTimeout(800);
    await p.evaluate(() => { /* the first career whose stopping decision does not fall right before election night, which comes ahead of the report */ for (let sd = 5; sd < 25; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.inbox = []; for (let i = 0; i < 4; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } for (let i = 0; i < 3 && !advBrief(1); i++) { if (G.en) enClose(); tick(1); } if (G.off >= 0 && advBrief(1) && G.n.q < 6) break; } render(); });
    await p.waitForTimeout(600);
    const q0 = await p.evaluate(() => G.n.q);
    // PR 1049 (newer head): a lone polite endorsement request no longer stops the advance, so the fixture needs something that does.
    const open = await p.evaluate(() => { const b = advBrief(1); return b ? b.ids.length : 0; });
    assert.ok(open > 0, "the fixture needs a decision that stops the advance, found " + open);
    // 1. the first press only warns: no quarter passes, no report appears
    await p.click("#bar button.big"); await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => G.n.q), q0, "the warning must not advance the quarter");
    assert.equal(await p.locator(".qr-back").count(), 0, "no quarter report while only the warning is showing");
    assert.ok(await p.locator("#bar .adv").isVisible(), "the bar must say what advancing will do with the open decisions");
    assert.match(await p.locator("#bar").textContent(), /Advance anyway/);
    // 2. Advance anyway: one quarter passes and the report comes
    await p.click("#bar button:has-text(\"Advance anyway\")"); await p.waitForTimeout(1500);
    assert.equal(await p.evaluate(() => G.n.q), q0 + 1, "Advance anyway moves exactly one quarter");
    assert.ok(await p.locator(".qr-back").isVisible(), "the quarter report follows the advance");
    // 3. the campaign note and the Elections tab read the same published poll
    const same = await p.evaluate(() => { for (let i = 0; i < 3 && !(G.camp && pwPub(G.camp)); i++) { if (G.en) enClose(); G.inbox = []; tick(1); } const C = G.camp, pub = C && pwPub(C); if (!pub) return null; const f = seasonFacts(C); return { a: f.p && [f.p.you, f.p.opp], b: [pub.you, pub.opp] }; });
    assert.ok(same, "a published poll must exist within three more quarters of the election year");
    assert.deepEqual(same.a, same.b, "the season note must read the published poll");
    assert.deepEqual(errs, [], "page errors");
  } finally { await browser.close(); await g.close(); }
});
