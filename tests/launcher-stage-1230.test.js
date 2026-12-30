"use strict";
// The most-played pages open the way "Life before politics" does: one large subject, one line that says what is happening, and something to do,
// all inside the window without scrolling. Drawing a page never changes the career.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
async function open(b, game, start, q, w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.errs = []; p.on("pageerror", e => p.errs.push(e.message));
  await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
  await p.evaluate(([start, q]) => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start }); G.intro = 0; for (let i = 0; i < q; i++) { if (G.en) enClose(); tick(1); } G.mm = []; msg = ""; }, [start, q]);
  return p;
}
// The Chamber leads with a coming vote; whether one is due in a given quarter depends on the career, so play on until there is one.
const untilVote = p => p.evaluate(() => { for (let i = 0; i < 8 && !G.bills.some(b => b.ch === pch() && b.st === "calendar"); i++) { if (G.en) enClose(); tick(1); } G.mm = []; msg = ""; });
const go = async (p, t) => { await p.evaluate(t => { tab = t; render(); const m = document.querySelector("main.view"); if (m) m.scrollTop = 0; }, t); await p.waitForTimeout(700); };
// page: [the subject, its headline, something to press]
const PAGES = {
  Office: [".dk-read", ".dk-read .pf>span>b", ".dk-read button"], Stories: [".bst-pic,.bst-p", ".bst .bst-t h3", ".bst button"], People: [".bst-p", ".bst h2", ".bst .bst-c button"],
  Laws: [".lw-first svg,.bst-p", ".bst:not(.lw-first) .bst-t h2,.bst:not(.lw-first) .bst-t h3,.lw-first>h3", ".bst button"], History: [".cp-first .cpf-face,.cpr-poster", ".cp-first h2,.cp-record h2", ".cpf-main button,.cp-first button,.cpr-poster button"],
  Legislature: [".lgx-seating", ".lgx-next", ".lgx-swing button,.lgx-seating button"], Elections: [".el-vs .vs-me", ".vs-verdict", ".el-vs summary,.el-vs button"]
};
for (const [w, h] of [[1706, 919], [1138, 613]]) test(`each most-played page opens on one subject, one headline and something to do at ${w}x${h}`, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: w === 1706 ? 30951 : 30952, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 5, w, h);
    for (const [t, [sub, head, act]] of Object.entries(PAGES)) {
      if (t === "Legislature") await untilVote(p); const before = await p.evaluate(() => JSON.stringify(G)); await go(p, t);
      const r = await p.evaluate(([sub, head, act]) => {
        const bar = Math.min(innerHeight, ...[...document.querySelectorAll("footer,.bot,.bottom")].map(e => e.getBoundingClientRect()).filter(q => q.height && q.top > innerHeight / 2).map(q => q.top));
        const seen = s => [...document.querySelectorAll(s)].filter(e => { const q = e.getBoundingClientRect(); return q.width > 30 && q.height > 8 && q.top >= 0 && q.top < bar; });
        const hs = seen(head); return { sub: seen(sub).length, head: hs.map(e => e.textContent.trim().slice(0, 60)), act: seen(act).filter(e => e.getBoundingClientRect().bottom <= bar + 40 || e.closest(".dk-read")).length, wide: document.documentElement.scrollWidth <= innerWidth, text: /undefined|NaN|\[object/.test(document.querySelector("main.view").textContent) };
      }, [sub, head, act]);
      assert.ok(r.sub >= 1, `${t}: the subject is on screen ${JSON.stringify(r)}`); assert.equal(r.head.length, 1, `${t}: one headline ${JSON.stringify(r)}`); assert.ok(r.act >= 1, `${t}: something to press ${JSON.stringify(r)}`); assert.equal(r.wide, true, t); assert.equal(r.text, false, t);
      assert.equal(await p.evaluate(() => { render(); return JSON.stringify(G); }), before, t + ": looking changes nothing");
    }
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("the lawbook opens closed, one law at a time, and the same row closes it", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30953, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 14, 1706, 919); await go(p, "Laws"); const rows = p.locator(".ch67-la .ch67-row"), shown = () => p.locator(".ch67-la .ch67-detail:visible").count();
    assert.ok(await rows.count() >= 2, "a lawbook to read"); assert.equal(await shown(), 0);
    await rows.nth(0).click(); assert.equal(await shown(), 1); assert.equal(await rows.nth(0).getAttribute("aria-expanded"), "true");
    const want = (await rows.nth(1).locator(".ch67-t").evaluate(e => e.firstChild.textContent)).trim(); await rows.nth(1).click(); assert.equal(await shown(), 1); assert.ok((await p.locator(".ch67-la .ch67-detail:visible h2").textContent()).includes(want), want); assert.equal(await rows.nth(0).getAttribute("aria-expanded"), "false");
    await rows.nth(1).click(); assert.equal(await shown(), 0); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("the campaign letter, the poll bar and the next vote carry the figures of the game", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30954, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 5, 1706, 919); await go(p, "Office");
    assert.match(await p.locator(".it-facts").first().textContent(), /Latest poll.*Campaign fund.*Election/s);
    await go(p, "Elections"); const bar = await p.evaluate(() => [...document.querySelectorAll(".vs-three>i")].map(e => parseFloat(e.style.width))); assert.equal(bar.length, 3); assert.ok(Math.abs(bar[0] + bar[1] + bar[2] - 100) < .3, "you, undecided and them make 100: " + bar); assert.match(await p.locator(".el-vs").innerText(), new RegExp(`${Math.round(bar[1])}% undecided`));
    assert.equal(await p.evaluate(() => stgYou("You never answered their request (Silas Ibarra wants your endorsement)", "Silas")), "You never answered Silas’s request"); assert.equal(await p.evaluate(() => stgYou("you campaigned with them.", "Lois")), "You campaigned with Lois");
    await untilVote(p); await go(p, "Legislature"); const v = await p.evaluate(() => ({ head: document.querySelector(".lgx-next").parentElement.textContent, y: +document.querySelector(".lgx-count .y b").textContent, need: +document.querySelectorAll(".lgx-count>span b")[3].textContent }));
    if (v.y < v.need) assert.match(v.head, new RegExp(`is ${v.need - v.y} votes? short`)); else assert.match(v.head, /has the votes today/);
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("a first bill is named the way a legislature names one, and a second one gets a numeral", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30955, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 1280, 720), t = x => p.evaluate(x => autoTitle(x), x);
    assert.equal(await t("Give a tax credit of $200 to every veteran."), "Veterans Tax Credit Act"); assert.equal(await t("Create a $200 child tax credit."), "Child Tax Credit Act"); assert.equal(await t("Build 20,000 homes over 5 years at $200,000 each."), "Home Building Act");
    assert.equal(await t("Grant $10 million to schools over 3 years."), "School Grants Act"); assert.equal(await t("Pay $500 a year to every veteran who served overseas"), "Pay $500 a year to every veteran who served overseas", "a narrower bill keeps its own words");
    assert.equal(await p.evaluate(() => { G.bills.push({ id: 9e5, t: "Veterans Tax Credit Act", sp: { id: 0 }, st: "committee", p: [], ver: {} }); const s = autoTitle("Give a tax credit of $200 to every veteran."); G.bills.pop(); return s; }), "Veterans Tax Credit Act II");
    // no starter bill is named with an order
    const all = await p.evaluate(() => [...STARTERS, ...STARTERS_F, ...STARTERS2, ...STARTERS2_F].map(x => autoTitle(x[0]))); assert.deepEqual([...new Set(all.filter(x => !/ Act$/.test(x)))], []);
  } finally { await b.close(); game.server.close(); }
});

