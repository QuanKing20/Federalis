"use strict";
// Dec 29: the pages players spend the most time on, seen through the real launcher: a long People list opens short, and what stands beside a decision is a face, not a repeat.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let pw = null; try { pw = require("playwright"); } catch (e) { /* reported by the skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
test("People, Office, Chamber and Elections: short lists, faces, folds", { timeout: 200000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  const g = start(path.join(__dirname, "../desktop-preview"), { testPort: 30961, desktop: true }); await g.listen();
  const b = await pw.chromium.launch({ args: ["--disable-gpu"] }), errs = [];
  try {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.on("pageerror", e => errs.push(e.message));
    await p.goto(g.origin + "/"); await p.waitForTimeout(1200);
    const show = async s => { await p.evaluate(s => { QREP = null; G.mm = []; tab = s; render(); }, s); await p.waitForTimeout(700); };
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); tick(1); } });
    await t.test("a long chamber opens with 60 rows; the button brings the rest and keeps the place", async () => {
      await show("People");
      const n = () => p.evaluate(() => document.querySelectorAll(".r80-row").length), all = await p.evaluate(() => S80snap().all);
      assert.ok(all > 90); assert.equal(await n(), 60);
      const btn = p.locator("[data-r80-all]"); assert.equal(await btn.textContent(), `Show the other ${all - 60}`);
      await btn.click(); await p.waitForTimeout(700); assert.equal(await n(), all); assert.equal(await btn.count(), 0);
      assert.equal(await p.evaluate(() => [...document.querySelectorAll(".r80-row")].indexOf(document.activeElement)), 60, "the keyboard stands on the first new row");
    });
    await t.test("a search looks through everyone, also those below the first 60", async () => {
      const nm = await p.evaluate(() => { const r = [...document.querySelectorAll(".r80-row .r80-who b")]; return r[r.length - 1].firstChild.textContent.trim(); });
      await p.fill("#people-search", nm); await p.waitForTimeout(700);
      assert.ok((await p.locator(".r80-row").first().innerText()).includes(nm)); await p.fill("#people-search", ""); await p.waitForTimeout(700);
    });
    await t.test("nobody is both closest and coolest", async () => {
      const r = await p.evaluate(() => { const M = members("SH").filter(m => !m.P); M.forEach(m => { m.mem = []; m.rel = 0; }); remember(M[0], "Endorsed your campaign", 4); tab = "Office"; render(); tab = "People"; render(); return document.querySelector(".people-coalition").textContent; });
      assert.match(r, /Closest in this chamber|Most trusted|Knows your work/); assert.doesNotMatch(r, /Coolest/);
    });
    await t.test("Office shows a face beside each person's request and no unchanged figure", async () => {
      await show("Office");
      const r = await p.evaluate(() => { const f = [...document.querySelectorAll(".dk-q .pt")].map(e => e.getBoundingClientRect().height); return { f, line: document.querySelector("main.view").innerText }; });
      assert.ok(r.f.length > 0 && r.f.every(h => h >= 44), "faces are at least 44 pixels tall: " + r.f); assert.doesNotMatch(r.line, /unchanged/i);
    });
    await t.test("Chamber says the free slots once, in the top bar", async () => {
      await show("Legislature"); assert.doesNotMatch(await p.evaluate(() => document.querySelector("main.view").innerText), /\d slots? left/i);
    });
    await t.test("Elections opens on the poll and folds the rest; a fold opens on a click", async () => {
      await show("Elections");
      const r = await p.evaluate(() => [...document.querySelectorAll("main.view details.rk-fold")].map(d => d.open)); assert.ok(r.length >= 3 && r.includes(true) && r.includes(false), JSON.stringify(r));
      const c = p.locator("main.view details.rk-fold:not([open]) > summary").first(); await c.click(); await p.waitForTimeout(400);
      assert.ok(await p.evaluate(n => [...document.querySelectorAll("main.view details.rk-fold")].filter(d => d.open).length > n, r.filter(Boolean).length));
    });
    await t.test("a tied Senate: the Vice President breaks the tie for the President's nominee, and only then", async () => { // senate.gov/legislative/TieVotes.htm, opened 2026-12-29
      const r = await p.evaluate(() => { const old = nomV, C = members("USS"), n = C[0], run = yes => { const y = new Set(C.slice(0, yes).map(m => m.id)); nomV = m => ({ x: y.has(m.id) ? 1 : -1 }); const v = cfV(n, "F", false); return [v.y, v.ok, v.tie || 0]; };
        try { return { size: C.length, even: run(C.length / 2), under: run(C.length / 2 - 1), over: run(C.length / 2 + 1) }; } finally { nomV = old; } });
      assert.deepEqual(r.even, [r.size / 2, true, 1]); assert.equal(r.under[1], false); assert.deepEqual(r.over.slice(1), [true, 0]);
    });
    await t.test("People and Office count the same letters", async () => {
      const r = await p.evaluate(() => { const wrote = conWrote().map(c => c.nm); tab = "People"; render(); const c = [...document.querySelectorAll("main.view .c")].find(e => /^Constituents who wrote/.test(e.textContent)); return { wrote, all: G.con.length, rows: c.querySelectorAll(".row").length }; });
      assert.equal(r.rows, r.wrote.length); assert.ok(r.wrote.length < r.all, "residents who never wrote are not listed as waiting");
    });
    await t.test("a repeated line in the campaign log is told once, with how often", async () => {
      const r = await p.evaluate(() => rkLog([{ q: 3, t: "A" }, { q: 2, t: "B" }, { q: 1, t: "A" }])); assert.deepEqual(r, [{ t: "A", q: 3, q0: 1, n: 2 }, { t: "B", q: 2, q0: 2, n: 1 }]);
    });
    await t.test("a citizen reads one story about the seat: the lean named with it is the lean of that seat", async () => {
      const r = await p.evaluate(() => [5, 6, 7, 8, 9].map(sd => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); const s = recruitSeat(G.me, 2028); return { txt: distOf("seat", 2028), lean: cdLean(s.dl), out: outlookOf("seat", 2028).why[0], own: cdLean(G.me.dl) }; }));
      for (const x of r) { assert.ok(x.txt.includes(x.lean), JSON.stringify(x)); assert.ok(x.out.includes(x.lean), JSON.stringify(x)); if (x.own !== x.lean) assert.match(x.txt, /^The district next door/); }
    });
    await t.test("news on the desk ends on a whole sentence, and no change is not told as a change", async () => {
      const r = await p.evaluate(() => [cutSay("The U.S. House voted on Monday. Gov. Lee signed the bill at noon. " + "More was said later in a long account of the day that nobody finished reading at all.", 80), samePut("Unemployment 3.6% to 3.6%, poverty 12.7% to 12.75%, a home costs 3.8 to 3.8 years of income.")]);
      assert.equal(r[0], "The U.S. House voted on Monday. Gov. Lee signed the bill at noon."); assert.equal(r[1], "Unemployment steady at 3.6%, poverty 12.7% to 12.75%, a home still costs 3.8 years of income.");
    });
    await t.test("a citizen in the last quarter to file is told so on the Office page too, and the reporter they never met is not in the story", async () => {
      await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); G.intro = 0; for (let i = 0; i < 8 && filingLeft() !== 0; i++) { if (G.en) enClose(); tick(1); } });
      assert.equal(await p.evaluate(() => filingLeft()), 0); await show("Office"); const tx = await p.evaluate(() => document.querySelector("main.view").innerText);
      assert.match(tx, /0 of 50 signatures\. This is the last quarter to file\./); assert.doesNotMatch(tx, /before the filing (window|deadline)/);
      await show("Stories"); const st = await p.evaluate(() => document.querySelector(".sty-pane").innerText + "\n" + (document.querySelector(".sty-under") || {}).innerText); assert.match(st, /Make your name/); assert.match(st, /What is at stake/i); assert.doesNotMatch(st, /reporter for|Who is in it/i);
    });
    await t.test("a lunch you missed is not offered again under the same name the next quarter", async () => {
      const r = await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); const seen = []; for (let i = 0; i < 6; i++) { if (G.en) enClose(); tick(1); const h = G.inbox.filter(x => x.sub === "hello"); seen.push({ q: G.n.q, open: h.filter(x => x.st === "open").map(x => x.t), missed: h.filter(x => /ate without you/.test(x.res || "")).map(x => [x.t, x.end]) }); } return seen; });
      const m = r.find(x => x.missed.length); assert.ok(m, JSON.stringify(r)); assert.match(m.missed[0][0], /^Lunch with .+ or .+\?$/); assert.deepEqual(m.open, []); assert.deepEqual(r[r.indexOf(m) + 1].open, []);
    });
    await t.test("a presidential campaign with no money shows prices, not dead buttons, and a plan nobody can take is one line", async () => {
      const r = await p.evaluate(() => { const G0 = G.cash; const C = { k: "pres" }; const d = { pres: 1, C, me: G.me, opp: null, gp: { close: [["WI", 50]] } }, q = campaignAdQuote; campaignAdQuote = (c, k) => ({ cost: k === "rec" ? 10 : 4, reason: "" }); try { G.cash = 0; const a = rkBattle(d); return { a, btn: (a.match(/<button/g) || []).length }; } finally { G.cash = G0; campaignAdQuote = q; } });
      assert.equal(r.btn, 0); assert.match(r.a, /you can advertise here: \$/); assert.match(r.a, /electoral votes/);
    });
    await t.test("a citizen's Elections page: units on every measure, the promises and the map wait in a fold, and the seat's holder is named", async () => {
      const r = await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); G.inbox = []; tab = "Elections"; render(); const m = document.querySelector("main.view"), f = m.querySelector(".rk-first"), box = f && f.closest("details"); const elx = m.innerText; tab = "Office"; render(); return { elx, folded: !!box && !box.open, off: document.querySelector("main.view").innerText }; });
      assert.ok(r.folded, "record and map are folded"); assert.match(r.elx, /Name recognition: \d+% of \d+%/); assert.match(r.elx, /Campaign funds: \$[\d.]+k of \$[\d.]+k/);
      assert.doesNotMatch(r.elx, /You hold no office\.[\s\S]*You hold no office/); assert.equal((r.off.match(/Unemployment in Ohio/g) || []).length, 1); assert.doesNotMatch(r.off, /^Your district$/m);
    });
    await t.test("a governor whose seat is not up: the page opens on an office on this ballot, says one thing about the others, and shows the term limit", async () => {
      const r = await p.evaluate(() => { newGame({ st: "MI", pt: "D", sd: 21, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); G.camp = null; G.inbox = []; CD.sel = null; tab = "Elections"; render(); const sel = CD.sel, m = document.querySelector("main.view"), grid = m.innerText, dots = [...m.querySelectorAll(".cp-road tr")].find(x => /governor/i.test(x.textContent)); const barred = dots.querySelectorAll(".cp-barred").length; cdSel("seat"); const d = document.querySelector(".cdp-detail").innerText; return { sel, ok: avail(sel, NEXTY()).ok, grid, d, barred }; });
      assert.equal(r.sel, "pres"); assert.ok(r.ok); assert.doesNotMatch(r.grid, /Not seeking re-election|You hold executive office/); assert.equal(r.barred, 1, "a third straight term is barred in Michigan");
      assert.match(r.d, /Not while you are governor/); assert.doesNotMatch(r.d, /Incumbent|Filing fee|Constituency|next on the ballot/);
    });
    await t.test("a President sees that a third term is barred", async () => {
      const r = await p.evaluate(() => { G.off = 2; syncSeat(); setExec("pres", G.me); G.me.tm = 1; G.me.pt = 1; CD.sel = null; render(); const row = [...document.querySelectorAll(".cp-road tr")].find(x => /^\s*president/i.test(x.textContent)); return [row.querySelectorAll(".cp-held").length, row.querySelectorAll(".cp-barred").length]; });
      assert.deepEqual(r, [1, 2]);
    });
    await t.test("a citizen's open petition is the first card on the desk, with its own button", async () => {
      const r = await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); G.inbox = []; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.inbox = []; tab = "Office"; render(); const row = document.querySelector(".office-desk .office-row"), b = row.querySelector("button"), n = G.me.gr && balRoute("seat").have; b.click(); return { t: row.innerText, b: b.innerText, more: balRoute("seat").have > n, gold: document.querySelectorAll(".office-path .office-career-action").length }; });
      assert.match(r.t, /of \d+ signatures/); assert.match(r.b, /Collect signatures/); assert.ok(r.more, "the button collects");
    });
    await t.test("old endorsement lines in the log lose the label nobody else sees", async () => {
      const r = await p.evaluate(() => rkLog([{ t: "Pat Vasquez (Senior colleague) endorsed you", q: "Q1 2028" }, { t: "Pat Vasquez endorsed you", q: "Q4 2027" }]).map(x => x.t));
      assert.deepEqual(r, ["Pat Vasquez endorsed you"]);
    });
    await t.test("a governor's closed offices are one short list, and the viability block stays in one column", async () => {
      const r = await p.evaluate(() => { newGame({ st: "MI", pt: "D", sd: 21, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); G.camp = null; G.inbox = []; CD.sel = null; tab = "Elections"; render(); const m = document.querySelector("main.view"), k = m.querySelector(".cdp-keep"), rects = k ? k.getClientRects().length : 0; const offs = [...m.querySelectorAll(".cdp-offs button")]; offs[0].click(); const pressed = document.querySelectorAll('.cdp-offs button[aria-pressed="true"]').length; return { cards: m.querySelectorAll(".candidacy-grid > *").length, offs: offs.length, rects, pressed, all: CDO.length }; });
      assert.equal(r.cards + r.offs, r.all, "no office is lost"); assert.ok(r.offs >= 3); assert.equal(r.rects, 1); assert.equal(r.pressed, 1);
    });
    await t.test("People says what to do first, and hides the relationship column until there is a relationship", async () => {
      const r = await p.evaluate(async () => { const wait = () => new Promise(f => setTimeout(f, 400)); newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); tab = "People"; render(); await wait(); const w = document.querySelector(".r80-ws"), n = document.querySelector("header.scene .r80-next"), vis = () => [...document.querySelectorAll(".r80-row .r80-rel")].filter(x => x.offsetWidth).length, a = { t: n.innerText, none: vis() }; G.leg.filter(m => !m.P).slice(0, 5).forEach(m => remember(m, "kept", 3, "kept a promise")); render(); await wait(); a.some = vis(); [...document.querySelectorAll(".r80-next button")][0].click(); await wait(); a.opened = !!(document.querySelector(".r80-ws .dossier, .dossier, .r80-ws[data-mode=drawer], .pf-in") || G.pro || PRO); return a; });
      assert.match(r.t, /Start with the/); assert.match(r.t, /Find a mentor/); assert.equal(r.none, 0); assert.ok(r.some > 0, "the column comes back"); assert.ok(r.opened);
    });
    await t.test("a citizen reads who holds the home seat by name, once the lean is written one way", async () => {
      const r = await p.evaluate(() => { for (let sd = 1; sd < 40; sd++) { newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); if (!distOf("seat", 2028).startsWith(G.me.dst.nm)) break; } const own = G.leg[0]; return { tl: tlSay(G.leg[1]), s: citSeatSay(G.me.dst, 2028), own: own.nm, news: G.news.map(n => n.b).join(" ") }; });
      assert.ok(r.s.includes(r.own)); assert.match(r.tl, /Ohio limits members to 8 years/); assert.doesNotMatch(r.s, /Someone else/); assert.match(r.s, /leans (Democratic|Republican) by \d+ point/); assert.ok(r.news.includes(r.own + " ("));
    });
    await t.test("one sentence per fact: money left after salaries, whole-sentence views, no first-year line for an executive, checks passed fold away", async () => {
      const r = await p.evaluate(() => { newGame({ st: "MI", pt: "D", sd: 21, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); G.camp = null; G.stf = 2; G.bud = 200; const people = G.leg.filter(m => !m.P).slice(0, 40), say = people.map(m => [chShared(m), chShared(m, 1)]).flat().filter(Boolean); CD.sel = null; tab = "Elections"; render(); const f = document.querySelector(".cdp-known"); return { staff: officeStaffH().replace(/<[^>]+>/g, " "), lab: budLabel(), say, wr: wrCard(), known: f ? f.textContent : "", open: !!(f && f.open), legal: legal("pres").ok }; });
      assert.ok(r.staff.includes(r.lab)); assert.match(r.staff, /That leaves .* a quarter to spend/); assert.doesNotMatch(r.staff, /Savings cover/);
      assert.ok(r.say.length > 10); for (const x of r.say.filter(x => /agree on|furthest apart/.test(x))) assert.match(x, /(You both say|says) we should /);
      assert.doesNotMatch(r.wr, /first year of public office/); assert.ok(r.legal); assert.match(r.known, /you may run/); assert.match(r.known, /No term limit reached/); assert.equal(r.open, false);
    });
    await t.test("a citizen's steps do not say the ballot is open while the signatures are missing", async () => {
      const r = await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } return [balRoute("seat").ok, filingOpen(), citSteps().replace(/<[^>]+>/g, "|")]; });
      assert.deepEqual(r.slice(0, 2), [false, true]); assert.match(r[2], /is open, but the signatures come first/); assert.match(r[2], /\|4\|/);
    });
    await t.test("a governor looking at the presidency: one primary date, advice for a governor, and the desk says who holds the chambers", async () => {
      const r = await p.evaluate(() => { newGame({ st: "MI", pt: "D", sd: 21, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); G.camp = null; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } CD.sel = "pres"; tab = "Elections"; render(); const d = document.querySelector(".cdp-detail").innerText; return { d, sit: officeSituation(), head: document.querySelector(".cdp-h").innerText, ag: agendaH().replace(/<[^>]+>/g, " ") }; });
      assert.match(r.d, /primaries: decided by Q2 2028/); assert.doesNotMatch(r.d, /Primary: August/); assert.doesNotMatch(r.d, /File bills/); assert.match(r.d, /after two terms/); assert.doesNotMatch(r.d, /\d years in office/);
      assert.match(r.sit, /^This is your first year in office\. (Your party holds|The other party holds)/); assert.match(r.head, /One office is open to you in 2028/); assert.doesNotMatch(r.ag, /your own legislation/);
    });
    await t.test("the bottom bar says signatures are needed while a citizen's petition is open", async () => {
      const r = await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "citizen" }); for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } const open = shellDecH(0); G.me.gr = G.me.gr || {}; const q = balRoute; balRoute = () => ({ ok: true, b: { sig: 50 } }); const done = shellDecH(0); balRoute = q; return [open, done, shellDecH(2)].map(h => h.replace(/<[^>]+>/g, " ")); });
      assert.match(r[0], /Signatures needed/); assert.match(r[1], /Desk clear/); assert.match(r[2], /2 decisions waiting/);
    });
    await t.test("a colleague row says where you agree or differ, the committee count is plain, and the estimate stands out", async () => {
      const r = await p.evaluate(async () => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); const before = JSON.stringify(G); tab = "People"; render(); await new Promise(f => setTimeout(f, 700)); const ws = document.querySelector(".r80-ws"), g = [...document.querySelectorAll(".r80-row .r80-gnd")].map(x => x.textContent.trim()); const who = [...document.querySelectorAll(".r80-row")].length; const cols = [...document.querySelectorAll(".r80-cols>*")].filter(x => x.offsetWidth).map(x => x.innerText); const say = primFore("pres", 2028); return { norel: ws.dataset.norel, g, who, cols, same: before === JSON.stringify(G), side: document.querySelector("main.view").innerText, mv: rkWhy.toString() }; });
      assert.equal(r.norel, "true"); assert.ok(r.who > 20); assert.ok(r.g.filter(x => /^(Agree|Differ) on [a-z]/.test(x)).length >= r.who - 1, JSON.stringify([r.who, r.g.length, r.g.filter(x => !/^(Agree|Differ) on [a-z]/.test(x))]));
      assert.deepEqual(r.cols, ["Name", "Party", "Role", "Wing", "You and them"]); assert.equal(r.same, true, "drawing the list changes nothing"); assert.doesNotMatch(r.side, /\d+ each/i); assert.match(r.mv, /what helped you:/);
    });
    await t.test("plan gains name the right vote, prints stand where no face does, and the picture on the desk is named", async () => {
      const r = await p.evaluate(() => { const out = {}; newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } if (!G.camp) startCampaign("seat"); const C = G.camp, clean = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); C.ph = "prim"; const m = G.leg.find(m => m.p === "D" && !m.P); C.hop[G.me.p] = [G.me]; out.alone = clean(campaignBriefH(C, null, null, 1)); C.cs[m.id] = csNew(C, m); C.hop[G.me.p] = [G.me, m]; out.two = clean(campaignBriefH(C, null, null, 1));
        out.art = ["u", "s", "r"].map(k => precinctScene(k)); out.tile = dkArt({ tag: "Executive", t: "Budget season: FY2028" }); out.none = [dkArt({ tag: "Executive", t: "Budget", face: G.me }), dkArt({ tag: "Note", t: "Something else" })]; out.who = sayWho({ nm: "Cliff Hart" }, "A treaty ally asks.\n\nVice President Cliff Hart: “Send the ships.”"); out.grp = clean(grpRows()); G.off = 1; out.nat = Math.round(natKnown("pres") * 100); return out; });
      assert.match(r.alone, /by election day/); assert.doesNotMatch(r.alone, /by the primary/); assert.match(r.two, /by the primary/);
      for (const a of r.art) { assert.match(a, /fill="var\(--t3\)"/); assert.doesNotMatch(a, /undefined|NaN/); } assert.match(r.tile, /<svg/); assert.equal(r.none[0], "", "a face stands instead of a picture"); assert.match(r.none[1], /<svg/, "any other matter gets a picture of what it is about");
      assert.equal(r.who, "Vice President Cliff Hart"); assert.equal((r.grp.match(/Wants /g) || []).length, 8, "every group says what wins it over"); assert.match(r.grp, /to win over|win them over/); assert.ok(r.nat > 40 && r.nat < 80, "a governor is less known nationally than at home: " + r.nat);
    });
    await t.test("a national race is not told in one district's words, and recognition says where it is measured", async () => {
      const r = await p.evaluate(() => { const out = {}, clean = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } if (!G.camp) startCampaign("seat"); const s = cs(G.camp, G.me); out.own = clean(rkTerrain({ s, C: G.camp })); out.nat = clean(rkTerrain({ s, C: G.camp, pres: 1 })); out.where = [nidWhere()]; G.camp = null; G.off = 1; out.where.push(nidWhere()); G.off = 2; out.where.push(nidWhere()); return out; });
      assert.match(r.own, /Visit .+brings reach to \d+%/); assert.match(r.nat, /Tour .+presence rises to \d+/); assert.doesNotMatch(r.nat, /reach|precincts|%/); assert.deepEqual(r.where, ["in your district", "in Ohio", "nationwide"]);
    });
    await t.test("too young today is not too young for good, and the People page names who thinks like you without touching the career", async () => {
      const r = await p.evaluate(() => { const out = {}, clean = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 26 /* 30 at the swearing-in of January 2031, not at that of 2029 */, bg: "teacher", pri: ["edu"], start: "citizen" }); out.road = clean(cpRoadH()); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 45, bg: "teacher", pri: ["edu"], start: "citizen" }); out.old = clean(cpRoadH()); const M = members("SH").filter(m => !m.P), b = JSON.stringify(G); out.who = clean(peopleCoalitionH(M)); out.same = b === JSON.stringify(G); G.off = 0; out.wants = Object.keys(GWANT).length; return out; });
      assert.match(r.road, /From 2030, when you are old enough \(30\)/); assert.doesNotMatch(r.old, /old enough/); assert.match(r.who, /Thinks like you/); assert.match(r.who, /Bridge to the /); { const t = [...r.who.matchAll(/You (?:agree|differ) on ([a-z ,]+?) (?:“|Open)/g)].map(m => m[1]); assert.ok(t.length >= 2 && new Set(t).size === t.length, "each card names its own subject: " + t); }; assert.doesNotMatch(r.who, /None/); assert.equal(r.same, true); assert.equal(r.wants, 8);
    });
    await t.test("an election the player is too young to file for is not offered, group words fit a citizen, and initials stay readable on every card", async () => {
      const r = await p.evaluate(async () => { const out = {}, clean = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 26, bg: "teacher", pri: ["edu"], start: "citizen" }); out.fil = filQ("OH", 2028); out.road = clean(cpRoadH()); out.grp = clean(grpRows()); G.intro = 0; MN.on = 0; tab = "People"; render(); for (let i = 0; i < 100 && !document.querySelector("#main-content .r80-face"); i++) await new Promise(f => setTimeout(f, 50));
        const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgb = s => { c.clearRect(0, 0, 1, 1); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; }, lum = v => v.slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((a, x, i) => a + x * [.2126, .7152, .0722][i], 0);
        out.ink = [".ps", ".pc-face", ".r80-face"].map(q => { const h = document.querySelector("#main-content " + q); if (!h) return q + " missing"; h.insertAdjacentHTML("beforeend", castPlate(members("SH")[0], 64)); const e = [...h.querySelectorAll(".pf-plate")].pop(), a = lum(rgb(getComputedStyle(e).backgroundColor)), b = lum(rgb(getComputedStyle(e.querySelector("b")).color)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); });
        G.off = 2; out.tabs = [pplCh("SH"), pplCh("USH")]; G.off = 0; out.own = pplCh("SH"); return out; });
      assert.equal(r.fil, -1, "Ohio's papers for 2028 are due in 2027"); assert.doesNotMatch(r.road, /From 2028/); assert.match(r.road, /when you are old enough \(30\)/); assert.match(r.grp, /once you hold office/); assert.doesNotMatch(r.grp, /votes you cast/);
      for (const x of r.ink) assert.ok(x >= 4.5, "initials: " + JSON.stringify(r.ink)); assert.deepEqual(r.tabs, ["Ohio House", "U.S. House"]); assert.equal(r.own, "State House");
    });
    assert.deepEqual(errs, []);
  } finally { await b.close(); g.server.close(); }
});
