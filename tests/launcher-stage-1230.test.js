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
    assert.match(await p.locator(".it-facts").first().textContent(), /(Latest|Primary) poll.*Campaign fund.*Election/s);
    await go(p, "Elections"); const bar = await p.evaluate(() => [...document.querySelectorAll(".vs-three>i")].map(e => parseFloat(e.style.width))); assert.equal(bar.length, 3); assert.ok(Math.abs(bar[0] + bar[1] + bar[2] - 100) < .3, "you, undecided and them make 100: " + bar); assert.match(await p.locator(".el-vs").innerText(), new RegExp(`${Math.round(bar[1])}% undecided`));
    assert.equal(await p.evaluate(() => stgMem({ nm: "Silas Ibarra" }, { t: "you never answered their request (Silas Ibarra wants your endorsement)" })), "You never answered Silas’s request"); assert.equal(await p.evaluate(() => stgMem({ nm: "Lois Park" }, { t: "you campaigned with them." })), "You campaigned with Lois");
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

test("on the Office desk no line prints over another, whoever brings the matter, and a justice's job can be read", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30957, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    let faces = 0;
    for (const [w, h] of [[1706, 919], [1138, 613]]) {
      const p = await open(b, game, "office", 7, w, h); await go(p, "Office"); const n = await p.locator("button.dk-q").count(); assert.ok(n >= 3, "matters on the desk: " + n);
      for (let i = 0; i < n; i++) { await p.evaluate(i => document.querySelectorAll("button.dk-q")[i].click(), i); await p.waitForTimeout(150);
        const r = await p.evaluate(() => { const box = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }, k = document.querySelector(".dk-read>.dk-kick"), t = document.querySelector(".dk-read .it>.row>.pf>span>b, .dk-read .office-story>div>b"); if (!k || !t || !k.offsetWidth) return null; const a = box(k), c = box(t); return { t: t.textContent, face: !!document.querySelector(".dk-staged .it>.row>.pf>button"), over: Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top), across: Math.min(a.right, c.right) - Math.max(a.left, c.left) }; });
        if (r) { faces += r.face; assert.ok(r.over <= 6 || r.across <= 0, w + ": " + JSON.stringify(r)); } }
      await p.context().close(); }
    assert.ok(faces >= 2, "matters brought by a person were looked at: " + faces);
    const p = await open(b, game, "office", 5, 1706, 919), c = await p.evaluate(() => { tab = "Executive"; render(); const d = document.createElement("div"); d.className = "xm-pick"; d.innerHTML = '<article class="pp-c"><p class="pp-role">Judge, age 56</p></article>'; document.querySelector("#main-content>*").append(d); return getComputedStyle(d.querySelector(".pp-role")).color.match(/\d+/g).map(Number); });
    assert.ok(Math.max(...c.slice(0, 3)) < 120, "dark ink on the cream card: " + c);
  } finally { await b.close(); game.server.close(); }
});

test("the first answers and every plan button are above the bottom bar at 1706x919, and nothing on the race page touches or wraps", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30958, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    let p = await open(b, game, "office", 3, 1706, 919), con = 0; const bar = () => p.evaluate(() => document.querySelector("#bar").getBoundingClientRect().top);
    for (const id of await p.evaluate(() => G.sx.st.filter(s => sxStatus(s).k === "decide").map(s => s.id))) {
      await p.evaluate(id => { tab = "Stories"; SXV = id; render(); document.querySelector(".main").scrollTop = 0; }, id); await p.waitForTimeout(700); await p.waitForFunction(() => ![...document.querySelectorAll("[data-chx]:not([data-done])")].some(e => e.offsetParent), null, { timeout: 30000 }); // an answer's forecast replaces its longer waiting line, later on a busy machine
      const r = await p.evaluate(() => { const f = document.querySelector(".bst-story .opts>.chx"), n = document.querySelector(".bst-story .ch67-face"), s = G.sx.st.find(x => x.id === SXV); return { t: s.t, k: s.k, bottom: f.getBoundingClientRect().bottom, band: n && n.className }; });
      assert.ok(r.bottom <= await bar(), "the first answer is in view: " + JSON.stringify(r)); if (r.k === "con") { con++; assert.match(r.band, /\bp-N\b/, "a constituent wears no party color"); } }
    assert.ok(con, "a constituent's story was looked at");
    await go(p, "Elections"); const top = await bar(), e = await p.evaluate(() => { const box = x => { const g = document.createRange(); g.selectNodeContents(x); return g.getBoundingClientRect(); }; return { btn: [...document.querySelectorAll(".career-tasks .camp-plan>button")].map(x => [Math.round(x.getBoundingClientRect().bottom), box(x).height]), li: [...document.querySelectorAll(".rk-track li")].map(li => [...li.querySelectorAll("*")].filter(x => !x.children.length && x.textContent.trim()).map(box)).map(L => [Math.min(...L.map(r => r.left)), Math.max(...L.map(r => r.right))]) }; });
    assert.ok(e.btn.length >= 3 && e.btn.every(([y, h]) => y <= top && h < 30), "plan buttons on one line above " + top + ": " + JSON.stringify(e.btn));
    assert.ok(e.li.length >= 3 && e.li.every((x, i) => !i || x[0] - e.li[i - 1][1] >= 8), "the dates stand apart: " + JSON.stringify(e.li)); await p.context().close();
    p = await open(b, game, "office", 3, 1138, 613); await go(p, "Elections"); const c = await p.evaluate(() => [...document.querySelectorAll(".vs-c")].map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; })); assert.equal(c.length, 2); assert.deepEqual(c[0], c[1], "both name plates are the same size"); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("a law says what it comes to for one household, by plain multiplication, and never for money that was not added", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30959, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 14, 1706, 919), before = await p.evaluate(() => { const L = h0().laws.find(l => l.items.length === 1) || h0().laws[0]; L.items = [{ st: "active", p: { t: "tax", k: "prop", d: -.15 }, out: {}, rt: {} }, { st: "active", p: { t: "sp", k: "inf", d: 11 }, out: {}, rt: { boundedDelta: 0 } }]; window.LAWT = L.title.replace(/^\[Federal\]\s*/, ""); return JSON.stringify(G); });
    await p.evaluate(() => { tab = "Laws"; render(); }); await p.waitForTimeout(300);
    const t = await p.evaluate(() => [...document.querySelectorAll(".ch67-row")].find(r => r.textContent.includes(LAWT)).querySelector(".ch67-felt").textContent);
    assert.equal(t, "$450 less tax a year on a home taxed at $300,000; the infrastructure money changed nothing, because it was already at its limit"); assert.equal(await p.evaluate(() => JSON.stringify(G)), before, "drawing changes nothing");
    const n = await p.evaluate(() => { const box = document.querySelector(".ch67-reg").getBoundingClientRect(); return [...document.querySelectorAll(".ch67-felt")].filter(e => e.getBoundingClientRect().right > box.right).length; }); assert.equal(n, 0); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

// Reviewer's list, 2026-12-30.
test("a face on an Executive tab never covers the title beside it, and the open matter is named", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30960, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"), p = await open(b, game, "office", 0, 1138, 613); await Q.career(p, "governor"); await Q.adv(p, 8);
    // two matters brought by real people, so that both tabs carry a face
    await p.evaluate(() => { const ids = [...Array(9000).keys()].filter(i => i && who(i)).slice(0, 2), L = officeWork().inbox.filter(i => i.k === "exec" && !i.bill && i.opts && i.opts.length > 1).slice(0, 2); L.forEach((it, i) => { it.mid = ids[i]; it.t = "Investigation into Kofi Ulrich"; }); });
    for (const [w, h] of [[1138, 613], [1280, 720], [778, 745], [840, 745], [960, 600], [1706, 919]]) {
      await p.setViewportSize({ width: w, height: h }); await go(p, "Executive");
      const r = await p.evaluate(() => ({ name: document.querySelector('.xg-now[role="tabpanel"]').getAttribute("aria-label"), on: document.querySelector(".xg-t.on b").textContent, tabs: [...document.querySelectorAll(".xg-t")].map(t => { const f = t.querySelector(".xg-r-f"), right = Math.max(...[f, ...f.querySelectorAll("*")].map(e => e.getBoundingClientRect().right)); return { face: !!f.querySelector("img,.pt,.pf-plate,svg:not(.ic)"), gap: t.querySelector(".xg-t-t").getBoundingClientRect().left - right }; }) }));
      assert.equal(r.name, r.on); assert.ok(r.tabs.some(t => t.face), w + ": a face is on a tab " + JSON.stringify(r.tabs)); assert.ok(r.tabs.length >= 2 && r.tabs.every(t => t.gap >= 4), w + "x" + h + ": " + JSON.stringify(r.tabs)); }
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("History out of office stays off the poster, a struck-down law is not called one that could be lost, and bill cards fit a narrow Chamber", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30961, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 30, 1706, 919);
    for (const back of [26, 24, 20]) { await p.evaluate(back => { G.off = -1; G.run = "none"; G.ms = [{ q: qlab(G.n.q - back), t: "Left office at the end of your term" }]; }, back); await go(p, "History");
      const r = await p.evaluate(() => { const box = document.querySelector(".cpr-poster").getBoundingClientRect(); return { right: box.right, texts: [...document.querySelectorAll(".cpr-mk b,.cpr-mk .cpr-t")].map(e => { const g = document.createRange(); g.selectNodeContents(e); return [e.textContent, g.getBoundingClientRect().left]; }) }; });
      assert.ok(r.texts.some(t => /^Left office/.test(t[0]))); assert.ok(r.texts.every(t => t[1] > r.right + 4), back + ": " + JSON.stringify(r)); }
    await p.context().close();
    const q = await open(b, game, "office", 2, 778, 745); await q.evaluate(() => { TTL = "Veterans, Farmers and Small Business Property Tax Relief and Accountability Act of 2027"; TXT = "Give a tax credit of $200 to every veteran."; an(); intro(); G.mm = []; }); await go(q, "Legislature");
    const w = await q.evaluate(() => { const m = document.querySelector("#main-content"); return [m.scrollWidth, m.clientWidth, document.querySelectorAll(".lgx-own .stg span").length]; }); assert.ok(w[2] >= 4, "the bill card is shown"); assert.ok(w[0] <= w[1] + 1, JSON.stringify(w));
    await q.evaluate(() => { const b = G.bills.find(b => b.lvl === "S" && b.ch === "SH") || G.bills[0]; b.st = "calendar"; b.ch = "SH"; HM = "b" + b.id; }); await go(q, "Legislature");
    const line = await q.evaluate(() => { const p = document.querySelector(".lgx-count p"), c = p.closest(".lgx-seating").getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(p); return [p.textContent, g.getBoundingClientRect().right, c.right, p.scrollWidth - p.clientWidth]; }); assert.ok(line[1] <= line[2] + 1 && line[3] <= 1, "the line under the count fits: " + JSON.stringify(line));
    await q.context().close();
    const l = await open(b, game, "office", 14, 1706, 919); const nm = await l.evaluate(() => { const L = h0().laws[h0().laws.length - 1]; h0().laws.splice(0, h0().laws.length, L); L.by = 9; L.sp = 9; const it = L.items[0]; L.items = [it]; it.blk = [{ c: 77, m: "void" }]; it.st = "void"; L.st = "struck"; window.LL = L; return L.title; });
    await go(l, "Laws"); const k = await l.evaluate(() => { const L = LL; return document.querySelector(".bst").textContent; }); assert.match(k, /A court struck this down/); assert.doesNotMatch(k, /could still strike/);
    assert.deepEqual([...q.errs, ...p.errs, ...l.errs], []);
  } finally { await b.close(); game.server.close(); }
});

