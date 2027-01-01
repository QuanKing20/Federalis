// Nation, Press and Chamber as rebuilt from docs/SCREEN-CHECKLIST.md, through the real launcher at the smallest window DQuann uses.
const test = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
test("Nation, Press and Chamber through the launcher", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async t => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    for (let i = 0; i < 3; i++) { await p.waitForFunction(() => !SB.pending); await p.evaluate(() => { nq(1); if (ADV) advGo(); QREP = null; }); }
    const show = (a, js) => p.evaluate(([a, b]) => { QREP = null; G.mm = []; tab = a; render(); if (b) { (0, eval)(b); render(); } }, [a, js]).then(() => p.waitForTimeout(450));
    await t.test("the map, its colors and all six comparisons are in the first view", async () => {
      await show("State"); const r = await p.evaluate(() => { const b = s => document.querySelector(s).getBoundingClientRect(); return { bar: b("#bar").top, key: b(".atlas-gradient").bottom, last: [...document.querySelectorAll(".cp-nation li")].at(-1).getBoundingClientRect().bottom, map: b(".nation-atlas svg").height }; });
      assert.ok(r.key <= r.bar && r.last <= r.bar && r.map > 250, JSON.stringify(r));
    });
    await t.test("choosing another state changes the six cards to that state, with home beside each figure", async () => {
      const r = await p.evaluate(() => { ch103Select("CA"); const c = document.querySelector(".cp-nation"); return { h: c.querySelector("h3").textContent, u: c.querySelector("li b").textContent, ca: f1(G.S.CA.u) + "%", s: c.querySelector("li small").textContent, oh: f1(G.S.OH.u) + "%" }; });
      assert.match(r.h, /^California (does (better|worse) than|is close to) the average state on /); assert.equal(r.u, r.ca); assert.equal(r.s, "Ohio: " + r.oh); await p.evaluate(() => { SSEL = null; });
    });
    await t.test("the President named on the Nation page is the one in office", async () => {
      const r = await p.evaluate(() => { const k = G.prs.p, o = G.off, a = nationTxt(G.n); G.prs.p = k === "D" ? "R" : "D"; const b = nationTxt(G.n); G.prs.p = k; G.off = 2; const c = nationTxt(G.n); G.off = o; return { k, a, b, c, nm: G.prs.nm }; });
      assert.ok(r.a.includes(r.nm)); assert.match(r.a, r.k === "D" ? /a Democrat\.$/ : /a Republican\.$/); assert.match(r.b, r.k === "D" ? /a Republican\.$/ : /a Democrat\.$/); assert.match(r.c, /You are the President\.$/);
    });
    await t.test("the front page shows its headline and the start of the story without scrolling", async () => {
      await show("News"); const r = await p.evaluate(() => ({ bar: document.querySelector("#bar").getBoundingClientRect().top, body: document.querySelector(".mp-lead .pd-body p").getBoundingClientRect(), nav: document.querySelector(".mp-nav nav").getBoundingClientRect(), h: document.querySelector("header.scene h2").getBoundingClientRect() }));
      assert.ok(r.body.top + 90 < r.bar, JSON.stringify(r)); assert.ok(r.h.right <= r.nav.left || r.h.bottom <= r.nav.top, "title and paper names do not touch");
    });
    await t.test("All stories is a list; one opens with a way back; the sections never mix home and other states", async () => {
      const c = s => p.evaluate(s => document.querySelector(s).click(), s).then(() => p.waitForTimeout(250));
      await c('.mp [data-mp="filter"][data-value="all"]'); let r = await p.evaluate(() => ({ lead: !!document.querySelector("#mp-headline"), n: document.querySelectorAll(".mp-wide .mp-gist").length }));
      assert.equal(r.lead, false); assert.ok(r.n > 3); await c('.mp-wide [data-mp="story"][data-value="1"]'); assert.ok(await p.locator("#mp-headline").count()); await c('.mp-back button'); assert.equal(await p.locator("#mp-headline").count(), 0);
      const heads = async f => { await c(`.mp [data-mp="filter"][data-value="${f}"]`); return p.evaluate(() => [...document.querySelectorAll('.mp-index [data-mp="story"] strong')].map(e => e.textContent)); };
      const home = await heads("home"), nat = await heads("national"); assert.ok(home.length > 0 && nat.length > 0); assert.ok(!nat.some(h => /\bOhio\b/.test(h)), nat.join(" / ")); assert.ok(!home.some(h => nat.includes(h)));
    });
    await t.test("the yearly story is written in sentences, and a figure that did not move is not said to move", async () => {
      const r = await p.evaluate(() => { const e = { u0: "3.5", u1: "3.3", w0: "$56.6k", w1: "$57.8k", inf: "2.4", p0: "12.7", p1: "12.7", h0: "3.8", h1: "3.8", why: "" }; return yearSay(e); });
      assert.equal(r, "Unemployment fell from 3.5% to 3.3% over the year. Average pay rose from $56.6k to $57.8k, with inflation at 2.4%. Poverty held at 12.7%. A home still costs 3.8 years of income.");
    });
    await t.test("showing the likely votes counts every seat, marks the bill, and a second press takes it off", async () => {
      await show("Legislature"); const b = '.lgx-biz-row [onclick^="HM"]'; // the chart opens on the next vote by itself; only a bill that is not on it yet needs the press
      if (await p.locator(".lgx-biz-row.shown").count() === 0) { await p.locator(b).first().click(); await p.waitForTimeout(500); }
      const r = await p.evaluate(() => ({ n: [...document.querySelectorAll(".lgx-count>span>b")].map(x => +x.textContent), seats: members(CHV).length, on: document.querySelectorAll(".lgx-biz-row.shown").length, h: document.querySelector("#lgx-seating-title").textContent, t: document.querySelector(".lgx-biz-row.shown b").textContent }));
      assert.equal(r.n[0] + r.n[1] + r.n[2], r.seats); assert.equal(r.n[3], Math.floor(r.seats / 2) + 1); assert.equal(r.on, 1); assert.ok(r.h.includes(r.t), r.h + " names " + r.t);
      await p.locator(".lgx-biz-row.shown [aria-pressed=true]").click(); await p.waitForTimeout(400); assert.equal(await p.locator(".lgx-count").count(), 0);
    });
    await t.test("a roll call says whether it passed: 49 of 99 seats is a failure in a state chamber", async () => {
      const r = await p.evaluate(() => { const M = members("SH").map(m => m.id), b = G.bills.find(x => x.ch === "SH"), others = [...G.bills, ...(G.done || [])].filter(x => x !== b && x.rcl).map(x => [x, x.rcl]), keep = [b.rcl, b.rc], say = n => { b.rcl = { ch: "SH", kind: "Passage", y: M.slice(0, n), n: M.slice(n), p: [], nv: [] }; b.rc = [{ q: "Q4 2027", ch: "SH", kind: "Passage", y: n, n: M.length - n }]; const h = LGX.render("A"); LGX.reset(); return h.match(/lgx-stamp (\w+)">([^<]*)/).slice(1).join(": "); }; others.forEach(([x]) => { x.rcl = null; }); /* the panel shows the newest recorded vote: leave only this one */ const o = [say(49), say(50)]; others.forEach(([x, r]) => { x.rcl = r; }); [b.rcl, b.rc] = keep; return { o, n: M.length }; });
      assert.equal(r.n, 99); assert.deepEqual(r.o, ["lost: Failed 49 to 50", "won: Passed 50 to 49"]);
    });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await g.close(); }
});
