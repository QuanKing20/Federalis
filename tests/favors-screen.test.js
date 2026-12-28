"use strict";
// The favors ledger on the Office screen, through the real launcher: place, round faces, readable text (WCAG AA 4.5:1) at rest, on hover and on focus.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
nodeTest("launcher Office: the favors ledger", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30871, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(800);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 2, nm: "Dana Whitfield", start: "office", age: 40, se: "safe" }); G.intro = 0; tick(1); G.mm = []; G.dl = []; G.ob = []; tab = "Office"; render(); });
    assert.equal(await p.locator(".fv-ledger").count(), 0, "hidden when nothing is owed");
    await p.evaluate(() => { window.P = members(pch()).filter(m => !m.P); P.slice(3, 7).forEach(m => remember(m, "help", 6, "you backed their bill")); mkDeal({ k: "favor", by: "them", mid: P[3].id, t: "return the favor for your Yea on Rail Safety Act" }); render(); });
    assert.equal(await p.locator(".fv-ledger").getAttribute("open"), null, "one closed line while nothing presses");
    assert.ok(await p.evaluate(() => !!(document.querySelector(".dk-more").compareDocumentPosition(document.querySelector(".fv-ledger")) & 4) && document.querySelector(".dk-more").nextElementSibling === document.querySelector(".fv-ledger")), "directly after Your work in motion");
    await p.evaluate(() => { const B = G.bills.find(b => b.ch === pch() && b.sp.id); obMake(P[4], G.me, B, "vote"); mkDeal({ k: "trade", by: "me", mid: P[5].id, bill: B.id, t: "vote for " + B.t, side: 1 }); mkDeal({ k: "pledge", by: "me", mid: 0, cid: G.con[0].id, iss: "hou", t: "act on housing", due: G.n.q + 1 }); render(); });
    assert.notEqual(await p.locator(".fv-ledger").getAttribute("open"), null, "open when something is due");
    const faces = await p.evaluate(() => [...document.querySelectorAll(".fv-face")].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), getComputedStyle(e).borderRadius]; }));
    assert.equal(faces.length, 4); for (const f of faces) assert.deepEqual(f, [40, 40, "50%"]);
    const low = () => p.evaluate(() => {
      const num = c => { const m = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); return m.length > 3 ? m : [...m, 1]; }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
      const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, bad = []; let n = 0;
      for (const e of document.querySelectorAll(".fv-ledger *")) {
        if (e.closest(".fv-face") || ![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) continue;
        // everything painted behind the text, the lightest and darkest stop of a gradient included
        const chain = []; for (let x = e; x; x = x.parentElement) chain.unshift(x);
        let bgs = [[10, 16, 24, 1]]; for (const x of chain) { const s = getComputedStyle(x), stops = (s.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(num); bgs = bgs.map(b => over(num(s.backgroundColor), b)); if (stops.length) bgs = bgs.flatMap(b => stops.map(t => over(t, b))).slice(0, 64); }
        const op = chain.reduce((a, x) => a * +getComputedStyle(x).opacity, 1), ink = num(getComputedStyle(e).color); n++;
        for (const b of bgs) { const f = over([ink[0], ink[1], ink[2], ink[3] * op], b), a = lum(f), c = lum(b), cr = (Math.max(a, c) + .05) / (Math.min(a, c) + .05); if (cr < 4.5) { bad.push(e.tagName + " " + cr.toFixed(2) + " " + e.textContent.trim().slice(0, 30)); break; } }
      } return { n, bad };
    });
    let r = await low(); assert.ok(r.n >= 16, "texts looked at: " + r.n); assert.deepEqual(r.bad, [], "at rest");
    const btn = p.locator(".fv-ledger button, .fv-ledger summary"); const k = await btn.count(); assert.ok(k >= 4);
    for (let i = 0; i < k; i++) { await btn.nth(i).hover(); await p.waitForTimeout(250); assert.deepEqual((await low()).bad, [], "hover " + i); await btn.nth(i).focus(); await p.waitForTimeout(250); assert.deepEqual((await low()).bad, [], "focus " + i); }
    await p.locator(".fv-ledger").screenshot({ path: process.env.FV_SHOT || undefined });
    await p.evaluate(() => { G.cap = 4; }); await p.locator(".fv-row", { hasText: "act on housing" }).or(p.locator(".fv-row", { hasText: "Act on housing" })).getByRole("button", { name: "Draft a bill" }).click(); assert.equal(await p.evaluate(() => tab), "Draft");
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