test("choosing a National Security Adviser: three people to choose from, no poster of anyone, no radio studio, every button above the bar; People shows its answers in the same window", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30962, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"), p = await open(b, game, "office", 0, 1138, 613); await Q.career(p, "president"); await Q.adv(p, 3);
    await p.evaluate(() => { G.ex.nsa = null; G.sx.st = G.sx.st.filter(s => s.k !== "pns"); const s = STY.pns.mk(); SXV = s.id; sxAsk(s); G.mm = []; }); await go(p, "Stories");
    const r = await p.evaluate(() => { const c = document.querySelector('.ch67-card[data-sk="pns"]'), B = [...c.querySelectorAll("button")].filter(x => /^Appoint/.test(x.textContent.trim())); return { posters: c.querySelectorAll(".bst>.bst-p").length, art: c.querySelector(".bst-art").getAttribute("src"), low: B.map(x => x.getBoundingClientRect().bottom), bar: document.querySelector("#bar").getBoundingClientRect().top }; });
    assert.equal(r.posters, 0); assert.match(r.art, /president-office/); assert.equal(r.low.length, 3); assert.ok(r.low.every(y => y <= r.bar), JSON.stringify(r)); assert.deepEqual(p.errs, []); await p.context().close();
    const m = await open(b, game, "office", 0, 1138, 613); await Q.career(m, "legislator"); await m.evaluate(() => { TTL = ""; TXT = "Give a tax credit of $200 to every veteran."; an(); intro(); }); await Q.adv(m, 12); await m.evaluate(() => { G.mm = []; }); await go(m, "People");
    await m.evaluate(() => members(pch()).filter(x => !x.P).slice(0, 5).forEach((x, i) => { x.rel = i < 4 ? 9 + i : -6; })); await go(m, "People"); // who has warmed to the player depends on the career; the row is what is read here
    const c = await m.evaluate(() => { const T = [...document.querySelectorAll(".cp-tie")].filter(e => e.offsetWidth), bar = document.querySelector("#bar").getBoundingClientRect().top; return { rows: new Set(T.map(e => e.offsetTop)).size, n: T.length, act: [...document.querySelectorAll(".bst .bst-c button b, .bst button b")].filter(e => e.getBoundingClientRect().bottom <= bar).length }; });
    assert.ok(c.n >= 2 && c.rows === 1, JSON.stringify(c)); assert.ok(c.act >= 1, "an answer is in view: " + JSON.stringify(c)); assert.deepEqual(m.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("two bills to sign stand side by side with both answers in view, and no empty panel beside them", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30963, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"), p = await open(b, game, "office", 0, 1706, 919); await Q.career(p, "governor"); for (let k = 0; k < 20 && await p.evaluate(() => G.bills.filter(b => b.st === "exec" && b.lvl !== "F").length) < 1; k++) await Q.adv(p, 1); await p.evaluate(() => { G.mm = []; const L = G.bills.filter(b => b.lvl !== "F"); if (L.filter(b => b.st === "exec").length < 2) { const b = L.find(b => b.st !== "exec" && b.sp.id !== 0); b.fin = b.ver[b.ch] || b.p; b.st = "exec"; } /* a second bill beside the first */ }); await go(p, "Executive");
    const r = await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top; return { n: document.querySelectorAll(".xg-sheets>.xg-q").length, plates: [...document.querySelectorAll(".xg-sheets .bst-print")].filter(e => e.offsetWidth).length, ans: [...document.querySelectorAll(".xg-sheets button")].filter(e => /^(Sign|Veto)/.test(e.textContent.trim())).map(e => e.getBoundingClientRect().bottom <= bar) }; });
    assert.ok(r.n >= 2, "this career has two bills to sign"); assert.equal(r.plates, 0); assert.ok(r.ans.length >= 4 && r.ans.slice(0, 4).every(Boolean), JSON.stringify(r));
    await p.setViewportSize({ width: 1138, height: 613 }); await go(p, "Executive");
    assert.deepEqual(await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top; return [...document.querySelector(".xg-sheets .sgn").querySelectorAll("button")].filter(e => /^(Sign|Veto)/.test(e.textContent.trim())).map(e => e.getBoundingClientRect().bottom <= bar); }), [true, true], "in a short window the first bill's answers are in view"); for (const t of await p.evaluate(() => [...document.querySelectorAll(".sgn-d li:not(.sgn-g)")].map(e => e.textContent))) assert.match(t, /^(The post of .+ is empty, so |An acting .+ runs the department, which can carry it out\.$|.+[’]s? department (can carry it out\.$|will be slow and uneven; |is short of staff; ))/, t); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("an unopposed primary never prints an opponent at 0%, the campaign card's buttons are in view in a short window, and a corruption story says who alleges what", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30964, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"), p = await open(b, game, "office", 0, 1138, 613); await Q.career(p, "legislator"); await p.evaluate(() => { TTL = ""; TXT = "Give a tax credit of $200 to every veteran."; an(); intro(); }); await Q.adv(p, 12); await p.evaluate(() => { G.mm = []; }); await go(p, "Office");
    const r = await p.evaluate(() => { const f = document.querySelector(".it-facts"), bar = document.querySelector("#bar").getBoundingClientRect().top, F = seasonFacts(G.camp); return { alone: !F.opp && !F.p.opp, text: f.innerText, low: [...f.closest(".it").querySelectorAll("button")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect().bottom <= bar) }; });
    assert.ok(r.alone, "nobody runs against this member yet"); assert.match(r.text, /Nobody runs against you/); assert.doesNotMatch(r.text, /\b0%/); assert.ok(r.low.length >= 2 && r.low.every(Boolean), JSON.stringify(r));
    const s = await p.evaluate(() => { const a = G.ex.ag.S.find(a => headOf(a)), h = headOf(a), t = STY.cor.mk("S", a, h); return { why: t.why, h: h.nm, j: sxJr(t.cast.j.id).nm }; });
    assert.ok(s.why.startsWith(s.j) && s.why.includes("contracts") && s.why.includes("ties to " + s.h), s.why); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Executive at 778x745: the cabinet choice uses the whole panel with three candidates side by side, every other matter keeps a wide text column, and Sign and Veto are in view", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30965, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js");
    for (const role of ["president", "governor"]) {
      const p = await open(b, game, "office", 0, 778, 745); await Q.career(p, role); let cab = 0, most = 0, sawEm = false, kinds = new Set();
      for (let q = 0; q < 5; q++) {
        if (role === "governor" && q === 3) await p.evaluate(() => { // a seat on the state's high court, emergency powers and seven matters at once
          G.ct.vac.push({ lv: "S", i: 0 }); G.ex.em.S = { k: "Flood emergency", q0: G.n.q, q1: G.n.q + 2 }; const it = G.inbox.find(i => i.st === "open" && i.k === "exec"); ["Lawsuit: Realtors and Builders v. State of Michigan", "Clemency petition: Gus Cole, serving 10 years", "Investigation: Department of Labor", "The annual address"].forEach((t, i) => G.inbox.push(Object.assign({}, it, { id: 90000 + i, t }))); });
        await p.evaluate(() => { G.mm = []; tab = "Executive"; XGV.row = undefined; render(); }); await p.waitForTimeout(300);
        for (const k of await p.evaluate(() => { const K = [...document.querySelectorAll(".xg-t")].map(t => t.dataset.k); return K.length ? K : [""]; })) {
          if (k) { await p.evaluate(k => xgMat(k), k); await p.waitForTimeout(250); }
          const r = await p.evaluate(() => { const S = document.querySelector(".xg-now .bst"); if (!S) return null; const h = S.querySelector(".bst-t h2,.bst-t h3,.bst-t h4"), m = document.querySelector("#main-content"), bar = document.querySelector("#bar").getBoundingClientRect().top; return { cab: S.classList.contains("bst-cab"), kind: h && h.textContent, face: !!S.querySelector(":scope>.bst-p"), wide: S.querySelector(".bst-t").offsetWidth / S.offsetWidth, over: m.scrollWidth - m.clientWidth, head: h ? h.offsetWidth / S.offsetWidth : 1, c: [...S.querySelectorAll(".bst-cand")].map(e => { const q = e.getBoundingClientRect(); return [Math.round(q.top), Math.round(q.left), Math.round(q.width)]; }), low: [...S.querySelectorAll(".bst-cand button")].filter(e => /^Nominate/.test(e.textContent.trim())).map(e => Math.round(e.getBoundingClientRect().bottom - bar)) }; });
          const tabs = await p.evaluate(() => [...document.querySelectorAll(".xg-t")].map(t => [t.offsetWidth, Math.round(t.getBoundingClientRect().right - t.querySelector("small").getBoundingClientRect().right)])); assert.ok(tabs.every(t => t[0] >= 200 && t[1] >= 0), "every tab can be read: " + JSON.stringify(tabs)); most = Math.max(most, tabs.length);
          if (!r) continue; kinds.add(r.kind); sawEm = sawEm || await p.evaluate(() => { const e = document.querySelector(".xm-em"); return !!e && e.offsetWidth > 500; }); const say = role + " " + JSON.stringify(r); assert.ok(r.wide >= (r.face ? .65 : .9), say); assert.ok(r.over <= 1, say);
          if (r.cab) { cab++; assert.ok(r.head >= .6, say); assert.equal(r.c.length, 3, say); assert.ok(r.c.every(x => x[0] === r.c[0][0] && x[2] >= 180), say); assert.ok(r.low.length === 3 && (q > 1 || r.low.every(y => y <= 4)), say); } }
        await Q.adv(p, 1); }
      assert.ok(cab && kinds.size >= 3, role + " met " + [...kinds].join("; ")); if (role === "governor") { assert.ok(most >= 6, "many matters at once: " + most); assert.ok([...kinds].some(k => /Supreme Court|justice|court/i.test(k)), [...kinds].join("; ")); assert.ok(sawEm, "the emergency line was on the page"); }
      if (role === "governor") { await p.evaluate(() => { G.inbox = G.inbox.filter(i => i.id < 90000); }); await Q.adv(p, 1); for (let k = 0; k < 20 && await p.evaluate(() => G.bills.filter(b => b.st === "exec" && b.lvl !== "F").length) < 1; k++) await Q.adv(p, 1); await p.evaluate(() => { G.mm = []; tab = "Executive"; render(); }); await p.waitForTimeout(400); assert.deepEqual(await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top; return [...document.querySelector(".xg-sheets .sgn").querySelectorAll("button")].filter(e => /^(Sign|Veto)/.test(e.textContent.trim())).map(e => e.getBoundingClientRect().bottom <= bar); }), [true, true]); }
      assert.deepEqual(p.errs, []); await p.context().close(); }
  } finally { await b.close(); game.server.close(); }
});

