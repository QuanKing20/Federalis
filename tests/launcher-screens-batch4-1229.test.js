// Fifth group from docs/SCREEN-CHECKLIST.md, through the real launcher: the Dispatch side menu and the two older Nation layouts.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
nodeTest("the side menu never covers the page and the older Nation maps lead with a large map", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async t => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1138, height: 613 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; tab = "Office"; stSet("shell", 2); render(); });
    await t.test("open or folded, hovered or not, the menu ends where the page starts, and every page is in it", async () => {
      for (const fold of [false, true]) { if (fold) await p.locator(".rail-pin").click();
        for (const hover of [false, true]) { await p.mouse.move(hover ? 20 : 700, hover ? 200 : 400); await p.waitForTimeout(260);
          const r = await p.evaluate(() => { const R = document.querySelector(".rail").getBoundingClientRect(), V = document.querySelector("main.view").getBoundingClientRect(), foot = document.querySelector(".rail .foot").getBoundingClientRect(), B = [...document.querySelectorAll(".rail nav .nv")]; return { over: R.right - V.left, w: R.width, n: B.length, tabs: TABS.length, hidden: B.filter(b => b.getBoundingClientRect().bottom > foot.top + 1).map(b => b.getAttribute("aria-label")), names: B.filter(b => b.querySelector("span:not(.nb)").getClientRects().length).length, titled: B.every(b => b.title && b.getAttribute("aria-label")) }; });
          assert.ok(r.over <= 1, JSON.stringify(r)); assert.deepEqual(r.hidden, []); assert.equal(r.n, r.tabs); assert.ok(r.titled); assert.equal(r.names, fold ? 0 : r.tabs); assert.ok(fold ? r.w < 90 : r.w > 150, "width " + r.w); } }
    });
    await t.test("both older Nation layouts show a large map first, full width, and a click on a state changes the panel", async () => {
      await p.evaluate(() => { stSet("shell", 0); });
      for (const [w, h] of [[1138, 613], [1280, 720], [1440, 900]]) for (const v of [1, 2]) { await p.setViewportSize({ width: w, height: h });
        const r = await p.evaluate(v => { stSet("nat", v); SSEL = null; tab = "State"; render(); const V = document.querySelector("main.view").getBoundingClientRect(), S = document.querySelector(".nv-nation").getBoundingClientRect(), M = document.querySelector(".nv-stage").getBoundingClientRect(), c = document.querySelector(".cp-nation").getBoundingClientRect(); return { full: S.width / V.width, share: M.width / S.width, top: M.top, foot: document.querySelector("#bar").getBoundingClientRect().top, first: M.top < c.top }; }, v);
        assert.ok(r.full > .9 && r.share > .55 && r.first, JSON.stringify([w, v, r])); assert.ok(r.foot - r.top > 210, "map is in the first view " + JSON.stringify([w, v, r])); }
      await p.locator('.nv-tile[aria-label^="TX"]').click(); assert.match(await p.locator(".nv-folio h3").innerText(), /Texas/); assert.doesNotMatch(await p.evaluate(() => document.querySelector(".nv-nation").innerText), /Albers|Equal-area/);
      await p.evaluate(() => stSet("nat", 0));
    });
    // Elections without a campaign opened on facts; the thing to do was below the fold, or missing, or the wrong one.
    await t.test("Elections opens on your next step: signatures for a citizen, filing for a member, a real choice for a governor", async () => {
      const start = (who, off) => p.evaluate(([who, off]) => { MN.on = 0; startFresh(); newGame({ st: off === 1 ? "MI" : "OH", pt: "D", sd: 21, ix: -40, se: who === "office" ? "safe" : "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: who }); G.intro = 0; G.mm = []; if (off) { if (off < 3) setExec(off === 1 ? "gov" : "pres", G.me, "defeated"); G.me.tm = 1; G.off = off; syncSeat(); } tab = "Elections"; render(); }, [who, off]);
      const step = () => p.evaluate(() => { const e = document.querySelector(".rk-next, .rk-next-pet"), bar = document.querySelector("#bar").getBoundingClientRect().top, b = e && e.querySelector("button"); return e ? { txt: e.innerText.replace(/\s+/g, " "), h: (e.querySelector("h2,h3") || {}).textContent, seen: !!b && b.getBoundingClientRect().top < bar - 30 } : null; });
      await start("citizen"); let r = await step(); assert.equal(r.h, "Collect 50 signatures to run for the state legislature"); assert.ok(r.seen, "a petition button is in the first view"); assert.match(await p.locator("#cp-road-t").innerText(), /^Your next chance: State legislative seat/);
      const c0 = await p.evaluate(() => petHave("seat")); await p.locator('.rk-next-pet button.best').click(); assert.ok(await p.evaluate(() => petHave("seat")) > c0);
      assert.equal(await p.evaluate(() => { const g = grFieldRoute(Math.max(0, grSigNeed() - petHave("seat"))); return !g || document.querySelector(".rk-next-pet button.best").dataset.drive === g.ids[0]; }), true, "the lit card is the one the tip names first");
      await start("office"); r = await step(); assert.match(r.h, /^Run again for the state legislature/); assert.ok(r.seen); await p.locator(".rk-next button").first().click(); assert.equal(await p.locator(".cd-step").count(), 1); await p.evaluate(() => { CD.ask = null; });
      await start("office", 1); r = await step(); assert.equal(r.h, "Build for 2030, when your seat is next on the ballot."); assert.match(r.txt, /You could run for president in 2028, but today it would be a long shot/); /* offices below the one held are left off the road (campaigns work), so no row needs "Not while you are governor" */ assert.deepEqual(await p.locator(".cp-road tbody th").evaluateAll(E => E.map(e => e.firstChild.textContent)), ["U.S. Senate", "Governor", "President"]); assert.doesNotMatch(await p.locator(".cp-road").innerText(), /15000/);
      await start("office", 5); assert.equal(await p.evaluate(() => calNext("uss") === seatYr()), true, "a sitting senator is told their own seat's year"); assert.ok(await p.evaluate(() => fame()) >= 76);
      await start("office", 2); assert.equal(await p.evaluate(() => Math.round(pwNid())), 95, "nearly every voter can rate a sitting President (Marquette, October 2021: 4% could not)");
    });
    await t.test("a routine save is reported in the side menu and never pushes the page down", async () => {
      await p.setViewportSize({ width: 1138, height: 613 }); await p.waitForFunction(() => !SB.pending);
      for (const rail of [1, 0]) { await p.evaluate(r => { stSet("shell", 1); stSet("rail", r); render(); }, rail);
      const at = () => p.evaluate(() => document.querySelector("main.view .rkv").getBoundingClientRect().top), a = await at();
      const n = await p.evaluate(() => { SB.pending = 1; render(); const e = document.getElementById("sb-status"), b = [...document.querySelectorAll(".rail nav .nv")].pop(), r = e.getBoundingClientRect(); return { txt: e.textContent, gap: r.top - b.getBoundingClientRect().bottom, over: r.right - document.querySelector(".rail").getBoundingClientRect().right }; }), b = await at();
      await p.evaluate(() => { SB.pending = 0; render(); }); assert.equal(b, a); assert.match(n.txt, /Saving your career/); assert.ok(n.gap >= 0 && n.over <= 0, JSON.stringify([rail, n])); }
    });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await g.close(); }
});