test("a bill to sign says only what changed, and an hour with a colleague costs a slot and is remembered", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30956, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 5, 1706, 919); await go(p, "People");
    const btn = p.locator(".bst-people .bst-c button", { hasText: "Spend an hour with" }); assert.equal(await btn.count(), 1); const cap = await p.evaluate(() => G.cap);
    await btn.click(); assert.equal(await p.evaluate(() => G.cap), cap - 1); assert.equal(await p.locator(".bst-people .bst-c button", { hasText: "Spend an hour with" }).count(), 0, "not twice in a row"); assert.match(await p.locator(".bst-people .bst-t h2").textContent(), /^You made time for /);
    const said = await p.evaluate(() => { const x = { id: 9e5, t: "Health Test Act", lvl: "S", st: "sign", sp: { id: 0, p: "D" }, p: [{ t: "tax", k: "inc", d: .2 }, { t: "sp", k: "hlt", d: 100 }], fin: [{ t: "tax", k: "inc", d: .9 }, { t: "sp", k: "hlt", d: 100 }], ver: {} }; const d = document.createElement("div"); d.innerHTML = signH(x); return [...d.querySelectorAll(".sgn-l p.m")].map(e => e.textContent).join(" "); });
    assert.match(said, /It first said: Raise .* tax by 0\.2 points/); assert.ok(!/health/i.test(said), said);
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});