test("Office with bills to sign: Sign and Veto begin in view at 1138x613 and 778x745, in a narrow window the open matter comes before the list, no card is cut, and picking the last one shows it", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30966, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"), p = await open(b, game, "office", 0, 1138, 613); await Q.career(p, "governor"); for (let k = 0; k < 20 && await p.evaluate(() => G.bills.filter(b => b.st === "exec" && b.lvl !== "F").length) < 1; k++) await Q.adv(p, 1); await p.evaluate(() => { G.mm = []; });
    for (const [w, h] of [[1138, 613], [778, 745]]) {
      await p.setViewportSize({ width: w, height: h }); await go(p, "Office");
      const r = await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top, m = document.querySelector("#main-content"); return { over: m.scrollWidth - m.clientWidth, y: [...document.querySelectorAll(".dk-read .sgn-c button")].map(e => Math.round(bar - e.getBoundingClientRect().top)) }; });
      assert.equal(r.y.length, 2); assert.ok(r.over <= 1 && r.y.every(y => y >= 60), w + ": " + JSON.stringify(r)); }
    const q = await p.evaluate(() => { const m = document.querySelector("#main-content").getBoundingClientRect(), L = [...document.querySelectorAll(".dk-q")].map(e => e.getBoundingClientRect()); return { n: L.length, cut: L.filter(r => r.left < m.left || r.right > m.right).length, first: document.querySelector(".dk-read").getBoundingClientRect().top < Math.min(...L.map(r => r.top)) }; }); assert.ok(q.n > 3 && !q.cut && q.first, JSON.stringify(q));
    await p.evaluate(() => { const L = document.querySelectorAll(".dk-q"); L[L.length - 1].click(); }); await p.waitForTimeout(400);
    const v = await p.evaluate(() => { const r = document.querySelector(".dk-read").getBoundingClientRect(); return [Math.round(r.top), document.querySelector(".top").getBoundingClientRect().bottom, document.querySelector(".dk-q.on") === [...document.querySelectorAll(".dk-q")].pop()]; }); assert.ok(v[0] >= v[1] - 2 && v[0] < 400 && v[2], "the picked matter is in view: " + v); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Elections: no plan card lets its words run off the card, and the race's steps never touch the line above them", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30967, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"); let cards = 0, steps = 0;
    for (const role of ["president", "legislator"]) { const p = await open(b, game, "office", 0, 1706, 919); await Q.career(p, role); await Q.adv(p, role === "president" ? 3 : 7); await p.evaluate(() => { G.mm = []; QREP = null; });
      for (const [w, h] of [[1706, 919], [1440, 900], [1280, 720], [1138, 613], [778, 745]]) { await p.setViewportSize({ width: w, height: h }); await go(p, "Elections");
        const r = await p.evaluate(() => { const bad = []; let c = 0; for (const e of document.querySelectorAll(".camp-plan")) { if (!e.offsetWidth) continue; c++; const box = e.getBoundingClientRect(), k = document.createRange(); for (const x of e.querySelectorAll("*")) for (const n of x.childNodes) { if (n.nodeType !== 3 || !n.nodeValue.trim() || !x.offsetWidth || x.offsetWidth < 3) continue; k.selectNodeContents(n); const t = k.getBoundingClientRect(); if (t.width && t.right > box.right + 1) bad.push(n.nodeValue.trim()); } }
          const s = document.querySelector(".vs-sure>summary"), f = document.querySelector(".rk-phase"), P = [...document.querySelectorAll(".el-vs .vs-row>*")].filter(x => x.offsetWidth && x.offsetWidth < 260).map(x => x.getBoundingClientRect());
          if (f && f.offsetWidth) for (const x of f.querySelectorAll("h2,b,small")) { const r = document.createRange(); r.selectNodeContents(x); const t = r.getBoundingClientRect(); if (t.width && P.some(q => t.left < q.right && t.right > q.left && t.top < q.bottom && t.bottom > q.top)) bad.push("on a poster: " + x.textContent); }
          return { bad, c, gap: s && f && s.offsetWidth && f.offsetWidth ? Math.round(f.getBoundingClientRect().top - s.getBoundingClientRect().bottom) : null }; });
        cards += r.c; if (r.gap != null) { steps++; assert.ok(r.gap >= 4, `${role} at ${w}: the steps start ${r.gap} px under "How sure is this?"`); } assert.deepEqual(r.bad, [], `${role} at ${w}`); }
      assert.deepEqual(p.errs, []); await p.close(); }
    assert.ok(cards >= 10 && steps >= 3, cards + " cards and " + steps + " step lines were looked at");
  } finally { await b.close(); game.server.close(); }
});

test("Stories: 'More on this' always holds the rest of the story, no sentence stops at a title, advisers stand side by side and the law is read on request", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30968, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const Q = require("../tools/qa/screens/lib.js"); let more = 0, law = 0, says = 0;
    for (const role of ["president", "governor", "legislator"]) { const p = await open(b, game, "office", 0, 1706, 919); await Q.career(p, role);
      for (const k of [4, 3, 4]) { await Q.adv(p, k); const ids = await p.evaluate(() => { G.mm = []; QREP = null; return sxOpen().map(s => s.id); });
        for (const id of ids) { await p.evaluate(id => { SXV = id; tab = "Stories"; render(); }, id); // Stories mounts on an animation frame. Wait for this specific case before reading it.
          const selected = '.sty-pane article[data-sid="' + id + '"] .bst-story';
          await p.locator(selected).waitFor({state:"attached",timeout:10000});
          const r = await p.locator(selected).evaluate((c, id) => { const s = G.sx.st.find(x => x.id === id); const n = t => String(t || "").replace(/\s+/g, " ").trim(), L = n((c.querySelector(".sty-why") || {}).textContent), d = c.querySelector(".bst-more:not(.sty-law)"), M = d ? n([...d.querySelectorAll("p")].map(p => p.textContent).join(" ")) : null;
            return { t: s.t, why: n(sxWhy(s)), L, M, law: [...c.querySelectorAll("p")].filter(p => /^The law: /.test(p.textContent.trim())).map(p => !!p.closest("details.sty-law")), says: c.querySelectorAll(".sty-says>p").length }; }, id);
          assert.ok(r.why.startsWith(r.L.slice(0, 20)), r.t + ": expected the selected story lead");
          assert.doesNotMatch(r.L, /\b(Gov|Sen|Rep|Dr|Lt|St)\.$/, r.t); assert.equal([r.L, r.M].filter(Boolean).join(" "), r.why, r.t + ": the lead and 'More on this' together are the whole text"); if (r.M !== null) { more++; assert.ok(r.M.length > 10, r.t + ": 'More on this' is empty"); }
          assert.ok(r.law.every(Boolean), r.t + ": the law is folded"); law += r.law.length; if (r.says) { says++; assert.equal(r.says, 2); } } }
      assert.deepEqual(p.errs, []); await p.close(); }
    assert.ok(more >= 3 && law >= 1 && says >= 1, `${more} longer stories, ${law} laws, ${says} pairs of advisers were read`);
  } finally { await b.close(); game.server.close(); }
});

