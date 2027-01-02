"use strict";
// Dec 28: History before the first act, "What is moving the race", the filing sheet and Settings, seen through the real launcher in DQuann's window.
const test = require("node:test"), assert = require("node:assert/strict");
let pw = null; try { pw = require("playwright"); } catch (e) { /* reported by the skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs"), path = require("path");
test("empty history, the race's forces, the filing sheet and Settings", { timeout: 200000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  const g = start(path.join(__dirname, "../desktop-preview"), { testPort: 30892, desktop: true }); await g.listen();
  const b = await pw.chromium.launch({ args: ["--disable-gpu"] }), errs = [];
  try {
    const p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); p.on("pageerror", e => errs.push(e.message));
    await p.goto(g.origin + "/"); await p.waitForTimeout(1200);
    const show = async s => { await p.evaluate(s => { QREP = null; G.mm = []; tab = s; render(); }, s); await p.waitForTimeout(700); };
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 11, ix: -40, se: "up", nm: "Walter Haas", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; });
    await t.test("History has one empty state before the first act, and the full record after it", async () => {
      await show("History");
      const day = await p.evaluate(() => { const v = [...document.querySelectorAll('main.view .c, main.view .ch70-empty')].filter(e => e.offsetParent); return { t: document.querySelector("main.view").innerText, empties: document.querySelectorAll(".ch70-empty").length, zeros: v.filter(e => /laws enacted|No roll calls yet|Milestones and career moves/i.test(e.innerText)).length }; });
      assert.equal(day.empties, 1); assert.equal(day.zeros, 0, "no box of zeros"); assert.doesNotMatch(day.t, /0 years in public life/);
      for (const w of ["Milestones", "Laws", "Promises", "Key votes", "Draft a bill", "Open the Chamber", "Open Elections", "Meet colleagues", "The road ahead"]) assert.ok(day.t.includes(w), w);
      const where = await p.evaluate(() => [...document.querySelectorAll(".hs-card")].map((x, i) => { tab = "History"; render(); document.querySelectorAll(".hs-card")[i].click(); return tab; })); assert.deepEqual(where, ["Draft", "Legislature", "People", "Elections"], "each card opens its own page"); await show("History");
      await p.evaluate(() => { G.ms.unshift({ q: qlab(G.n.q), t: "Won the state legislative race" }); }); await show("History");
      const after = await p.evaluate(() => document.querySelector("main.view").innerText);
      assert.match(after, /laws enacted/i); assert.match(after, /Career record/i); assert.doesNotMatch(after, /Your record starts with your first act/);
      await p.evaluate(() => { G.ms.shift(); });
    });
    await t.test("the bars are the poll's own terms, on the player's side, and every term has a note", async () => {
      await p.evaluate(() => { for (let i = 0; i < 4; i++) { tick(1); if (G.en) G.en.seen = 1; } }); const before = await p.evaluate(() => { QREP = null; G.mm = []; tab = "Elections"; return JSON.stringify(G); });
      await show("Elections");
      const r = await p.evaluate(() => { const s = G.me.p === "D" ? 1 : -1, T = pollAsMe(G.camp).P.map(x => [x[0], x[1] * s]).filter(x => Math.abs(x[1]) >= .05).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
        return { T: T.map(x => [x[0], sg(x[1])]), rows: [...document.querySelectorAll(".rk-forces li")].map(e => [e.querySelector("b").firstChild.textContent.trim(), e.querySelector("strong").textContent]), notes: T.filter(x => !RKFORCE[x[0]]).map(x => x[0]), up: [...document.querySelectorAll(".rk-forces li")].every(e => e.classList.contains(e.querySelector("strong").textContent.startsWith("+") ? "rf-up" : "rf-dn")), wide: document.querySelector(".rk-forces ul").children.length }; });
      assert.ok(r.T.length > 6); assert.deepEqual(r.rows, r.T); assert.deepEqual(r.notes, []); assert.equal(r.up, true); assert.equal(r.wide, 5);
      assert.equal(await p.evaluate(() => JSON.stringify(G)), before, "drawing the page changes nothing");
    });
    await t.test("the filing sheet shows the draft's own cost and committee count, and files the bill", async () => {
      await show("Draft"); await p.evaluate(() => { TXT = "Spend $10 million on infrastructure."; TTL = ""; render(); an(); DRC = 1; render(); }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const d = document.querySelector(".dfconf"), P = DR.P, b = { id: DR.bid, p: P, sp: { id: 0, p: G.me.p }, i: bi(P), def: stat(G.S[G.home], P) / rev(G.S[G.home]), ver: { [DR.ch]: P } }, g = dfGate(b, DR.ch); return { t: d.innerText, cost: usdM(Math.abs(DR.net)), g: g && `${g.y} of ${g.tot}`, need: g && g.need, n: G.bills.filter(x => x.sp && x.sp.id === 0).length }; });
      assert.ok(r.g); assert.ok(r.t.includes(r.cost)); assert.ok(r.t.includes(r.g + " lean Yea")); assert.ok(r.t.includes(`needs ${r.need} to reach the floor`));
      await p.getByRole("button", { name: "File this bill" }).click(); await p.waitForTimeout(500);
      assert.equal(await p.evaluate(() => G.bills.filter(x => x.sp && x.sp.id === 0).length), r.n + 1);
    });
    await t.test("Settings keeps every control, with the older layouts folded away and staying open while one is changed", async () => {
      await p.evaluate(() => mnGo("set")); await p.waitForTimeout(500);
      assert.equal(await p.locator("#elx-view").isVisible(), false); await p.click(".set-adv > summary"); await p.waitForTimeout(300);
      for (const id of ["leg-layout", "nat-view", "elx-view", "ofx-view", "shell-sel"]) assert.equal(await p.locator("#" + id).isVisible(), true, id);
      assert.equal(await p.locator("#xg-setrow select").isVisible(), true);
      const was = await p.locator("#ofx-view").inputValue(); await p.selectOption("#ofx-view", was === "2" ? "1" : "2"); await p.waitForTimeout(400);
      assert.equal(await p.locator("#ofx-view").isVisible(), true, "still open after a change"); await p.selectOption("#ofx-view", was); await p.waitForTimeout(300);
      assert.doesNotMatch(await p.locator(".settings-pane").innerText(), /comparison build/);
      for (const w of [1706, 1038, 778]) { await p.setViewportSize({ width: w, height: 919 }); await p.waitForTimeout(250);
        const bad = await p.evaluate(() => [...document.querySelectorAll(".set-mn .setr")].filter(e => e.offsetParent).filter(e => { const a = e.children[0].getBoundingClientRect(), c = e.children[1].getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 2 || (a.right > c.left + 1 && a.bottom > c.top + 1 && c.bottom > a.top + 1); }).map(e => e.innerText.slice(0, 40)));
        assert.deepEqual(bad, [], "overlap at " + w); }
    });
    assert.deepEqual(errs, []);
  } finally { await b.close(); g.server.close(); }
});
