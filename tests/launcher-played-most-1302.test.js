"use strict";
// Dec 29: the pages players spend the most time on, seen through the real launcher: a long People list opens short, and what stands beside a decision is a face, not a repeat.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let pw = null; try { pw = require("playwright"); } catch (e) { /* reported by the skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
test("People, Office, Chamber and Elections: short lists, faces, folds", { timeout: 200000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  const g = start(path.join(__dirname, "../desktop-preview"), { testPort: 30961, desktop: true }); await g.listen();
  const b = await pw.chromium.launch({ args: ["--disable-gpu"] }), errs = [];
  try {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.on("pageerror", e => errs.push(e.message));
    await p.goto(g.origin + "/"); await p.waitForTimeout(1200);
    const show = async s => { await p.evaluate(s => { QREP = null; G.mm = []; tab = s; render(); }, s); await p.waitForTimeout(700); };
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); tick(1); } });
    await t.test("a long chamber opens with 60 rows; the button brings the rest and keeps the place", async () => {
      await show("People");
      const n = () => p.evaluate(() => document.querySelectorAll(".r80-row").length), all = await p.evaluate(() => S80snap().all);
      assert.ok(all > 90); assert.equal(await n(), 60);
      const btn = p.locator("[data-r80-all]"); assert.equal(await btn.textContent(), `Show the other ${all - 60}`);
      await btn.click(); await p.waitForTimeout(700); assert.equal(await n(), all); assert.equal(await btn.count(), 0);
      assert.equal(await p.evaluate(() => [...document.querySelectorAll(".r80-row")].indexOf(document.activeElement)), 60, "the keyboard stands on the first new row");
    });
    await t.test("a search looks through everyone, also those below the first 60", async () => {
      const nm = await p.evaluate(() => { const r = [...document.querySelectorAll(".r80-row .r80-who b")]; return r[r.length - 1].firstChild.textContent.trim(); });
      await p.fill("#people-search", nm); await p.waitForTimeout(700);
      assert.ok((await p.locator(".r80-row").first().innerText()).includes(nm)); await p.fill("#people-search", ""); await p.waitForTimeout(700);
    });
    await t.test("nobody is both closest and coolest", async () => {
      const r = await p.evaluate(() => { const M = members("SH").filter(m => !m.P); M.forEach(m => { m.mem = []; m.rel = 0; }); remember(M[0], "Endorsed your campaign", 4); tab = "Office"; render(); tab = "People"; render(); return document.querySelector(".people-coalition").textContent; });
      assert.match(r, /Closest so far|Most trusted/); assert.doesNotMatch(r, /Coolest/);
    });
    await t.test("Office shows a face beside each person's request and no unchanged figure", async () => {
      await show("Office");
      const r = await p.evaluate(() => { const f = [...document.querySelectorAll(".dk-q .pt")].map(e => e.getBoundingClientRect().height); return { f, line: document.querySelector("main.view").innerText }; });
      assert.ok(r.f.length > 0 && r.f.every(h => h >= 44), "faces are at least 44 pixels tall: " + r.f); assert.doesNotMatch(r.line, /unchanged/i);
    });
    await t.test("Chamber says the free slots once, in the top bar", async () => {
      await show("Legislature"); assert.doesNotMatch(await p.evaluate(() => document.querySelector("main.view").innerText), /\d slots? left/i);
    });
    await t.test("Elections opens on the poll and folds the rest; a fold opens on a click", async () => {
      await show("Elections");
      const r = await p.evaluate(() => [...document.querySelectorAll("main.view details.rk-fold")].map(d => d.open)); assert.ok(r.length >= 3 && r.includes(true) && r.includes(false), JSON.stringify(r));
      const c = p.locator("main.view details.rk-fold:not([open]) > summary").first(); await c.click(); await p.waitForTimeout(400);
      assert.ok(await p.evaluate(n => [...document.querySelectorAll("main.view details.rk-fold")].filter(d => d.open).length > n, r.filter(Boolean).length));
    });
    await t.test("a tied Senate: the Vice President breaks the tie for the President's nominee, and only then", async () => { // senate.gov/legislative/TieVotes.htm, opened 2026-12-29
      const r = await p.evaluate(() => { const old = nomV, C = members("USS"), n = C[0], run = yes => { const y = new Set(C.slice(0, yes).map(m => m.id)); nomV = m => ({ x: y.has(m.id) ? 1 : -1 }); const v = cfV(n, "F", false); return [v.y, v.ok, v.tie || 0]; };
        try { return { size: C.length, even: run(C.length / 2), under: run(C.length / 2 - 1), over: run(C.length / 2 + 1) }; } finally { nomV = old; } });
      assert.deepEqual(r.even, [r.size / 2, true, 1]); assert.equal(r.under[1], false); assert.deepEqual(r.over.slice(1), [true, 0]);
    });
    await t.test("People and Office count the same letters", async () => {
      const r = await p.evaluate(() => { const wrote = conWrote().map(c => c.nm); tab = "People"; render(); const c = [...document.querySelectorAll("main.view .c")].find(e => /^Constituents who wrote/.test(e.textContent)); return { wrote, all: G.con.length, rows: c.querySelectorAll(".row").length }; });
      assert.equal(r.rows, r.wrote.length); assert.ok(r.wrote.length < r.all, "residents who never wrote are not listed as waiting");
    });
    await t.test("a repeated line in the campaign log is told once, with how often", async () => {
      const r = await p.evaluate(() => rkLog([{ q: 3, t: "A" }, { q: 2, t: "B" }, { q: 1, t: "A" }])); assert.deepEqual(r, [{ t: "A", q: 3, q0: 1, n: 2 }, { t: "B", q: 2, q0: 2, n: 1 }]);
    });
    await t.test("a citizen reads one story about the seat: the lean named with it is the lean of that seat", async () => {
      const r = await p.evaluate(() => [5, 6, 7, 8, 9].map(sd => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); const s = recruitSeat(G.me, 2028); return { txt: distOf("seat", 2028), lean: cdLean(s.dl), out: outlookOf("seat", 2028).why[0], own: cdLean(G.me.dl) }; }));
      for (const x of r) { assert.ok(x.txt.includes(x.lean), JSON.stringify(x)); assert.ok(x.out.includes(x.lean), JSON.stringify(x)); if (x.own !== x.lean) assert.match(x.txt, /^A district near yours/); }
    });
    assert.deepEqual(errs, []);
  } finally { await b.close(); g.server.close(); }
});