test("Office at 778x745: whatever matter is open, its title and something to press or read about pressing are in view", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30969, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 778, 745); await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.off = 1; G.gov = G.me; syncSeat(); for (let i = 0; i < 4; i++) { if (G.en) enClose(); tick(1); } G.mm = []; QREP = null; });
    await go(p, "Office"); const n = await p.evaluate(() => document.querySelectorAll(".dk-q").length); assert.ok(n >= 6, n + " matters wait");
    for (let i = 0; i < n; i++) { await p.evaluate(i => { document.querySelectorAll(".dk-q")[i].click(); appMain().scrollTop = 0; }, i); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top, R = document.querySelector(".dk-read"), B = [...R.querySelectorAll("button")].find(e => e.offsetWidth && !/lnk/.test(e.className)); return { t: document.querySelector(".dk-q.on").textContent.slice(0, 50), read: Math.round(R.getBoundingClientRect().top), first: Math.round(B.getBoundingClientRect().top), bar }; });
      assert.ok(r.read < 330 && r.first < r.bar - 24, JSON.stringify(r)); }
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("a private meeting gives a long reply the room the answers leave: nothing is cut and no answer is under the bar", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30970, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 778, 745); const id = await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; QREP = null; TTL = ""; TXT = "Give a tax credit of $200 to every veteran."; tab = "Draft"; render(); an(); intro(); return G.bills.find(x => x.sp && x.sp.id === 0).id; });
    for (const [w, h] of [[778, 745], [1138, 613], [1280, 720]]) { await p.setViewportSize({ width: w, height: h }); let n = 0;
      for (const m of await p.evaluate(() => members("SH").filter(m => !m.P).map(m => m.id).filter((x, i) => i % 7 === 0 || i < 12))) {
        await p.evaluate(([m, id]) => { G.cap = 4; G.met = {}; G.cv = null; tab = "Legislature"; talk(m, id); proMeet(m); }, [m, id]); await p.waitForTimeout(220);
        const r = await p.evaluate(() => { const t = document.querySelector(".meeting-transcript"); if (!t) return null; return { cut: t.scrollHeight - t.clientHeight, under: Math.round(Math.max(...[...document.querySelectorAll(".meeting-room button")].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect().bottom)) - document.querySelector("#bar").getBoundingClientRect().top) }; });
        if (r) { n++; assert.ok(r.cut <= 1 && r.under <= 0, `${w}x${h}, member ${m}: ${JSON.stringify(r)}`); } }
      assert.ok(n > 15, n + " meetings"); }
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Chamber: the steps of a bill do not look like buttons, one gold button at a time, and the key names your seat only where you sit", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30971, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 1138, 613); await p.evaluate(() => { TTL = ""; TXT = "Give a tax credit of $200 to every veteran."; tab = "Draft"; render(); an(); intro(); G.mm = []; CHV = "SH"; G.foc = null; }); await go(p, "Legislature");
    const look = () => p.evaluate(() => { const bg = e => getComputedStyle(e).backgroundColor, S = [...document.querySelectorAll(".bc>.stg>span")].filter(e => e.offsetWidth), B = [...document.querySelectorAll("main.view button")].filter(e => e.offsetWidth && /^(Draft|Work on this bill)/.test(e.textContent.trim())); return { steps: S.map(bg), gold: B.filter(e => { const c = bg(e).match(/\d+/g).map(Number); return c[0] > 200 && c[1] > 150; }).map(e => e.textContent.trim()), key: document.querySelector("main.view").innerText.includes("your seat") }; });
    const r = await look(); assert.ok(r.steps.length >= 5 && r.steps.every(c => c === "rgba(0, 0, 0, 0)"), r.steps.join(" ")); assert.deepEqual(r.gold, ["Work on this bill"]); assert.ok(r.key, "the key names your seat");
    await p.evaluate(() => { CHV = "SS"; }); await go(p, "Legislature"); assert.ok(!(await look()).key, "you do not sit in the State Senate"); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Laws never says a bill still needs a hearing it has had, and a story's answer is one card whose label costs no extra line", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30973, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 1706, 919); await p.evaluate(() => { TTL = ""; TXT = "Give a tax credit of $200 to every veteran."; tab = "Draft"; render(); an(); intro(); G.mm = []; });
    const lead = async hn => { await p.evaluate(h => { const b = G.bills.find(x => x.sp && x.sp.id === 0); b.st = "committee"; b.hn = h; }, hn); await go(p, "Laws"); return p.locator("main.view .bst-law .bst-lead").first().textContent(); };
    assert.match(await lead(0), /has to hear it/); assert.match(await lead(1), /has held its hearing/);
    await p.evaluate(() => { for (let i = 0; i < 12 && !(G.sx.act || []).some(s => sxStatus(s).k === "decide"); i++) { G.mm = []; nq(1); } G.mm = []; QREP = null; }); await go(p, "Stories");
    await p.waitForFunction(() => [...document.querySelectorAll(".bst-story .opts>.chx>.chx-f")].some(e => e.dataset.done), null, { timeout: 20000 });
    const r = await p.evaluate(() => [...document.querySelectorAll(".bst-story .opts>.chx")].filter(c => !c.querySelector("button").disabled).map(c => { const a = getComputedStyle(c, "::after"), t = c.querySelector("button"), R = document.createRange(); R.selectNodeContents(t); return { pos: a.position, w: parseFloat(a.width), room: c.getBoundingClientRect().right - Math.max(...[...R.getClientRects()].map(q => q.right)) }; }));
    assert.ok(r.length >= 2, "answers to choose from"); for (const x of r) { assert.equal(x.pos, "absolute"); assert.ok(x.room >= 90, "the title keeps clear of its label: " + JSON.stringify(x)); } assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Elections: once filing has closed the page does not say an office is open to you this year", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30975, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 1138, 613); await p.evaluate(() => { setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); G.camp = null; G.run = "none"; G.mm = []; tab = "Office"; }); const head = async () => { await go(p, "Elections"); return p.evaluate(() => [filingOpen(), document.querySelector(".cdp-h").innerText]); };
    const a = await head(); assert.equal(a[0], true); assert.match(a[1], /open to you in 2028|Which office do you want in 2028/);
    await p.evaluate(() => { for (let i = 0; i < 8 && filingOpen(); i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; QREP = null; });
    const z = await head(); assert.equal(z[0], false); assert.match(z[1], /What a run takes/); assert.doesNotMatch(z[1], /open to you|do you want|deadline/); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("one fact once: a campaign warning gives figures and no false deadline, an open story is not listed under itself, and a hopeless count says so", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30977, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 5, 1138, 613);
    const card = await p.evaluate(() => { const C = G.camp; const it = { id: 990001, k: "camp", sub: "behind", race: C.id, st: "open", due: G.n.q + 2, t: "You trail X: 46% to 51%", body: "Latest published poll: you 46%, X 51%.\nYou are behind.\n\nSince last quarter: your standing is down 2.0 points.", opts: [{ id: "hq", l: "Open campaign headquarters" }, { id: "later", l: "Not now" }] }; const d = document.createElement("div"); d.innerHTML = itemH(it); return d.textContent; });
    assert.doesNotMatch(card, /quarters left|Latest published poll/); assert.match(card, /Campaign fund/); assert.match(card, /in \d quarters?/); assert.match(card, /down 2\.0 points/);
    for (let i = 0; i < 12; i++) { if (await p.evaluate(() => (G.sx.st || []).filter(s => s.open && sxStatus(s).k === "decide").length >= 1)) break; await p.evaluate(() => { if (G.en) enClose(); G.mm = []; tick(1); G.mm = []; QREP = null; }); }
    await go(p, "Stories");
    const r = await p.evaluate(() => ({ on: [...document.querySelectorAll(".sty-row.on")].filter(e => e.offsetWidth).length, big: !!document.querySelector(".bst-story"), secs: [...document.querySelectorAll(".sty-sec")].filter(e => e.offsetWidth).map(e => [+e.querySelector("i").textContent, e.querySelectorAll(".sty-row:not(.on)").length]) }));
    assert.ok(r.big, "a story stands open"); assert.equal(r.on, 0); for (const [n, rows] of r.secs) assert.equal(n, rows, "the count is the rows under it");
    await untilVote(p); await go(p, "Legislature"); const c = await p.evaluate(() => { const e = document.querySelector(".lgx-count"); if (!e) return null; const n = [...e.querySelectorAll("b")].map(x => +x.textContent), q = e.querySelector("p"); return { n, t: q.textContent, cut: q.scrollWidth > q.clientWidth + 1 }; });
    assert.ok(c, "a count is on the page"); assert.equal(/would not pass it/.test(c.t), c.n[0] + c.n[1] < c.n[3] && c.n[1] > 0, JSON.stringify(c)); assert.equal(c.cut, false); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Nation names the best and worst of every measure it shows, and the Chamber fits a page at 200% zoom", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30979, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 4, 640, 360);
    const bad = await p.evaluate(() => { const K = [["unemployment", "u", -1], ["average pay", "w", 1], ["poverty", "pov", -1], ["home price", "h", -1], ["voter mood", "mood", 1], ["net migration", "mig", 1]], out = []; let late = 0; tab = "Nation";
      for (const id of Object.keys(G.S)) { SSEL = id; const d = document.createElement("div"); d.innerHTML = cpNationH(); const h = d.querySelector("h3").textContent, m = / does best on (.+) and worst on (.+)$/.exec(h); if (!m) continue; const R = Object.fromEntries(K.map(([l, k, g]) => [l, (() => { const x = Object.values(G.S).map(s => s[k]), hi = Math.max(...x), lo = Math.min(...x); return hi - lo < 1e-9 ? null : (G.S[id][k] - x.reduce((a, b) => a + b, 0) / x.length) * g / (hi - lo); })()]).filter(e => e[1] !== null)), v = Object.values(R); if (Math.abs(R[m[1]] - Math.max(...v)) > 1e-9 || Math.abs(R[m[2]] - Math.min(...v)) > 1e-9) out.push([h, R]); if (/voter mood|net migration/.test(h)) late++; } return { out, late }; });
    assert.deepEqual(bad.out, []); assert.ok(bad.late > 0, "mood and migration can win too");
    await go(p, "Legislature"); const wide = await p.evaluate(() => [...document.querySelectorAll("main.view .cir-mast *, main.view .lgx-swing, main.view .lgx-biz-row, main.view .lgx-biz-acts, main.view .lgx-biz-list")].filter(e => e.offsetWidth && getComputedStyle(e).display !== "inline" && !["SELECT", "BUTTON"].includes(e.tagName) && getComputedStyle(e).position !== "absolute" && (e.scrollWidth > e.clientWidth + 2 || e.getBoundingClientRect().right > innerWidth + 1)).map(e => e.className + " " + e.clientWidth + " " + e.scrollWidth));
    assert.deepEqual(wide, []); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Stories: a story picked far down the list, by mouse or keyboard, comes into view with the keyboard on its headline", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30983, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    for (const [w, h] of [[1706, 919], [1138, 613], [778, 745]]) {
      const p = await open(b, game, "office", 12, w, h); await go(p, "Stories");
      for (const how of ["mouse", "Enter"]) {
        await p.waitForFunction(() => { const L = [...document.querySelectorAll("[data-chx]")].filter(e => e.offsetParent); return L.every(e => e.dataset.done); }, null, { timeout: 20000 });
        const t = await p.evaluate(() => { const L = [...document.querySelectorAll(".sty-row:not(.on)")].filter(e => e.checkVisibility({ contentVisibilityAuto: false }) && !e.closest("details:not([open])")), r = L[L.length - 1], m = appMain(); if (!r) return null; r.scrollIntoView({ block: "center" }); r.focus({ preventScroll: true }); const q = r.getBoundingClientRect(), s = document.querySelector(".sty-pane h3").getBoundingClientRect(); return { id: r.dataset.file, x: q.left + q.width / 2, y: q.top + q.height / 2, off: s.bottom < m.getBoundingClientRect().top }; });
        assert.ok(t, "another story to pick"); if (h === 613) assert.ok(t.off, "the open story is out of sight before the pick");
        if (how === "mouse") await p.mouse.click(t.x, t.y); else await p.keyboard.press("Enter");
        await p.waitForFunction(id => { const c = document.querySelector(`.sty-pane [data-sid="${id}"]`), k = c && c.querySelector("h3"); return k && document.activeElement === k; }, t.id, { timeout: 8000 }); await p.waitForTimeout(500);
        const r = await p.evaluate(id => { const k = document.querySelector(`.sty-pane [data-sid="${id}"] h3`), q = k.getBoundingClientRect(), o = document.elementFromPoint(q.left + 20, q.top + q.height / 2); const bar = document.querySelector("header.top").getBoundingClientRect(); return { hit: !!o && k.contains(o), under: bar.top < 5 && q.top < bar.bottom - 1, focus: document.activeElement === k, gap: Math.max(0, ...[...document.querySelectorAll(".sty-sec")].filter(e => e.offsetWidth).map(e => { const L = [...e.children].filter(c => c.offsetHeight); return Math.round(e.getBoundingClientRect().bottom - L[L.length - 1].getBoundingClientRect().bottom); })) }; }, t.id);
        assert.deepEqual([r.hit, r.under, r.focus], [true, false, true], `${w}x${h} ${how}`); assert.ok(r.gap <= 24, "no empty space under a group: " + r.gap);
      }
      // the keyboard is given to the headline once: moved on to something else, it stays there
      const kept = await p.evaluate(async () => { const r = [...document.querySelectorAll(".sty-row:not(.on)")].find(e => e.checkVisibility({ contentVisibilityAuto: false }) && !e.closest("details:not([open])")), id = r.dataset.file; r.click(); const t0 = performance.now(); while (performance.now() - t0 < 6000) { const h = document.querySelector(`.sty-pane [data-sid="${id}"] h3`); if (h && document.activeElement === h) break; await new Promise(q => requestAnimationFrame(q)); } const b = document.querySelector(".sty-row:not(.on)"); b.focus({ preventScroll: true }); for (let i = 0; i < 15; i++) await new Promise(q => requestAnimationFrame(q)); return document.activeElement === b || document.activeElement.className; });
      assert.equal(kept, true, `${w}x${h}: the keyboard stays where it was moved`);
      assert.deepEqual(p.errs, []); await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});

