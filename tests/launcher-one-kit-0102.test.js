"use strict";
// Rounds five to seven (2027-01-02): one kit of buttons, each page's subject whole in the owner's small window, nothing told twice. Real launcher.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let playwright = null; try { playwright = require("playwright"); } catch (_) {}
const ROOT = path.resolve(__dirname, "..");
test("one kit across the pages", { skip: !playwright && "Playwright is not installed" }, async t => {
  const L = require("../tools/qa/screens/lib.js"), { start } = require(ROOT + "/desktop-preview/tools/runtime-profile/launch.cjs");
  let g, port = 48900 + process.pid % 700; for (;; port++) { g = start(ROOT + "/desktop-preview", { desktop: true, testPort: port }); try { await g.listen(); break; } catch (e) { if (e.code !== "EADDRINUSE") throw e; } }
  const b = await playwright.chromium.launch(), p = await (await b.newContext({ viewport: { width: 1138, height: 613 } })).newPage(); t.after(async () => { await b.close(); await new Promise(r => g.server.close(r)); });
  await p.goto(g.url || `http://127.0.0.1:${port}/`); await p.waitForFunction(() => typeof newGame === "function" && typeof render === "function");
  await L.career(p, "legislator"); await p.evaluate(() => { TTL = ""; TXT = "Give a tax credit of $200 to every veteran."; an(); intro(); }); await L.adv(p, 3);
  const go = async tab => { await p.evaluate(t => { G.mm = []; QREP = null; ADV = null; tab = t; render(); }, tab); await p.waitForTimeout(700); };
  await t.test("the main button is the same gold on every page", async () => {
    for (const [tab, sel] of [["Laws", ".bst-law button"], ["State", ".cpn-go"], ["Economy", "button"], ["Energy", "button"], ["People", "button"]]) { await go(tab);
      const gold = await p.evaluate(s => [...document.querySelectorAll("#main-content " + s)].filter(b => b.getClientRects().length && getComputedStyle(b).backgroundColor === "rgb(239, 207, 138)").length, sel); assert.ok(gold >= 1, tab + " has no gold main button"); }
  });
  await t.test("Laws: the law at the head is not listed again until the book is searched or it is opened", async () => {
    await go("Laws"); const seen = () => p.evaluate(() => { const f = document.querySelector(".ch67-first"); return { first: f && f.getClientRects().length > 0, n: [...document.querySelectorAll(".ch67-row")].filter(r => r.getClientRects().length).length, all: document.querySelectorAll(".ch67-row").length, head: document.querySelector(".bst-law h2").textContent, t: f && f.querySelector(".ch67-t").textContent }; });
    let r = await seen(); assert.ok(r.all > 2, "the career has " + r.all + " laws"); assert.equal(r.first, false); assert.equal(r.n, r.all - 1); assert.ok(r.t.includes(r.head.trim()));
    await p.fill("#ch67-q", r.head.trim().slice(0, 14)); await p.waitForTimeout(200); r = await seen(); assert.equal(r.first, true, "a search finds it"); await p.fill("#ch67-q", ""); await p.waitForTimeout(200);
    await go("Laws"); await p.evaluate(() => { const r = document.querySelector(".ch67-row.on"); if (r) r.click(); }); await p.locator(".bst-law button", { hasText: "Read this law" }).click(); await p.waitForTimeout(300); r = await seen(); assert.equal(r.first, true, "Read this law opens it");
  });
  await t.test("Nation: a list stands level with its label", async () => {
    await go("State"); const d = await p.evaluate(() => { const mid = r => r.top + r.height / 2, s = document.querySelector("#c103-metric"), l = document.querySelector('label[for="c103-metric"]') || [...document.querySelectorAll(".nation-atlas h3 label")][0], u = document.querySelector("#c103-state"); return [Math.abs(mid(s.getBoundingClientRect()) - mid(l.getBoundingClientRect())), Math.abs(s.getBoundingClientRect().top - u.getBoundingClientRect().top)]; });
    assert.ok(d[0] <= 4 && d[1] <= 2, "off by " + d);
  });
  await t.test("Justice: the beds drawn are the share of prison beds in use", async () => {
    await go("Justice"); const r = await p.evaluate(() => ({ full: document.querySelectorAll(".bk-beds circle").length, want: Math.min(50, Math.round(G.S[G.home].jx.oc * 50)), left: Math.round(G.S[G.home].jx.cap - jsum(G.S[G.home].jx.inm)), says: document.querySelector(".cpj-row").textContent }));
    assert.equal(r.full, r.want); if (r.left > 1 && !/No beds|Over capacity/.test(r.says)) assert.ok(r.says.includes(r.left.toLocaleString("en-US") + " beds left"), r.says);
  });
  await t.test("the waiting bar gives each consequence its own line, and both buttons are in view", async () => {
    await go("Office"); const r = await p.evaluate(() => { const m = G.leg[0], mk = (id, sub) => ({ id, k: "ask", sub, mid: m.id, t: "Matter " + id, due: G.n.q, st: "open", ops: [], opts: [], o: [] }), keep = G.inbox; G.inbox = [mk(990001, "hello"), mk(990002, "vote")]; const a = advBrief(1); ADV = { sig: a.sig, k: 1 }; render(); const e = document.querySelector("#bar .adv-ask"), o = { n: a.ls.length, li: e.querySelectorAll(".adv-ls li").length, ok: [...e.querySelectorAll("button")].every(b => b.getBoundingClientRect().bottom <= innerHeight) }; ADV = null; G.inbox = keep; render(); return o; });
    assert.ok(r.n > 1, "more than one consequence"); assert.equal(r.li, r.n); assert.ok(r.ok);
  });
});
