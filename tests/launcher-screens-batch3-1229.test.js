// Fourth group from docs/SCREEN-CHECKLIST.md, through the real launcher: writing and filing a bill, an empty lawbook, and joining or leaving a race.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
const start = (p, how) => p.evaluate(how => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: how }); G.intro = 0; G.mm = []; render(); }, how);
// where a control sits, and whether something else lies on top of it
const box = (p, sel) => p.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), foot = document.querySelector("#bar").getBoundingClientRect().top, t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { top: r.top, bottom: r.bottom, foot, free: !!t && (t === e || e.contains(t)) }; }, sel);
const seen = b => assert.ok(b && b.top >= 0 && b.bottom <= b.foot + 1 && b.free, JSON.stringify(b));
nodeTest("writing a bill, an empty lawbook, and joining or leaving a race", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async t => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1138, height: 613 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await t.test("each step of writing a bill brings the next button into view", async () => {
      await start(p, "office"); await p.evaluate(() => { tab = "Draft"; render(); });
      await p.locator(".dfstart-card button").first().click(); await p.waitForTimeout(150); seen(await box(p, ".draft-actions button"));
      await p.evaluate(() => [...document.querySelectorAll(".draft-actions button")].find(b => /Analyze/.test(b.textContent)).click()); await p.waitForTimeout(150); seen(await box(p, ".cpd-next button"));
      const before = await p.evaluate(() => G.bills.length);
      await p.locator(".cpd-next button").click(); await p.waitForTimeout(150); seen(await box(p, ".dfconf .dff-go button.big"));
      assert.equal(await p.evaluate(() => document.querySelectorAll(".dfconf").length), 1); assert.equal(await p.evaluate(() => G.bills.length), before, "looking at the check files nothing");
      await p.locator(".dfconf .dff-go button.big").click(); assert.equal(await p.evaluate(() => G.bills.length), before + 1);
    });
    await t.test("an empty lawbook names the right government and puts the useful button first", async () => {
      const read = () => p.evaluate(async () => { tab = "Laws"; render(); await new Promise(r => setTimeout(r, 120)); const e = document.querySelector(".ch67-empty2"), pn = document.querySelector(".law-pending h3"); return { t: e.innerText, first: e.querySelector(".ch67-actions button").textContent.trim(), pend: pn ? pn.innerText : "" }; });
      await start(p, "office"); let r = await read(); assert.match(r.t, /Ohio/i); assert.equal(r.first, "Write my own bill"); assert.equal(await p.evaluate(() => document.querySelectorAll(".lw-card").length), 3, "three first bills to start from"); await p.locator(".lw-card").first().click(); assert.ok(await p.evaluate(() => tab === "Draft" && TXT.length > 10), "a card opens Drafting with its text"); await read(); assert.doesNotMatch(r.t, /Congress/);
      assert.ok(await p.evaluate(() => !!document.querySelector(".ch67-ws .law-baseline")), "the state's current rules are listed");
      await start(p, "citizen"); r = await read(); assert.equal(r.first, "Practice writing a bill");
      await p.evaluate(() => { G.off = 2; }); r = await read(); assert.match(r.t, /United States/i); assert.match(r.t, /Congress/); assert.doesNotMatch(r.t + r.pend, /legislature/); assert.equal(r.first, "See the bills"); assert.match(await p.evaluate(() => document.querySelector(".ch67-ws .law-baseline").innerText), /Two thirds of each chamber/);
    });
    await t.test("the race question names the office plainly and shows both answers without scrolling", async () => {
      await start(p, "citizen"); await p.evaluate(() => { tab = "Elections"; grS().sig = grSigNeed() + 4; cdAsk("seat"); }); await p.waitForTimeout(150);
      const r = await p.evaluate(() => { const e = document.querySelector(".cd-step"); return { h: e.querySelector("h3").innerText, t: e.innerText, n: document.querySelectorAll(".cd-step,.el-confirm").length }; });
      assert.equal(r.h, "Run for the state legislature?"); assert.equal(r.n, 1); assert.match(r.t, /petition qualifies you/); assert.doesNotMatch(r.t, /your office/); seen(await box(p, ".cd-step-go button")); seen(await box(p, ".cd-step-go button.s"));
      await p.locator(".cd-step-go button").first().click(); assert.equal(await p.evaluate(() => G.run), "seat");
      await p.evaluate(() => { tab = "Elections"; render(); cdAsk("none"); }); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => document.querySelector(".cd-step h3").innerText), "Leave this race?"); seen(await box(p, ".cd-step-go .cd-out"));
      await p.locator(".cd-step-go button.s").click(); assert.equal(await p.evaluate(() => G.run), "seat"); assert.equal(await p.locator(".cd-step").count(), 0);
    });
    await t.test("the petition drive counts money the same way as the top bar", async () => {
      await start(p, "citizen"); const r = await p.evaluate(() => { tab = "Elections"; render(); const top = [...document.querySelectorAll("header *")].find(e => /^Campaign funds/.test(e.textContent.trim()) && /\$/.test(e.textContent)), c0 = G.cr, have = document.querySelector("#petition .fd-res").textContent, cost = document.querySelector('[data-drive="rally"]').textContent; grPetition("rally"); return { top: top.textContent, have, cost, spent: mnyF((c0 - G.cr) * 1000), had: mnyF(c0 * 1000) }; });
      assert.ok(r.top.includes(r.had) && r.have.includes(r.had), JSON.stringify(r)); assert.ok(r.cost.includes("1 slot + " + r.spent), JSON.stringify(r));
    });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await g.close(); }
});