test("Elections: a long verdict and its opened small print stay clear of the race calendar", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30985, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 1706, height: 919 } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 12, ix: -40, se: "comp", nm: "Dana Reyes", age: 50, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; QREP = null; });
    for (const [w, h] of [[1706, 919], [1500, 900], [1440, 900]]) {
      await p.setViewportSize({ width: w, height: h }); await go(p, "Elections");
      for (const open of [false, true]) { const r = await p.evaluate(async o => { const m = document.querySelector(".vs-mid"), d = m.querySelector(".vs-sure"); d.open = o; await new Promise(r => setTimeout(r, 200)); return [m.querySelector(".vs-verdict").textContent, Math.round(document.querySelector(".rk-phase").getBoundingClientRect().top - Math.max(...[...m.children].filter(e => e.offsetHeight).map(e => e.getBoundingClientRect().bottom)))]; }, open);
        assert.ok(r[0].length > 30, "a long verdict: " + r[0]); assert.ok(r[1] >= 8, `${w} ${open ? "open" : "closed"}: ${r[1]} px`); }
    }
  } finally { await b.close(); game.server.close(); }
});

test("one fact once: the Chamber's count, a story's deadline in Office, a race whose filing has closed, and how a nominee judges", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30987, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 1, 1138, 613);
    // the first quarter, in the first term too (this career may lose its seat), with a bill up for a vote here and a story waiting in Office
    for (let i = 0; i < 16; i++) { await go(p, "Legislature"); if (await p.evaluate(() => !!document.querySelector(".lgx-count") && !!document.querySelector(".lgx-biz-row.shown") && dkQueue(officeWork()).some(x => x.k[0] === "s"))) break; await p.evaluate(() => { if (G.en) enClose(); G.mm = []; tick(1); G.mm = []; QREP = null; }); }
    const c = await p.evaluate(() => { const bill = document.querySelector(".lgx-biz-row.shown"), L = document.querySelector(".lgx-count"), row = [...L.querySelectorAll("span")].map(e => Math.round(e.getBoundingClientRect().bottom)), yea = L.querySelector(".y b").textContent;
      return { yea, seats: document.querySelector(".lgx-plan .hc").textContent, n: members(pch()).length, card: bill && bill.querySelector(".lgx-biz-proj").textContent, rows: new Set(row).size, wide: document.documentElement.scrollWidth <= innerWidth }; });
    assert.equal(+c.seats, c.n, "the well of the chamber counts seats"); assert.ok(c.card !== null, "a bill is shown on the seats"); assert.equal(c.card.trim(), "", "its card does not repeat the count"); assert.equal(c.rows, 1, "the four figures stand on one line"); assert.ok(c.wide);
    await go(p, "Office");
    const list = await p.evaluate(() => dkQueue(officeWork()).filter(x => x.k[0] === "s").map(x => [x.due, sxStatus(G.sx.st.find(s => "s" + s.id === x.k)).left]));
    assert.ok(list.length, "a story waits in Office"); for (const [due, left] of list) assert.equal(due, left <= 0 ? "this quarter" : left === 1 ? "by next quarter" : left + " quarters");
    const q = await open(b, game, "office", 6, 1706, 919); await q.evaluate(() => { setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); G.camp = null; G.run = "none"; for (let i = 0; i < 8 && filingOpen(); i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; QREP = null; }); await go(q, "Elections");
    const r = await q.evaluate(() => { const e = document.querySelector(".cp-road"); return [filingOpen(), e.querySelectorAll("td .cp-past").length, e.querySelectorAll("td .cp-wait").length, e.innerText]; });
    assert.equal(r[0], false); assert.ok(r[1] > 0, "a closed race has its own mark"); assert.equal(r[3].match(/Filing for 2028 has closed/g).length, 1); assert.equal(/Cannot run yet/.test(r[3]), r[2] > 0, "the key lists only marks on the chart");
    const h = await q.evaluate(() => { const m = [{ me: "text" }, { me: "def" }].map((x, i) => Object.assign({}, members("SS")[i], { me: x.me, ph: 0, int: .9 })); const d = document.createElement("div"); d.innerHTML = nomineesH({ id: 1, t: "x" }, { l: "S", cands: m }); return d.innerText || d.textContent; });
    assert.match(h, /exact words of a law/); assert.match(h, /choices to lawmakers/); assert.deepEqual([...p.errs, ...q.errs], []);
  } finally { await b.close(); game.server.close(); }
});

