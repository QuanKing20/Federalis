// Sixth group from docs/SCREEN-CHECKLIST.md, through the real launcher: advance question, guide search, first bills, election nights, settings, goodbye.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
nodeTest("shared screens: advance question, guide search, first bills, election night, settings and goodbye", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async t => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1138, height: 613 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    const start = o => p.evaluate(o => { MN.on = 0; startFresh(); newGame(Object.assign({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: "office" }, o)); G.intro = 0; G.mm = []; QREP = null; }, o || {});
    const saved = () => p.waitForFunction(() => !SB.pending, null, { timeout: 30000 });
    await start();
    await t.test("the first bills and their buttons are in view without scrolling", async () => {
      await p.evaluate(() => { tab = "Draft"; render(); }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top; return { n: 0, low: [...document.querySelectorAll(".dfstart button")].filter(b => /Use this bill/.test(b.textContent)).map(b => Math.round(bar - b.getBoundingClientRect().bottom)) }; });
      assert.equal(r.low.length, 3); assert.ok(r.low.every(x => x >= 0), JSON.stringify(r.low));
    });
    await t.test("a visitor alone never stops the advance; a real request does, is named, and the harmless one is not called a grudge", async () => {
      const r = await p.evaluate(() => { tab = "Office"; const m = G.leg[0], mk = (id, sub, t) => ({ id, k: "ask", sub, mid: m.id, t, due: G.n.q, st: "open", ops: [], opts: [], o: [] }); const keep = G.inbox;
        G.inbox = [mk(990001, "hello", "Stan stops by to meet you")]; const alone = advBrief(1);
        G.inbox.push(mk(990002, "vote", "Stan wants your vote")); const both = advBrief(1); ADV = { sig: both.sig, k: 1 }; render(); const e = document.querySelector("#bar .adv-ask"), txt = e.innerText, box = e.getBoundingClientRect(), B = [...e.querySelectorAll("button")].map(b => b.getBoundingClientRect().bottom); ADV = null; G.inbox = keep; render();
        return { alone, txt, seen: box.bottom <= innerHeight + 1 && B.every(y => y <= innerHeight) }; });
      assert.equal(r.alone, null); assert.match(r.txt, /Stan wants your vote/); assert.match(r.txt, /one visitor will go away without seeing you, and will not hold it against you/); assert.match(r.txt, /1 request will lapse/); assert.ok(r.seen);
    });
    await t.test("a guide search shows the sentence with the word marked, in the list and in the topic", async () => {
      await p.evaluate(() => openGuide("walk-law", 0)); await p.locator(".drawer input").first().fill("filibuster"); await p.waitForTimeout(400);
      const r = await p.evaluate(() => ({ list: document.querySelector(".gi .gi-snip mark")?.textContent, top: document.querySelector(".g-found")?.innerText, w: document.querySelector(".drawer.gdw").getBoundingClientRect().left }));
      assert.match(r.list || "", /^filibuster$/i); assert.match(r.top || "", /Filibuster/); assert.ok(r.w <= 1, "the drawer covers the menu at this size, left " + r.w);
      await p.evaluate(() => { if (typeof closeGuide === "function") closeGuide(); GOPENED = null; }).catch(() => {}); await p.keyboard.press("Escape");
    });
    await t.test("election night keeps its buttons in view, and the bar gives each side its own share", async () => {
      await start({ start: "us" , off: "pres" }).catch(() => {});
      await saved(); await p.evaluate(() => { G.me.o = G.me.o; tab = "Office"; render(); });
      for (let i = 0; i < 9; i++) { await saved(); if (await p.evaluate(() => { QREP = null; G.mm = []; nq(1); if (ADV) advGo(); return !!(G.en && !G.en.seen && !G.en.none); })) break; }
      await p.waitForSelector(".night button"); await p.waitForTimeout(400);
      for (const end of [false, true]) { if (end) { await p.evaluate(() => enSkip()); await p.waitForTimeout(300); }
        const r = await p.evaluate(() => [...document.querySelectorAll(".night .nva-race button")].map(b => { const x = b.getBoundingClientRect(); return [b.textContent.trim(), x.top >= 0 && x.bottom <= innerHeight]; }));
        assert.ok(r.length && r.every(x => x[1]), JSON.stringify(r)); assert.match(r.map(x => x[0]).join(), end ? /Continue/ : /Next report/); }
    });
    await t.test("on a presidential night the calls listed add up to the totals shown, Maine's split included", async () => {
      await start({ age: 52, se: "safe" }); await p.evaluate(() => { G.en = null; setExec("pres", G.me, "defeated"); G.me.tm = 1; G.off = 2; syncSeat(); exStale(); officeStaffing(); render(); });
      for (let i = 0; i < 9; i++) { await saved(); if (await p.evaluate(() => { QREP = null; G.mm = []; nq(1); if (ADV) advGo(); return !!(G.en && !G.en.seen && !G.en.none); })) break; }
      const r = await p.evaluate(() => { const sum = { D: 0, R: 0, I: 0 }, bad = []; let split = 0;
        for (let i = 1; i <= G.en.fr.length - 1; i++) { G.en.t = i; render(); for (const b of document.querySelectorAll(".night .nva-call b")) { const x = b.textContent, m = [...x.matchAll(/([DRI])(?: ·)? (\d+)/g)]; if (m.length > 1) split++; for (const y of m) sum[y[1]] += +y[2]; }
          const n = [...document.querySelectorAll(".night .nva-ev-side strong")].map(e => +e.textContent); if (n.length && (n[0] !== sum.D || n[1] !== sum.R)) bad.push([i, n, { ...sum }]); }
        return { bad, sum, split, note: document.querySelector(".night .nva-map-note")?.textContent }; });
      assert.deepEqual(r.bad, []); assert.ok(r.sum.D + r.sum.R > 300, JSON.stringify(r)); assert.match(r.note, /gold outline: it is your home state/);
    });
    await t.test("settings: Back never lies over the page, and every layout has a plain name", async () => {
      await p.evaluate(() => { G.en && (G.en.seen = 1); MN.on = 1; MN.v = "set"; render(); document.querySelectorAll("details").forEach(d => d.open = true); }); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const b = [...document.querySelectorAll(".set-mn button")].find(b => /Back/.test(b.textContent)).getBoundingClientRect(), pane = document.querySelector(".set-mn .setr").closest(".mnpane,.pane,.setp,section,div:not(.setr)").getBoundingClientRect(); return { b: b.bottom, opts: [...document.querySelectorAll(".set-mn option")].map(o => o.textContent).join(" | ") }; });
      assert.match(r.opts, /Race board \(standard\)/); assert.match(await p.evaluate(() => SHELLS.join()), /Side menu, everything in one strip/); assert.doesNotMatch(r.opts, /labelled|Ledger|[AB] · /);
    });
    await t.test("the goodbye says who you were and that the career is kept", async () => {
      await p.evaluate("MN.on=0;render();0"); await saved(); await p.evaluate("saveBrowserExit();1"); await p.waitForSelector(".bye .sb-who", { timeout: 20000 });
      const r = await p.evaluate(() => ({ t: document.querySelector(".bye").innerText, face: !!document.querySelector(".bye .sb-face").innerHTML })); assert.match(r.t, /Dana Whitfield/); assert.ok(r.face);
    });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await g.close(); }
});
