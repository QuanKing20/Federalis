"use strict";
// Pages a fresh reviewer scored under 3.5 on 2026-12-29: each named fault, checked in the real launcher.
const { test, before, after } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher"), skip = chromium ? false : "playwright is not installed";
let g, b, p;
before(async () => { if (skip) return; g = await openLauncher(); b = await chromium.launch(); p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); });
after(async () => { if (b) await b.close(); if (g) await g.close(); });
const career = (o = {}) => p.evaluate(o => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office", ...o }); G.intro = 0; MN.on = 0; G.mm = []; }, o);
const go = async (t, x) => { await p.evaluate(([t, x]) => { tab = t; G.mm = []; QREP = null; if (x) ESUB = x; render(); }, [t, x]); await p.waitForTimeout(500); };
test("the start screen says that the people are made up", { skip, timeout: 60000 }, async () => {
  const t = await p.evaluate(() => { const e = document.querySelector(".op-made-up"), r = e && e.getBoundingClientRect(); return e && { t: e.textContent, ok: r.height > 10 && r.bottom <= innerHeight && r.right <= innerWidth }; });
  assert.deepEqual(t, { t: "The people in this game are made up. Any likeness to a real person is a coincidence.", ok: true });
});
test("Economy and Nation give a state one rank and one color, and the first quarter compares instead of leaving a hole", { skip, timeout: 60000 }, async () => {
  await career(); await go("Economy", "st");
  const e = await p.evaluate(() => ({ cap: document.querySelector(".cp-valmap figcaption").textContent, tiles: [...document.querySelectorAll(".cp-tile .cp-tl-d")].map(x => x.textContent), bars: document.querySelectorAll(".cp-econ-vs .ev-r").length, fill: [...document.querySelectorAll(".cp-valmap svg path")].map(x => x.getAttribute("fill")).filter(x => /^#[0-9a-f]{6}$/.test(x || "") && !["#223140", "#394854"].includes(x) /* the District has no figure */).sort().join("|") }));
  await go("State");
  const n = await p.evaluate(() => ({ s: [...document.querySelectorAll(".cp-nation li small")].map(x => x.textContent), fill: [...document.querySelectorAll(".nation-atlas svg path")].map(x => x.getAttribute("fill")).filter(x => /^#[0-9a-f]{6}$/.test(x || "") && !["#223140", "#394854"].includes(x) /* the District has no figure */).sort().join("|"), dots: document.querySelectorAll(".cpn-same .cpn-me").length }));
  const rank = /(\d+(?:st|nd|rd|th) (?:lowest|highest) of 50)/.exec(n.s[0])[1];
  assert.ok(e.cap.includes("Ohio is " + rank), e.cap + " / " + n.s[0]); assert.equal(e.tiles[0], rank); assert.equal(e.tiles.length, 4); assert.ok(!e.tiles.includes("First reading")); assert.equal(e.bars, 4);
  assert.ok(e.fill.length > 300); assert.equal(e.fill, n.fill, "the two maps color every state alike");
  assert.deepEqual(n.s.slice(4), ["The same in every state so far", "The same in every state so far"]); assert.equal(n.dots, 0);
});
test("ranks: ties, ends and equal values", { skip, timeout: 60000 }, async () => {
  assert.deepEqual(await p.evaluate(() => [stRankSay([1, 2, 3, 4], 1), stRankSay([1, 2, 3, 4], 2), stRankSay([1, 2, 3, 4], 4), stRankSay([5, 5, 5], 5), nth(11), nth(12), nth(21), nth(43)]), ["lowest of 4", "2nd lowest of 4", "highest of 4", "the same in every state", "11th", "12th", "21st", "43rd"]);
});
test("first day: Stories offers three people to meet, Press does not list its one story twice, Energy has something to do", { skip, timeout: 60000 }, async () => {
  await career(); await go("Stories");
  assert.equal(await p.locator(".sty-meet>button").count(), 3); await p.locator(".sty-meet>button").first().click(); await p.waitForTimeout(400); assert.ok(await p.evaluate(() => PRO != null), "a card opens the person's file"); await p.evaluate(() => { PRO = null; render(); });
  await go("News"); const w = await p.evaluate(() => { const L = [...new Set(document.querySelector(".mp").innerText.split("\n"))], h = document.querySelector("#mp-headline").textContent; return { n: document.querySelector(".mp").innerText.split(h).length - 1, empty: /No items in the notebook/.test(document.querySelector(".mp").innerText), L: L.length }; });
  assert.equal(w.n, 1); assert.equal(w.empty, false);
  await go("Energy"); await p.locator(".en-open button").click(); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => ENSUB), "law");
});
test("citizen's Office: the briefing is as wide as the desk, and one button is gold", { skip, timeout: 60000 }, async () => {
  await career({ start: "citizen", age: 29, sd: 21, pri: ["edu", "hlt"] }); await go("Office");
  const r = await p.evaluate(() => { const w = s => Math.round(document.querySelector(s).getBoundingClientRect().width); return { d: w(".office-desk"), p: w(".office-path"), gold: [...document.querySelectorAll(".office-front button")].filter(e => e.getClientRects().length).filter(e => { const c = getComputedStyle(e), m = (c.backgroundColor + c.backgroundImage).match(/\d+/g).map(Number); return m[0] > 200 && m[1] > 150 && m[2] < 160; }).length }; });
  assert.equal(r.p, r.d); assert.equal(r.gold, 1);
});
test("in a window 778 px wide every page keeps its width", { skip, timeout: 60000 }, async () => {
  await career(); await p.setViewportSize({ width: 778, height: 745 });
  for (const [t, s] of [["Economy", ".cp-econ"], ["Energy", ".ch76-lead"], ["Justice", ".cp-justice"]]) { await go(t, "st"); const w = await p.evaluate(s => document.querySelector(s).getBoundingClientRect().width, s); assert.ok(w > 600, t + " " + w); }
  await p.setViewportSize({ width: 1706, height: 919 });
});
test("a tied Senate count says who breaks the tie, on the Office desk too", { skip, timeout: 60000 }, async () => {
  const src = await p.evaluate(async () => (await (await fetch("src/screens.js")).text())); assert.equal((src.match(/likely confirmed/g) || []).length, (src.match(/the Vice President can break the tie/g) || []).length);
});
test("page tabs follow the title and leave the picture at the top right free", { skip, timeout: 60000 }, async () => {
  await career(); await p.setViewportSize({ width: 1706, height: 919 });
  for (const [t, s] of [["Economy", ".economic-report>.subnav"], ["Energy", ".economic-report>.subnav"], ["Justice", ".economic-report>.subnav"], ["News", ".mp-nav"], ["Legislature", ".cir-mast-foot"], ["Courts", ".court-rules"], ["Elections", ".elh-figs"]]) { await go(t); const r = await p.evaluate(s => document.querySelector(s).getBoundingClientRect().right, s); assert.ok(r < 1320, t + " tabs end at " + Math.round(r)); }
});
test("Drafting reads title, then text, then the buttons", { skip, timeout: 60000 }, async () => {
  await career(); await go("Draft");
  const y = await p.evaluate(() => [".dft", "textarea", ".draft-actions", ".dfx-tray"].map(s => Math.round(document.querySelector(".draft-editor " + s).getBoundingClientRect().top)));
  assert.deepEqual(y, [...y].sort((a, b) => a - b)); assert.ok(y[2] - y[1] < 200, "an empty text box is short: " + y);
});
test("a legislator can act from the Executive page", { skip, timeout: 60000 }, async () => {
  await career(); await go("Executive"); assert.equal(await p.locator(".xg-from-b button").count(), 2);
  await p.locator(".xg-from-b button").first().click(); await p.waitForTimeout(400); assert.equal(await p.evaluate(() => tab), "Draft");
});