test("Elections: with five plans every Choose button is in the first view of a wide window", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30989, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 4, 1706, 919); await go(p, "Elections");
    const r = await p.evaluate(() => { const bar = document.querySelector("#bar").getBoundingClientRect().top, B = [...document.querySelectorAll(".camp-plan>button")].slice(0, 5).map(e => e.getBoundingClientRect()); return { n: document.querySelector(".career-tasks").dataset.n, bar, low: Math.max(...B.map(q => q.bottom)), high: Math.min(...B.map(q => q.bottom)), wide: [...document.querySelectorAll(".camp-plan")].slice(0, 5).every(e => e.scrollWidth <= e.clientWidth + 1) }; });
    assert.equal(r.n, "5"); assert.ok(r.low <= r.bar, `${r.low} below the bar at ${r.bar}`); assert.ok(r.low - r.high < 2, "the buttons stand on one line"); assert.ok(r.wide);
    // where one row would run under the bottom bar, the first three plans stay in full view
    for (const [w, h] of [[1600, 900], [1600, 918], [1920, 1080]]) { await p.setViewportSize({ width: w, height: h }); await go(p, "Elections"); const s = await p.evaluate(() => [Math.max(...[...document.querySelectorAll(".camp-plan>button")].slice(0, 3).map(e => e.getBoundingClientRect().bottom)), document.querySelector("#bar").getBoundingClientRect().top]); assert.ok(s[0] <= s[1], `${w}x${h}: ${s}`); }
    const say = await p.evaluate(() => { for (let i = 0; i < 8 && filingOpen(); i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; G.camp = null; G.run = "none"; return rkNext(); }); assert.match(say, /Filing for 2028 has closed\.<\/h2>/); assert.doesNotMatch(say, /Until then/); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("People: a long bill title in the headline does not push the list of colleagues out of the window", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30991, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 12, 1440, 900);
    // Give the first colleague a vote memory for a real bill. The career may have no such vote yet.
    await go(p, "People");
    await p.evaluate(() => {
      const m = who(STGT[0].id), bill = [...G.bills, ...(G.done || [])].find(b => b.t && b.t.length < 60);
      m.rel = 100;
      m.mem = [{ q: G.n.q, w: 2, t: "voted for your " + bill.t }];
      STGP = m.id;
    });
    const at = async t => { await go(p, "People"); await p.evaluate(t => { const old = /“([^”]+)”/.exec(document.querySelector(".bst h2").textContent)[1]; for (const y of [...G.bills, ...(G.done || [])]) if (y.t === old) y.t = t; for (const c of CHALL) for (const m of members(c)) for (const e of m.mem || []) if (e.t) e.t = e.t.replace(old, t); }, t); await go(p, "People"); return p.evaluate(() => { const h = document.querySelector(".bst h2"); return { t: h.textContent, h: Math.round(h.getBoundingClientRect().height), bst: Math.round(document.querySelector(".bst").getBoundingClientRect().height) }; }); };
    const a = await at("Health Act"), z = await at("Schools Investment Act of Ohio");
    assert.match(a.t, /Health Act/); assert.match(z.t, /Schools Investment Act of Ohio/); assert.ok(z.t.length > 45, z.t); assert.equal(z.h, a.h); assert.equal(z.bst, a.bst); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Stories: an answer that has to be read again keeps the height it had, so the rows below do not move", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30993, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 5, 1440, 900);
    for (let i = 0; i < 16 && !await p.evaluate(() => sxOpen().some(s => sxStatus(s).k === "decide")); i++) await p.evaluate(() => { if (G.en) enClose(); G.mm = []; tick(1); G.mm = []; QREP = null; });
    await p.evaluate(() => { sxOpenFile(sxOpen().find(s => sxStatus(s).k === "decide").id); }); await go(p, "Stories");
    await p.waitForFunction(() => { const L = [...document.querySelectorAll(".dec [data-chx]")].filter(e => e.offsetParent); return L.length > 1 && L.every(e => e.dataset.done); }, null, { timeout: 20000 });
    const r = await p.evaluate(() => { clearTimeout(CXT); CXT = 1; const step = chxFirst; chxFirst = () => {}; CXC.clear(); render(); chxFirst = step; return new Promise(d => setTimeout(() => d([...document.querySelectorAll(".dec .chx>.chx-r")].filter(e => e.offsetParent && e.style.minHeight).map(e => [e.style.minHeight, getComputedStyle(e).minHeight])), 100)); });
    assert.ok(r.length > 1, "answers being read again"); for (const [want, got] of r) assert.equal(got, want); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("a settled story leads with what happened, and dates, names and the player's own election are said plainly", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30995, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 12, 1138, 613);
    // one story of the player's own, closed by events: nothing to answer
    await p.evaluate(() => { for (const s of G.sx.st) s.open = 0; const s = sxMake("site", G.home, {}, { bid: 0 }, "Heritage Systems needs a site and is comparing Ohio and Nevada."); s.t = "Heritage Systems shops a 2,200-job plant"; s.open = 1; s.log = [{ q: G.n.q - 3, t: "Heritage Systems shortlists Ohio, Nevada." }, { q: G.n.q - 1, t: "Heritage Systems chooses Nevada." }]; globalThis.SID = s.id; });
    const quiet = await p.evaluate(() => sxStatus(G.sx.st.find(s => s.id === SID)).a == null); assert.ok(quiet, "the story asks nothing");
    await go(p, "Stories");
    const r = await p.evaluate(() => { const d = document.querySelector(".sty-desk"), bar = document.querySelector("#bar").getBoundingClientRect().top; return { h: document.querySelector(".bst-story h3").textContent, steps: [...document.querySelectorAll(".sty-steps li")].map(e => e.textContent), top: document.querySelector(".ch67-counts").textContent, desk: d && d.textContent, in: d && d.getBoundingClientRect().bottom <= bar - 10, n: officeWork().total }; });
    assert.equal(r.h, "Heritage Systems chooses Nevada"); assert.equal(r.steps.length, 1, "the headline is not listed again"); assert.match(r.steps[0], /^Q\d \d{4}Heritage Systems shortlists/); assert.match(r.top, /Nothing here needs an answer/); assert.ok(r.n > 0); assert.match(r.desk, r.n === 1 ? /the decision/ : new RegExp(`the ${r.n} decisions`)); assert.ok(r.in, "the button is in view");
    await p.click(".sty-desk"); assert.equal(await p.evaluate(() => tab), "Office");
    assert.doesNotMatch(await p.evaluate(() => document.querySelector("main").innerText), /So far:/);
    // the page of colleagues opens on somebody with a painting when one is as warm as the warmest, and never on a colder one for the picture's sake
    const face = await p.evaluate(() => { const M = [[9, 1], [7, 2], [1, 3]].map(([rel, id]) => ({ id: 900000 + id, nm: "Test Person" + id, rel, mem: [{ t: "x", q: 1 }], p: "D" })), was = pfPick, own = G.me.pos; const run = has => { pfPick = m => has.includes(m.id) ? { id: 1 } : null; const h = String(peopleCoalitionH).match(/best=(dealt\.find\([\s\S]*?\|\|dealt\[0\])/)[1]; return Function("dealt", "drawn", "return " + h)(M, m => !!pfPick(m)).id - 900000; }; try { return [run([900002, 900003]), run([900003]), run([])]; } finally { pfPick = was; } }); assert.deepEqual(face, [2, 1, 1]);
    // a bill left alone: Stories says what the desk says
    const pv = await p.evaluate(() => { const b = { id: 880001, st: "exec", lvl: "S", t: "Water Act" }; G.bills.push(b); const s = G.sx.st[0], k = s.k, d = s.d; s.k = "pvs"; s.d = { bid: b.id }; try { return [chxFillH(`s:${s.id}:~`, { sure: [], may: [] }, ""), unsgLine(b)]; } finally { s.k = k; s.d = d; G.bills.pop(); } }); assert.match(pv[0], /If you give no answer:<\/b> it /); assert.ok(pv[1].endsWith(pv[0].replace(/<[^>]+>/g, "").replace("If you give no answer: ", "")), pv.join(" | "));
    // names, vote titles, the debate and the bottom bar
    const s = await p.evaluate(() => { const y = NEXTY(), C = { yr: y, k: "x", ph: "gen", id: 1, log: [], nom: {} }; return { nm: [cpShort({ nm: "Celeste Iverson" }), cpShort({ nm: "Ana de la Cruz" }), cpShort({ nm: "Cher" })], vote: [voteT("Close vote next quarter: Water Bond Act"), voteT("Floor vote next quarter: Water Bond Act"), voteT("Anything else")], pvs: (() => { const s = { open: 1, k: "pvs", due: G.n.q + 1, act: [] }, was = sxLiveAsk; sxLiveAsk = () => ({ opts: [] }); try { return [sxStatus(s).left, sxStatus({ ...s, k: "con" }).left]; } finally { sxLiveAsk = was; } })() }; });
    assert.deepEqual(s.nm, ["C. Iverson", "A. Cruz", "Cher"]); assert.deepEqual(s.vote, ["Close vote on “Water Bond Act”", "Floor vote on “Water Bond Act”", "Anything else"]); assert.deepEqual(s.pvs, [0, 1], "a bill on the desk is decided this quarter, other stories keep their date");
    // the approval line is on screen in a short window
    await go(p, "History"); const h = await p.evaluate(() => [Math.max(...[...document.querySelectorAll(".cpr-pt")].map(e => e.getBoundingClientRect().bottom)), document.querySelector("#bar").getBoundingClientRect().top, [...document.querySelectorAll(".cpr-mk")].every((e, i, L) => L.every(f => { if (f === e) return true; const T = x => [...x.querySelectorAll("b,.cpr-t")].map(z => z.getBoundingClientRect()); return !T(e).some(a => T(f).some(c => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)); }))]);
    assert.ok(h[0] < h[1], `the line ends at ${h[0]}, bar at ${h[1]}`); assert.ok(h[2], "no two milestones write over each other");
    // the race: plans before the calendar in a short window, and room under the buttons in a wide one
    // the member's own seat is on the ballot this year, whatever quarter that is in this career
    const q = await open(b, game, "office", 1, 1138, 613); await q.evaluate(() => { for (let i = 0; i < 16 && !(G.off >= 0 && G.camp && !G.camp.dead && inRace(G.camp) && G.camp.yr === NEXTY() && G.n.q % 4 < 2); i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; QREP = null; }); await go(q, "Elections");
    const e = await q.evaluate(() => [document.querySelector(".camp-plan .cp-fig").getBoundingClientRect().bottom, document.querySelector("#bar").getBoundingClientRect().top]); assert.ok(e[0] < e[1], `the first plan's gain is in view: ${e}`);
    const btn = await q.evaluate(() => Math.max(...[...document.querySelectorAll(".camp-plan>button")].slice(0, 3).map(z => z.getBoundingClientRect().bottom))); assert.ok(btn <= e[1], `the first plans can be chosen without scrolling: ${btn}`);
    await q.setViewportSize({ width: 1706, height: 919 }); await go(q, "Elections"); const w = await q.evaluate(() => [document.querySelector(".career-tasks").dataset.n, Math.max(...[...document.querySelectorAll(".camp-plan>button")].slice(0, 3).map(e => e.getBoundingClientRect().bottom)), document.querySelector("#bar").getBoundingClientRect().top]); assert.ok(w[0] < 5 && w[1] <= w[2] - 12, `room for a line that wraps: ${w}`);
    const bar = await q.evaluate(() => { for (let i = 0; i < 6 && !(calendar()[0] && calendar()[0].k === "elect"); i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; render(); return [!!(G.camp && inRace(G.camp)), document.querySelector("#bar .nx").textContent]; });
    assert.ok(bar[0], "still on the ballot"); assert.match(bar[1], /^Next: Your election · Q4 20\d\d/); assert.deepEqual([...p.errs, ...q.errs], []);
  } finally { await b.close(); game.server.close(); }
});

test("the plan buttons and a long story's button are in the first view", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30997, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 1, 1440, 900);
    await p.evaluate(() => { for (let i = 0; i < 16 && !(G.off >= 0 && G.camp && !G.camp.dead && inRace(G.camp) && G.camp.yr === NEXTY() && G.n.q % 4 < 2); i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; QREP = null; }); await go(p, "Elections");
    const e = await p.evaluate(() => { const R = z => z.getBoundingClientRect(), L = [...document.querySelectorAll(".career-tasks>.camp-plan")]; return { n: L.length, low: Math.max(...L.map(c => R(c.querySelector(":scope>button")).bottom)), bar: R(document.querySelector("#bar")).top, over: L.filter(c => { const a = c.querySelector(".cp-art"); return !a || R(a).right > R(c.querySelector("small")).left; }).length, out: L.filter(c => { const o = R(c); return [...c.querySelectorAll(".cp-dn,button")].some(x => R(x).left < o.left || R(x).right > o.right); }).length }; });
    assert.ok(e.n >= 3); assert.ok(e.low <= e.bar - 10, `the lowest button ends at ${e.low}, bar at ${e.bar}`); assert.equal(e.over, 0, "no picture covers words"); assert.equal(e.out, 0, "nothing leaves its card");
    // a story with long steps, in a small window
    await p.setViewportSize({ width: 1138, height: 613 });
    await p.evaluate(() => { for (const s of G.sx.st) s.open = 0; const s = sxMake("con", G.home, {}, { bid: 0 }, "A review of the state highway office finds that three contracts went to one company without the bids the law asks for."); s.t = "Highway contracts under review after an audit"; s.open = 1; s.log = [{ q: G.n.q - 3, t: "The state auditor asks the highway office for the records of three road contracts signed last year." }, { q: G.n.q - 2, t: "The highway office hands over the records of two contracts and says that the third file is missing." }, { q: G.n.q - 1, t: "The auditor reports that the third contract went to a company whose owner once ran the office." }]; });
    await go(p, "Stories");
    const r = await p.evaluate(() => { const d = document.querySelector(".sty-desk"); return [!!d, d && d.getBoundingClientRect().bottom, document.querySelector("#bar").getBoundingClientRect().top, document.querySelectorAll(".sty-steps li").length, parseFloat(getComputedStyle(document.querySelector(".sty-steps li")).fontSize)]; });
    assert.ok(r[0] && r[3] > 1, `a story with steps and the button: ${r}`); assert.ok(r[1] <= r[2] - 10, `the button is in view: ${r}`); assert.ok(r[4] >= 16, "the words stay large"); assert.deepEqual(p.errs, []);
    // a primary: the line about November stands clear of the race's dates, and the plans stay in view
    for (const [w, h] of [[1706, 919], [1440, 900]]) {
      const q = await open(b, game, "office", 0, w, h); await require("../tools/qa/screens/lib.js").career(q, "governor");
      const met = await q.evaluate(() => { tab = "Elections"; for (let i = 0; i < 12; i++) { if (G.en) enClose(); G.mm = []; QREP = null; render(); if (document.querySelector(".vs-cond") && document.querySelectorAll(".career-tasks>.camp-plan>button").length) return true; tick(1); } return false; }); assert.ok(met, "a contested primary"); await go(q, "Elections");
      const c = await q.evaluate(() => { const R = z => document.querySelector(z).getBoundingClientRect(); return { cond: R(".vs-cond").top, track: R(".rk-phase .rk-track").bottom, head: R(".rk-phase h2").bottom, sure: R(".vs-sure").bottom, top: R(".rk-phase .rk-track").top, end: R(".vs-cond").bottom, brief: R(".camp-brief").top, btn: Math.max(...[...document.querySelectorAll(".career-tasks>.camp-plan>button")].map(e => e.getBoundingClientRect().bottom)), bar: R("#bar").top }; });
      assert.ok(c.track <= c.cond && c.head <= c.cond && c.sure <= c.top && c.end <= c.brief, `no words over words at ${w}: ${JSON.stringify(c)}`); assert.ok(c.btn <= c.bar - 10, `plans in view at ${w}: ${JSON.stringify(c)}`); await q.close();
    }
    // "bills or allies may use your time better" leads to both
    const u = await open(b, game, "office", 1, 1440, 900); await u.evaluate(() => { document.body.insertAdjacentHTML("beforeend", `<div id="cpw">${cpWays("You are well ahead here, so any plan is safe, and bills or allies may use your time better.")}</div>`); });
    assert.equal(await u.evaluate(() => document.querySelector("#cpw").textContent), "You are well ahead here, so any plan is safe, and bills or allies may use your time better.");
    for (const [i, t] of [[0, "Draft"], [1, "People"]]) assert.equal(await u.evaluate(i => { tab = "Elections"; document.querySelectorAll("#cpw .cp-way")[i].click(); return tab; }, i), t);
    assert.equal(await u.evaluate(() => { const o = G.off; G.off = -1; try { return cpWays("bills or allies may use"); } finally { G.off = o; } }), "bills or allies may use", "out of office there is no bill to write"); await u.close();
    // out of office: the opening is said once
    const z = await open(b, game, "office", 0, 1440, 900), lib = require("../tools/qa/screens/lib.js"); await lib.career(z, "president"); await lib.adv(z, 10);
    const twice = await z.evaluate(() => { const s = G.sx.st.find(x => x.open && x.k === "out"), a = s && sxStatus(s).a; return !!a && sxDecisionBody(s, a).includes(stgLead(s.why, 2)[0]); }); assert.ok(twice, "the question opens with the same words as the story"); await go(z, "Stories");
    const said = await z.evaluate(() => { const c = document.querySelector(".ch67-card"), w = stgLead(G.sx.st.find(x => x.open && x.k === "out").why, 2)[0]; return c.innerText.split(w).length - 1; }); assert.equal(said, 1); await z.close();
  } finally { await b.close(); game.server.close(); }
});

