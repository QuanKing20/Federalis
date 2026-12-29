// Second group from docs/SCREEN-CHECKLIST.md, through the real launcher: the wait screen, your own file as a citizen, and a private meeting.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
const start = (p, how) => p.evaluate(how => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: how }); G.intro = 0; G.mm = []; render(); }, how);
nodeTest("wait screen, a citizen's own file and a private meeting", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async t => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1138, height: 613 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await t.test("the wait screen says what is happening in plain words, with your poster", async () => {
      await start(p, "office");
      const r = await p.evaluate(() => { SB.busy = "Saving career before exit"; render(); const e = document.querySelector(".sb-wait"), o = { t: e.innerText, face: !!e.querySelector(".sb-face img,.sb-face svg"), bar: !!e.querySelector(".sb-bar i"), role: !!e.querySelector('[role="status"]') }; SB.busy = ""; render(); return o; });
      assert.match(r.t, /Saving your career/); assert.match(r.t, /Keep this window open/); assert.doesNotMatch(r.t, /browser|storage|tab/i); assert.ok(r.face && r.bar && r.role, JSON.stringify(r));
      // every reason to wait has its own words
      const raw = await p.evaluate(async () => { const s = await (await fetch("src/save-browser.js")).text(); return [...s.matchAll(/SB\.busy="([^"]+)"/g)].map(m => m[1]).filter(x => !SB_WAIT[x]); }); assert.deepEqual(raw, []);
    });
    await t.test("a citizen who never held a seat is not called elected; the file says what they believe and promised, and what is next", async () => {
      await start(p, "citizen"); const r = await p.evaluate(() => { openPro(0); const d = document.querySelector(".drawer"); return { t: d.innerText, me: G.me.cit }; });
      assert.equal(r.me, 1); assert.doesNotMatch(r.t, /First elected|years in office/); assert.match(r.t, /Began public life as a private citizen in Ohio/); assert.match(r.t, /You are a public school teacher and a/i); assert.match(r.t, /Education/); assert.match(r.t, /not started/);
      await p.evaluate(() => [...document.querySelectorAll(".drawer .pro-me button")].pop().click()); assert.equal(await p.evaluate(() => tab), "Elections");
      await start(p, "office"); assert.match(await p.evaluate(() => { openPro(0); const x = document.querySelector(".drawer").innerText; PRO = null; render(); return x; }), /First elected/);
    });
    await t.test("a meeting is the first thing on the page, nobody leaning Yea is asked about a no, and the way out is in view", async () => {
      await start(p, "office");
      const seen = await p.evaluate(() => { tab = "Draft"; render(); starterUse(0); an(); intro(); const b = G.bills.find(b => b.sp.id === 0); tab = "Legislature"; G.foc = b.id; let lean = 0, bad = 0, who0 = null;
        for (const m of members(b.ch)) { if (m.P || m.rv) continue; G.cap = 4; G.met = {}; G.cv = null; talk(m.id, b.id); if (!G.cv) continue; const v = V(m, bv(b, b.ver[b.ch] || b.p)); if (v > .05) { lean++; if (G.cv.opts.some(o => o.id === "soft")) bad++; else if (!who0 && G.cv.opts.some(o => o.id === "ch:push")) who0 = m.id; } }
        G.cap = 4; G.met = {}; G.cv = null; talk(who0, b.id); const P = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }, foot = document.querySelector("#bar").getBoundingClientRect().top, opts = P(".meeting-response .cho"); const o = { lean, bad, top: P(".meeting-room").top, foot, end: opts.bottom, text: document.querySelector(".meeting-room").innerText.replace(/“[^”]*”/g, "") }; return o; });
      assert.ok(seen.lean > 5, JSON.stringify(seen)); assert.equal(seen.bad, 0); assert.ok(seen.top < 110, "top " + seen.top); assert.ok(seen.end <= seen.foot + 1, `answers end at ${seen.end}, bar at ${seen.foot}`); assert.doesNotMatch(seen.text, /\b(they|them|their)\b/i);
      const over = await p.evaluate(() => { cvAct("thanks"); if (G.cv.opts.length) cvAct("leave"); return { gone: !G.cv }; }); if (!over.gone) { const r = await p.evaluate(() => ({ b: document.querySelector(".cho-end button").getBoundingClientRect().bottom, f: document.querySelector("#bar").getBoundingClientRect().top })); assert.ok(r.b <= r.f, JSON.stringify(r)); }
    });
    await t.test("whatever a colleague says or asks for, every answer is on the screen and nothing covers it", async () => {
      await start(p, "office"); await p.evaluate(() => { tab = "Draft"; TXT = "Raise the income tax by 1 point on incomes over $200,000. Spend $300 million on education. Raise the minimum wage by $1."; DR = null; render(); an(); intro(); });
      await p.waitForFunction(() => ![...document.querySelectorAll("main.view > .c")].some(e => /Saving your career/.test(e.innerText)), null, { timeout: 15000 });
      for (const [w, h] of [[1138, 613], [1280, 720]]) { await p.setViewportSize({ width: w, height: h });
        const r = await p.evaluate(() => { const b = G.bills.filter(b => b.sp.id === 0).sort((a, b) => b.id - a.id)[0], n = {}, bad = []; tab = "Legislature"; G.foc = b.id;
          const look = (k, m) => { document.querySelector("main.view").scrollTop = 0; const foot = document.querySelector("#bar").getBoundingClientRect().top, B = [...document.querySelectorAll(".meeting-response button")].filter(x => x.getClientRects().length), say = document.querySelector(".meeting-transcript").getBoundingClientRect(); n[k] = (n[k] || 0) + 1; const low = Math.max(...B.map(x => x.getBoundingClientRect().bottom)), high = Math.min(...B.map(x => x.getBoundingClientRect().top)); if (!B.length || low > foot || say.bottom > high + 1 || say.height < 40) bad.push([k, m.nm, Math.round(low - foot), Math.round(say.bottom - high)]); };
          for (const m of members(b.ch).slice(0, 45)) { if (m.P || m.rv) continue; const go = () => { G.cap = 4; G.met = {}; G.cv = null; talk(m.id, b.id); msg = ""; if (G.cv) render(); return G.cv; }; if (!go()) continue; look("open", m); for (const i of G.cv.opts.map(o => o.id).filter(i => /^(ask|counter|soft|ch:push)$/.test(i))) { if (!go()) continue; cvAct(i); if (!G.cv) continue; msg = ""; render(); look(i === "ask" && G.cv.opts.length ? "offer" : i, m); } }
          return { n, bad }; });
        assert.ok(r.n.open > 20 && r.n.offer > 0 && r.n.counter > 0, JSON.stringify(r.n)); assert.deepEqual(r.bad, [], w + "x" + h); }
    });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await g.close(); }
});
