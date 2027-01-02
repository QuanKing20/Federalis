// A page says each thing once: Economy, Executive, Elections, History, Justice and Energy, and the weeks after a lost election.
const { test: nodeTest } = require("node:test"); const assert = require("node:assert/strict"), path = require("path");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { chromium = null; }
nodeTest("launcher: each page says a thing once, and a lost election has one answer about your office", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30886, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1706, height: 919 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    // the career is prepared by script and then only moved forward a quarter at a time
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 11, ix: -40, se: "up", nm: "Walter Haas", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    const show = async t => { await p.evaluate(t => { QREP = null; G.mm = []; if (G.en) G.en.seen = 1; tab = t; render(); }, t); await p.waitForTimeout(500); };
    const ticks = n => p.evaluate(n => { for (let i = 0; i < n; i++) { tick(1); if (G.en) G.en.seen = 1; } G.mm = []; }, n);
    const text = () => p.evaluate(() => document.querySelector("#main-content").innerText);

    await show("Justice"); assert.equal(await p.evaluate(() => document.querySelectorAll("#main-content .justice-kpis, #main-content .just-stand").length), 0, "no second column of the same five figures and no ranking of states with no figures");
    assert.ok(!/undefined|NaN/.test(await text()));
    await show("Energy");
    const en = await p.evaluate(() => { const k = document.querySelector(".ch59-etop>.kpis").getBoundingClientRect(), c = document.querySelector(".ch59-etop>.c").getBoundingClientRect(), t = document.querySelector(".ch59-etop").getBoundingClientRect(); return { wide: k.width / t.width, above: k.bottom <= c.top + 1, empty: [...document.querySelectorAll("#main-content svg.lc")].filter(s => !s.querySelector("path,polyline")).length }; });
    assert.ok(en.wide > .95 && en.above, "the day-one figures are one row above the plants: " + JSON.stringify(en)); assert.equal(en.empty, 0);

    await ticks(4);
    await show("Economy"); const ec = await text();
    for (const w of ["Manufacturing", "Construction"]) assert.equal((ec.match(new RegExp("^" + w + "\\b", "gm")) || []).length, 1, w + " is listed once on Economy");
    assert.equal(await p.evaluate(() => document.querySelectorAll(".ec-jobs .ec-tb tbody tr").length > 5 && document.querySelectorAll(".ec-house .ec-tb tbody tr").length > 2), true, "industries and households each have one table");
    await show("Executive");
    const ex = await p.evaluate(() => { const b = [...document.querySelectorAll("#main-content .graphics-cabinet .xm-card[data-ag]")].map(e => ({ n: [...e.querySelectorAll("button")].map(b => b.textContent.trim()).find(x => / /.test(x)), y: e.getBoundingClientRect().bottom })), t = document.querySelector("#main-content").innerText; return b.map(x => [x.n, t.split(x.n).length - 1, x.y]); });
    assert.equal(ex.length, 7); for (const [n, c, y] of ex) { assert.equal(c, 1, n + " appears once"); assert.ok(y <= 860, n + " is on the first screen: " + y); }
    await show("History");
    const hi = await p.evaluate(() => { const y = s => document.querySelector(s).getBoundingClientRect().top; return { nav: y(".history-report>.subnav"), chart: y(".history-report>:is(.cp-record,.cp-first)"), charts: document.querySelectorAll("#main-content :is(.cp-record,.cp-first)").length }; });
    assert.ok(hi.nav < hi.chart, "the History tabs sit above the career chart " + JSON.stringify(hi)); assert.equal(hi.charts, 1);

    await show("Elections");
    const el = await p.evaluate(() => { const m = document.querySelector("#main-content"), t = m.innerText, o = mainOpp(G.camp), y = s => { const e = m.querySelector(s); return e ? e.getBoundingClientRect().top : null; }, S = pollAsMe(G.camp), n = f1(G.me.p === "D" ? S.sh : 100 - S.sh) + "%"; return { mine: t.replace(/\s+%/g, "%").split(n).length - 1, n, opp: t.split(o.nm).length - 1, recog: (t.match(/name recognition/gi) || []).length, staff: (t.match(/Campaign headquarters$/gim) || []).length, log: (t.match(/^campaign log$/gim) || []).length, board: y(".rk-board"), road: y(".cp-road"), file: y(".rk-file"), tall: document.querySelector(".main").scrollHeight, moves: m.querySelectorAll(".rk-ops .rk-op").length, hire: m.querySelectorAll(".hq-role").length, ask: m.querySelectorAll(".rk-end").length, stops: m.querySelectorAll(".trail-stop").length }; });
    assert.equal(el.mine, 1, `your share ${el.n} is printed once`); assert.ok(el.opp <= 3, "the opponent: the head to head, the opponents table and the log " + el.opp);
    assert.equal(el.log, 1); assert.ok(el.board < el.road && el.road < el.file, "this race comes before the ten-year calendar"); /* 5,583 before the repeats went; the larger move cards (launcher-moves-1231) brought 4,425 up to about 4,900 */ assert.ok(el.tall < 5000, "page height " + el.tall);
    assert.ok(el.moves >= 8 && el.hire === 4 && el.ask >= 4 && el.stops === 3, "nothing you can do was removed: " + JSON.stringify(el));

    // lose the race for real, then read every page
    for (let i = 0; i < 6 && await p.evaluate(() => G.off >= 0); i++) await ticks(1);
    assert.ok(await p.evaluate(() => G.off < 0 && G.me.loss && ltWaits()), "this career loses in November 2028");
    for (const t of ["Office", "Elections", "Legislature", "Press", "People"]) { await show(t); const x = await text(); assert.ok(!/hold no office/i.test(x), t + ": " + (x.match(/.*hold no office.*/i) || [""])[0]); }
    await show("Elections"); assert.match(await text(), /Your term ends at the oath in January/); assert.match(await p.evaluate(() => document.body.innerText), /Outgoing official/);
    await ticks(1); await show("Elections"); assert.match(await text(), /You hold no office/);
    assert.deepEqual(faults, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