test("small windows: the President's race says who leads, People's three answers are whole, and Office shows what a choice does", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30999, desktop: true }), lib = require("../tools/qa/screens/lib.js"); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 1138, 613); await lib.career(p, "president"); await lib.adv(p, 5);
    await p.evaluate(() => { G.mm=[]; msg=""; });
    await go(p, "Office");
    await p.waitForFunction(() => document.querySelectorAll(".office-ask .opts>.chx .chx-f").length === 6);
    const area = await p.evaluate(() => {
      const bar = document.querySelector("#bar").getBoundingClientRect().top;
      return [...document.querySelectorAll(".office-ask .opts>.chx")].map(el => {
        const b=el.querySelector("button").getBoundingClientRect(), f=el.querySelector(".chx-f").getBoundingClientRect();
        return b.height>0 && f.height>0 && b.bottom<=f.top+1 && f.bottom<=bar-10;
      });
    });
    assert.deepEqual(area, Array(6).fill(true), "all six buttons and effects clear the bar");
    const summary=p.locator(".office-ask .desk-context summary");
    await summary.focus();
    for(const open of [true,false]){
      await p.keyboard.press("Enter");
      assert.equal(await summary.evaluate(e=>e.parentElement.open),open);
    }
    const R = () => { const z = q => document.querySelector(q).getBoundingClientRect(); return { say: document.querySelector(".pc-ev .pc-arc strong").textContent, need: document.querySelector(".pc-ev .pc-arc small").textContent, ev: presPoll(G.camp).ev, all: [...document.querySelectorAll(".pc-ev .pc-person strong")].map(e => +e.textContent), arc: z(".pc-ev .pc-arc svg").bottom, top: z(".pc-ev .pc-arc strong").top, btn: Math.max(...[...document.querySelectorAll(".career-tasks>.camp-plan>button")].slice(0, 3).map(e => e.getBoundingClientRect().bottom)), bar: z("#bar").top }; };
    for (const [w, h] of [[1138, 613], [1440, 900], [1706, 919]]) {
      await p.setViewportSize({ width: w, height: h }); await go(p, "Elections"); const r = await p.evaluate(R), gap = r.all[0] - r.all[1];
      assert.equal(r.all[0], r.ev); assert.equal(r.say, gap ? `You ${gap > 0 ? "lead" : "trail"} by ${Math.abs(gap)} electoral vote${Math.abs(gap) === 1 ? "" : "s"}` : "A tie today"); assert.equal(r.need, r.ev < 270 ? `270 needed to win; you are ${270 - r.ev} short` : "270 needed to win");
      assert.ok(r.arc <= r.top + 1, `the headline stands under the dots at ${w}`); assert.ok(r.btn <= r.bar - 10, `plans in view at ${w}: ${r.btn} of ${r.bar}`);
    }
    // the cabinet, a speech and an order each have a picture of their own, and none of them is the chamber's
    const art = await p.evaluate(() => [["Your cabinet", "Fill your cabinet: 7 posts are empty"], ["Executive", "The annual address"], ["Optional", "Orders you may sign"], ["Signature issue", "What will you be known for?"]].map(([tag, t]) => [stgDeskKind({ tag, t }), paArt(stgDeskKind({ tag, t }))])); assert.deepEqual(art.map(x => x[0]), ["table", "podium", "order", "organizer"]); assert.ok(art.every(x => x[1].length > 400));
    // what holds back water is not drawn as a bridge
    const wet = await p.evaluate(() => ["The Eastside Levee is failing inspection", "The Oak Creek Dam is failing inspection", "The Route 9 Bridge is failing inspection"].map(t => stgArtOf(t))); assert.deepEqual(wet, ["levee", "dam", "bridge"]);
    for (const nm of ["Eastside Levee", "Oak Creek Dam"]) { await p.evaluate(nm => { for (const s of G.sx.st) s.open = 0; const s = sxMake("inf", G.home, {}, { nm, cost: 90, fix: 0, fail: 0 }, nm + " protects homes."); s.t = STY.inf.title(s); s.open = 1; }, nm); await go(p, "Stories"); const has = await p.evaluate(k => { const h = document.querySelector(".ch67-card").innerHTML; return ["dam", "levee", "bridge"].filter(z => { const d = document.createElement("div"); d.innerHTML = paArt(z); return h.includes(d.querySelector("svg").innerHTML); }); }); assert.deepEqual(has, [/Dam/.test(nm) ? "dam" : "levee"]); }
    // the adviser's poster gives the post held now, the same as the quotes beside it
    const post = await p.evaluate(() => { const n = pnsNow(), v = vpOf(), sp = who(G.ld.SH.lead); return [n ? sxPost(n) : "National Security Adviser", v ? sxPost(v) : "Vice President", sxPost(sp), sxPost(G.me)]; }); assert.equal(post[0], "National Security Adviser"); assert.equal(post[1], "Vice President"); assert.equal(post[3], ""); if (post[2]) assert.match(post[2], /^Speaker of the State House$/);
    const q = await open(b, game, "office", 0, 1138, 613); await lib.career(q, "legislator"); await lib.adv(q, 10);
    await go(q, "People"); const c = await q.evaluate(() => { const B = [...document.querySelectorAll(".bst-people .bst-c>button")]; return { n: B.length, low: Math.max(...B.map(e => e.getBoundingClientRect().bottom)), tops: new Set(B.map(e => Math.round(e.querySelector("b").getBoundingClientRect().top))).size, bar: document.querySelector("#bar").getBoundingClientRect().top }; });
    assert.equal(c.n, 3); assert.ok(c.low <= c.bar - 10, `${c.low} of ${c.bar}`); assert.equal(c.tops, 1, "the three titles stand on one line");
    await go(q, "Office"); const o = await q.evaluate(() => { const H = document.querySelector(".dk-hero"), W = [...H.querySelectorAll("h2,dd,dt")].map(e => e.getBoundingClientRect()), h = H.getBoundingClientRect(); return { h: h.height, out: W.some(r => r.height && (r.top < h.top - 4 || r.bottom > h.bottom + 4)), read: document.querySelector(".dk-read").getBoundingClientRect().top }; });
    assert.ok(o.h <= 50 && !o.out && o.read <= 145, JSON.stringify(o));
    const nom = await p.evaluate(async () => { G.inbox.length = 0; tab = "Office"; render(); await new Promise(r => setTimeout(r, 600)); const L = [...document.querySelectorAll(".office-choice small.m")]; return L.map(e => { const y = [...e.querySelectorAll(".oc-w,.oc-good,.oc-bad")].map(x => Math.round(x.getBoundingClientRect().top)); return [y.length, y[1] < y[2]]; }); });
    const pill = await p.evaluate(() => { const f = document.querySelector(".office-head-figs"); if (!f) return true; const r = f.getBoundingClientRect(); return [...f.querySelectorAll("dt,dd")].every(e => { const g = document.createRange(); g.selectNodeContents(e); const x = g.getBoundingClientRect(); return x.left >= r.left - 1 && x.right <= r.right + 1; }); }); assert.ok(pill, "the figure in the head stays inside its box");
    for (const [n, two] of nom) assert.ok(n >= 4 && two, "job and years first, then what they are like: " + nom);
    // what sets three causes apart is where the state stands, counted from the model
    const g = await q.evaluate(() => Object.keys(SIGK).map(k => {
      const v = sigVal(k), others = Object.keys(G.S).filter(z => z !== G.home).map(z => SIGK[k].g(G.S[z])).filter(Number.isFinite);
      return [k, sigStand(k), others.filter(x => x < v).length, others.length];
    }));
    for (const [k,t,n,total] of g) {
      const goal = {hou:"Bring housing costs down", cri:"Reduce violent crime", job:"Lower unemployment"}[k];
      const comparison = {hou:"higher housing costs", cri:"more violent crime", job:"higher unemployment"}[k];
      const rank = n >= total/2 ? "Ohio has "+comparison+" than "+n+" of the other "+total+" states." :
        n > 1 ? "Only "+n+" other states do better than Ohio." : n === 1 ? "Only 1 other state does better than Ohio." : "No other state does better than Ohio.";
      assert.equal(t,rank+" "+goal+" and pass a law on it within two years.");
    }
    assert.equal(new Set(g.map(x => x[1])).size, g.length);
    // stories with several open questions add up to the badge
    await go(q, "Stories"); const s = await q.evaluate(() => { return [document.querySelector(".ch67-counts").textContent, officeWork().total, sxOpen().filter(x => x.sc === G.home && sxStatus(x).k === "decide").length]; });
    if (s[2]) assert.equal((s[0].replace(/\d+ more stor.*/, "").match(/\d+/g) || []).reduce((a, x) => a + +x, 0) + 1, Math.max(s[1], s[2]), s.join(" | "));
    assert.deepEqual([...p.errs, ...q.errs], []);
  } finally { await b.close(); game.server.close(); }
});

// each kind of matter has its own picture, and a nominee's facts stand on two lines"

test("Office before the first bill: a file to read can be read on the cream card, and what happened lately has the whole side column", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 31001, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 0, 1440, 900);
    await p.evaluate(() => { for (const s of G.sx.st) s.open = 0; const s = sxMake("pcl", G.home, {}, { bid: 0 }, "A treaty ally asks for help."); s.t = "An ally asks for help"; s.open = 1; s.log = [{ q: G.n.q, t: "The ally sent a second letter." }]; G.inbox.length = 0; G.inbox.push(...["Andre Shaw is building a following", "Vacant seat: the seat of Alex Gomez"].map((t, i) => ({ id: 99000 + i, k: "note", st: "done", q: G.n.q, end: G.n.q, t, res: "You are the choice. You take the oath next quarter." }))); });
    for (const [w, h] of [[1440, 900], [1706, 919], [1138, 613]]) {
      await p.setViewportSize({ width: w, height: h }); await go(p, "Office");
      const r = await p.evaluate(() => { const L = s => { const c = s.match(/[\d.]+/g).slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }, cream = L("rgb(240,230,212)"), row = document.querySelector(".dk-first .dk-row"), side = document.querySelector(".dk-list"), H = [...side.querySelectorAll(".dk-ahead,.office-recent")].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().width); return { n: row ? row.querySelectorAll(".dk-tag,b,em").length : 0, con: row ? [...row.querySelectorAll(".dk-tag,b,em")].map(e => { const a = L(getComputedStyle(e).color); return (Math.max(a, cream) + .05) / (Math.min(a, cream) + .05); }) : [], lists: H, side: side.clientWidth }; });
      assert.equal(r.n, 3); assert.ok(Math.min(...r.con) >= 4.5, `${w}: ${r.con}`); assert.equal(r.lists.length, 2, JSON.stringify(r)); assert.ok(r.lists.every(x => x >= r.side - 60), `${w}: ${JSON.stringify(r)}`);
    }
    assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});
