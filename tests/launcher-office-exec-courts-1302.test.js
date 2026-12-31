"use strict";
// Screen checklist, Office, Executive, Courts and History. At 1280x720 the first matter shows its answers without scrolling,
// the whole bench stands in one row, the levers of office use the width of the page, and History never invents an approval rating.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const wait = ms => new Promise(r => setTimeout(r, ms));
async function open(b, game, start, q, w = 1280, h = 720, sd = 5) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.errs = []; p.on("pageerror", e => p.errs.push(e.message));
  await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
  await p.evaluate(([start, q, sd]) => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start }); G.intro = 0; for (let i = 0; i < q; i++) { if (G.en) enClose(); tick(1); } /* the first matter must be a question: a notice has one button */ G.inbox = G.inbox.filter(i => i.k === "sx" || (i.opts || []).length > 1); G.mm = []; msg = ""; }, [start, q, sd]);
  return p;
}
const go = (p, t) => p.evaluate(t => { tab = t; render(); scrollTo(0, 0); const m = document.querySelector("main.view"); if (m) m.scrollTop = 0; }, t);

const run = async (port, f) => { const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: port, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] }); try { await f(b, game); } finally { await b.close(); game.server.close(); } };
const BAR = `[...document.querySelectorAll("button")].find(b => /Advance a quarter/.test(b.innerText)).getBoundingClientRect().top`;
const govern = (p, off) => p.evaluate(off => { G.off = off; syncSeat(); setExec(off === 2 ? "pres" : "gov", G.me); PRO = null; render(); }, off);

test("Office: the first matter shows two answers at 1280x720, the paper follows a long list, and a citizen's decisions come before the path to the ballot", async () => {
  await run(30903, async (b, game) => {
    const p = await open(b, game, "office", 3); await go(p, "Office"); await wait(500);
    const r = await p.evaluate(BAR => { const bar = eval(BAR), read = document.querySelector(".dk-read"), opts = [...read.querySelectorAll("button")].filter(e => !e.closest(".lnk") && !e.classList.contains("lnk") && e.getBoundingClientRect().height > 20);
      const F = [...document.querySelectorAll(".dk-file-g > div > *")].filter(e => e.getBoundingClientRect().height).map(e => Math.round(e.getBoundingClientRect().left));
      return { bar, seen: opts.filter(e => e.getBoundingClientRect().top + 30 < bar).length, sticky: getComputedStyle(document.querySelector(".dk-main")).position, cols: new Set(F).size, hero: document.querySelector(".dk-hero").getBoundingClientRect().height }; }, BAR);
    assert.ok(r.seen >= 2, "answers in the first view: " + JSON.stringify(r)); assert.equal(r.sticky, "sticky"); assert.equal(r.cols, 2, "the desk file fills two columns"); assert.ok(r.hero < 140, "a low header: " + r.hero); assert.deepEqual(p.errs, []);
    const c = await open(b, game, "organizer", 3); await go(c, "Office"); await wait(500);
    const o = await c.evaluate(BAR => { const y = s => document.querySelector(s).getBoundingClientRect().top; return { bar: eval(BAR), desk: y(".office-desk :is(.it, .office-row)"), path: y(".office-path"), line: document.querySelectorAll(".cp-career").length }; }, BAR);
    assert.ok(o.desk < o.bar - 60 && o.desk < o.path && o.line === 0, "a newcomer has no strip that only says now and the next election: " + JSON.stringify(o)); assert.deepEqual(c.errs, []);
  });
});

test("Executive: answers in the first view for a governor and a President, and an opened lever runs the width of the page", async () => {
  await run(30904, async (b, game) => {
    for (const off of [1, 2]) {
      const p = await open(b, game, "office", 3); await govern(p, off); await go(p, "Executive"); await wait(600);
      const r = await p.evaluate(() => { const L = document.querySelector(".xg-levers"), W = L.getBoundingClientRect().width; const D = [...L.querySelectorAll(":scope > details.xg-acc")]; D.forEach(d => d.open = true); return { W, n: D.length, w: D.map(d => Math.round(d.getBoundingClientRect().width)), wide: document.documentElement.scrollWidth <= innerWidth }; });
      assert.ok(r.n >= 2 && r.w.every(w => w > r.W * .9), "opened levers are full width: " + JSON.stringify(r)); assert.ok(r.wide); assert.deepEqual(p.errs, []); await p.close();
    }
  });
});

test("Courts: the whole bench is one row with faces on screen at 1280x720, says how a judge gets there, and an open seat keeps its place", async () => {
  await run(30905, async (b, game) => {
    const p = await open(b, game, "office", 2);
    for (const lv of ["F", "S"]) {
      await p.evaluate(lv => { tab = "Courts"; render(); CTV = lv; render(); }, lv); await wait(500);
      const r = await p.evaluate(([lv, BAR]) => { const bar = eval(BAR), J = [...document.querySelectorAll(".judicial-bench .jus")]; return { n: J.length, want: G.ct.sc[lv].length, tops: new Set(J.map(e => Math.round(e.getBoundingClientRect().top))).size, face: J.every(e => e.querySelector(".pf").getBoundingClientRect().bottom <= bar), how: document.querySelector(".ct-choose p").textContent, law: lv === "S" ? ctSelText() : "" }; }, [lv, BAR]);
      assert.equal(r.n, r.want); assert.equal(r.tops, 1, "one row"); assert.ok(r.face, "every face is above the bar");
      // U.S. Const. art. II sec. 2, art. III sec. 1: https://www.archives.gov/founding-docs/constitution-transcript (opened 2026-12-28)
      if (lv === "F") assert.match(r.how, /President nominates and the Senate votes.*for life/); else assert.equal(r.how, r.law);
    }
    const v = await p.evaluate(() => { G.ct.sc.S[1] = null; G.ct.vac.push({ lv: "S", seat: 1, q: G.n.q }); render(); return { h: document.querySelector(".ct-choose h3").textContent, vac: document.querySelectorAll(".judicial-bench .jus.vac").length, tops: new Set([...document.querySelectorAll(".judicial-bench .jus")].map(e => Math.round(e.getBoundingClientRect().top))).size }; });
    assert.equal(v.h, "1 seat is open"); assert.equal(v.vac, 1); assert.equal(v.tops, 1); assert.deepEqual(p.errs, []);
  });
});

test("History: someone who never held office gets no approval figure, and the search sits above the entries it searches", async () => {
  await run(30906, async (b, game) => {
    const p = await open(b, game, "citizen", 3); await go(p, "History"); await wait(600);
    const t = await p.evaluate(() => document.querySelector(".cp-first").textContent);
    assert.match(t, /You have not held office yet/); assert.doesNotMatch(t, /5\d%|stood at/); assert.deepEqual(p.errs, []);
    const q = await open(b, game, "office", 12); await go(q, "History"); await wait(400);
    await q.evaluate(() => document.querySelector("main.view .history-report .subnav button:not(.on)").click()); await wait(600);
    const r = await q.evaluate(() => { const y = e => e && e.getBoundingClientRect().top, L = document.querySelector("#al-list"); return { search: y(document.querySelector("#al-q")), list: y(L), text: L.innerText.length, bar: innerHeight }; });
    assert.ok(r.search != null && r.text > 80 && r.search < r.list && r.search < r.bar - 60, JSON.stringify(r)); assert.deepEqual(q.errs, []);
  });
});

test("What the fresh reviewer found stays fixed: a President deals with Congress, look-alike news folds, the archive speaks plainly", async () => {
  await run(30907, async (b, game) => {
    const p = await open(b, game, "office", 3); await govern(p, 2);
    const t = await p.evaluate(() => { const r = {}; tab = "Courts"; render(); CTV = "F"; render(); r.court = document.querySelector(".ct-top").innerText; tab = "Executive"; render(); document.querySelectorAll(".xg-acc").forEach(d => d.open = true); r.levers = document.querySelector(".xg-levers").innerText; tab = "History"; HSUB = "me"; render(); r.first = (document.querySelector(".cp-first") || {}).innerText || ""; return r; });
    assert.doesNotMatch(t.court, /legislature|Draft a bill/); assert.doesNotMatch(t.levers, /[Ss]end to the legislature/); assert.match(t.first, /President of the United States, (at|now) \d+/); assert.doesNotMatch(t.first, /President, Ohio/);
    const q = await open(b, game, "office", 9);
    const w = await q.evaluate(() => { tab = "History"; HSUB = "world"; render(); const e = [...document.querySelectorAll(".c104-event")], all = document.querySelector("main.view").innerText; const h = document.querySelector(".c104-controls").getBoundingClientRect().height; HSUB = "me"; return { n: e.length, map: e.every(x => x.querySelector(".c104-map svg")), odd: (all.match(/untagged|Retained|State tag/g) || []).length, h }; });
    assert.ok(w.n >= 3 && w.map, "every entry has its picture: " + JSON.stringify(w)); assert.equal(w.odd, 0); assert.ok(w.h < 190, "the search is one row: " + w.h);
    await q.evaluate(() => { const o = Object.keys(G.S).filter(x => x !== G.home).slice(0, 3), base = G.sx.st[0]; const add = o.map((st, i) => ({ ...structuredClone(base), id: 90000 + i, k: "clo", sc: st, t: "Plant " + i + " closes", log: [{ q: G.n.q, t: "Plant " + i + " closes." }], open: false, end: G.n.q, act: [], cast: base.cast })); G.sx.st = G.sx.st.concat(add); tab = "Stories"; render(); }); await q.waitForSelector(".ch67-feed li", { state: "attached" }); await wait(300);
    const s = await q.evaluate(() => { const f = document.querySelector(".ch67-feed"); return { top: [...f.querySelectorAll("li>b")].filter(e => /^Plant \d closes/.test(e.textContent)).length, all: (f.textContent.match(/Plant \d closes/g) || []).length }; });
    assert.equal(s.top, 1, "one headline for look-alike closings: " + JSON.stringify(s)); assert.ok(s.all >= 3, "none of them is lost"); assert.deepEqual(p.errs.concat(q.errs), []);
  });
});

test("People shows five colleagues at 1280x720, a citizen's first decision is a paper sheet, and the count of bills keeps its number", async () => {
  await run(30908, async (b, game) => {
    const p = await open(b, game, "office", 3);
    await go(p, "People"); await p.waitForSelector(".r80-row"); await wait(400);
    const n = await p.evaluate(() => { const lim = document.querySelector("main.view").getBoundingClientRect().bottom; return [...document.querySelectorAll(".r80-row")].filter(e => e.getBoundingClientRect().bottom <= lim).length; });
    assert.ok(n >= 5, "colleagues in the first view: " + n);
    const t = await p.evaluate(() => { tab = "Courts"; render(); return document.querySelector(".ct-top").innerText; });
    if (/before (Congress|the legislature)/.test(t)) assert.match(t, /\d+ bills? (is|are) before/); assert.doesNotMatch(t, /^before/m);
    const q = await open(b, game, "citizen", 3);
    const bg = await q.evaluate(() => { tab = "Office"; render(); const e = document.querySelector(".office-desk :is(.it, .office-row)"), c = getComputedStyle(e); return (c.backgroundImage === "none" ? c.backgroundColor : c.backgroundImage).match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number); }); // whatever stands first, a desk item or a story, lies on light paper
    assert.ok(bg[0] > 220 && bg[1] > 205 && bg[2] > 180 && bg[2] < bg[0], "a sheet of paper: " + bg); assert.deepEqual(p.errs.concat(q.errs), []);
  });
});

test("The archive says it opens on the entries that stood out, and one press shows them all", async () => {
  await run(30909, async (b, game) => {
    const p = await open(b, game, "office", 3); await p.evaluate(() => { HSUB = "world"; }); await go(p, "History");
    const head = () => p.evaluate(() => document.querySelector("#c104-results").textContent), total = await p.evaluate(() => ch104All().length), out = await p.evaluate(() => ch104All().filter(e => e.w >= 2).length);
    assert.ok(total > out); assert.equal(await head(), `${out} matching ${out === 1 ? "entry" : "entries"} that stood out`);
    await p.click("#c104-all"); assert.equal(await head(), `${total} matching entries`); assert.equal(await p.locator("#c104-all").count(), 0);
    await p.click("#c104-reset"); assert.ok(await p.locator("#c104-reset").isHidden(), "nothing to clear when nothing is set");
    const y = await p.evaluate(() => { const e = alEras(), st = {}; for (const x of G.al.ev) if (x.st) (st[alYear(x.q)] = st[alYear(x.q)] || new Set()).add(x.st); return { ok: e.every(r => r.st.size === (st[r.y] || new Set()).size), laws: e.reduce((a, r) => a + r.law, 0), signed: Object.entries(G.al.lb).filter(([k]) => k !== G.home).flatMap(([, l]) => l).filter(x => !["failed", "vetoed", "statement"].includes(x.r)).length }; });
    assert.ok(y.ok && y.signed > 0 && y.laws >= y.signed, "the year table counts the states and the laws the entries tell of: " + JSON.stringify(y)); assert.deepEqual(p.errs, []);
  });
});

test("One word for one thing: judges, look-alike files, decided files", async () => {
  await run(30910, async (b, game) => {
    // Which files are open depends on every draw of the simulation: take the first seed with three of a kind.
    let p; for (let sd = 5; sd < 45; sd++) { p = await open(b, game, "citizen", 6, 1280, 720, sd); if (await p.evaluate(() => { const by = {}; sxOpen().filter(x => x.sc !== G.home).forEach(x => by[x.k] = (by[x.k] || 0) + 1); return Math.max(0, ...Object.values(by)) > 2; })) break; await p.close(); } await go(p, "Stories"); await p.waitForSelector(".sty-list");
    const s = await p.evaluate(() => { const els = sxOpen().filter(x => x.sc !== G.home), by = {}; els.forEach(x => by[x.k] = (by[x.k] || 0) + 1); return { most: Math.max(...Object.values(by)), n: els.length, cards: els.every(x => document.querySelector(`.sty-row[data-file="${x.id}"]`)), folded: document.querySelectorAll(".ch67-same .sty-row").length, draft: [...document.querySelectorAll("main.view button")].some(x => /^Draft a bill$/.test(x.textContent)) }; });
    assert.ok(s.most > 2, "this career has look-alike files: " + JSON.stringify(s)); assert.equal(s.folded, s.most - 1); assert.ok(s.cards, "no file is lost"); assert.ok(!s.draft);
    const d = await p.evaluate(() => { const company = STY.clo.mk(G.home === "TX" ? "OH" : "TX", 1); company.t = STY.clo.title(company); for (let i = 0; i < 3; i++) { if (G.en) enClose(); tick(1); } if (!company.d.res) throw Error("company decision missing"); return sxOpen().filter(x => x.sc !== G.home && x.d.res).map(x => sxStatus(x).stamp); });
    assert.ok(d.length && d.every(x => x === "DECIDED"), "a company that has left is not still developing: " + d);
    const q = await open(b, game, "office", 6);
    const c = await q.evaluate(() => { tab = "Courts"; render(); const g = [...document.querySelectorAll(".jus")].map(e => [e.dataset.philosophy, e.querySelector(".judicial-profile-meta").textContent]); return { g, strip: document.querySelector(".court-strip").textContent }; });
    assert.ok(c.g.length); for (const [k, t] of c.g) assert.match(t, k === "mid" ? /no clear lean/ : /(mildly|firmly) (liberal|conservative)/); assert.match(c.strip, /seats filled/); assert.doesNotMatch(c.strip, /confirmed/);
    assert.deepEqual(p.errs.concat(q.errs), []);
  });
});

test("A case that waits for the governor stands first on Courts, and a page with something open says so once", async () => {
  await run(30911, async (b, game) => {
    const p = await open(b, game, "office", 0);
    const r = await p.evaluate(() => { startFresh(); newGame({ st: "MI", pt: "D", sd: 24, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); exStale(); officeStaffing(); let c; for (let i = 0; i < 40; i++) { if (G.en) enClose(); G.mm = []; c = openI().find(x => x.k === "exec" && x.sub === "ctarg"); if (c) break; tick(1); } msg = ""; tab = "Courts"; CTV = "S"; render(); const d = document.querySelector(".court-decisions"), t = document.querySelector(".ct-top"), m = document.querySelector("main.view"); return { found: !!c, top: d && d.getBoundingClientRect().top, wide: d && d.getBoundingClientRect().width / m.clientWidth, before: d && !!(d.compareDocumentPosition(t) & 4), answer: d && d.querySelector("button").getBoundingClientRect().top }; });
    assert.ok(r.found, "this career reaches a lawsuit"); assert.ok(r.before && r.top < 330 && r.wide > .85, JSON.stringify(r)); assert.ok(r.answer < 660, "the first answer is in the first view: " + r.answer);
    const q = await open(b, game, "citizen", 3); await go(q, "Stories"); await q.waitForSelector(".ch67-counts");
    const s = await q.evaluate(() => [document.querySelector(".ch67-counts").innerText, document.querySelector("main.view").innerText, sxOpen().some(x => sxStatus(x).k === "read" && sxStatus(x).a)]);
    assert.ok(s[2], "the citizen's own plan is open"); assert.match(s[0], /2 open to you; the petition closes this quarter/); assert.doesNotMatch(s[1], /nothing to decide now/);
    await q.evaluate(() => { PCH = "FORMER"; }); await go(q, "People"); const f = await q.evaluate(() => [document.querySelectorAll(".former-desk .person-card").length, document.querySelectorAll(".former-desk .person-open").length]); assert.ok(f[0] > 0); assert.equal(f[0], f[1], "every card says it opens");
    const tiles = await q.evaluate(() => [...document.querySelectorAll(".former-desk .pf-plate>b")].filter(e => e.offsetParent).length); assert.equal(tiles, 0, "somebody without a painting is a plain line, not a blank tile");
    assert.deepEqual(p.errs.concat(q.errs), []);
  });
});

test("an open court seat shows the nominees as people and names the staff's pick, and the staff's pick is who gets nominated", async () => {
  await run(30912, async (b, game) => { const p = await open(b, game, "office", 0), errs = p.errs;
    const r = await p.evaluate(() => {
      G.off = 2; syncSeat(); setExec("pres", G.me);
      const C = G.ct, i = C.sc.F.findIndex(id => id && who(id)), j = who(C.sc.F[i]); j.out = { q: G.n.q, how: "retired" }; delete j.now; C.sc.F[i] = null; C.vac.push({ lv: "F", i, q: G.n.q }); ctNom("F", C.vac.find(v => v.lv === "F" && v.i === i));
      const n = G.ex.nom.find(x => x.jud && x.l === "F" && x.st === "pick"), it = G.inbox.find(x => x.nid === n.id && x.st === "open"); tab = "Courts"; CTV = "F"; const before = JSON.stringify(G.ex); render();
      const d = document.querySelector(".court-decisions"), cards = [...d.querySelectorAll(".pp-c")], out = { names: n.cands.map(m => m.nm), cards: cards.map(c => c.querySelector(".pp-n").textContent), faces: cards.filter(c => c.querySelector("img.pt")).length, cost: cards.map(c => c.querySelector(".opt-cost").textContent), text: d.textContent, pure: before === JSON.stringify(G.ex) };
      const staff = /Take my staff’s pick: ([^\n]+?)(?=$|[^\p{L} .'’-])/u.exec([...d.querySelectorAll("button")].map(x => x.textContent).find(t => /staff’s pick/.test(t))); out.staff = staff && staff[1].trim(); inboxAct(it.id, "auto"); out.sent = n.cands[n.pick] && n.cands[n.pick].nm; return out;
    });
    assert.deepEqual(r.cards, r.names); assert.equal(r.cards.length, 3); assert.equal(r.faces, 3); assert.ok(r.pure, "drawing the page changed the nominations");
    r.cost.forEach(c => assert.match(c, /^Senate about \d+ to \d+: likely (confirmed|rejected)$/)); assert.equal(r.staff, r.sent); assert.match(r.text, new RegExp("If you give no answer: your staff nominate " + r.sent)); assert.deepEqual(errs, []);
  });
});

test("Stories never calls a finished matter developing or a missed deadline a move, and a headline is not repeated under itself", async () => {
  await run(30913, async (b, game) => { const p = await open(b, game, "office", 14);
    const r = await p.evaluate(() => { tab = "Stories"; render(); const st = d => sxStamp(d);
      return { move: /your move/i.test(document.querySelector("main.view").textContent), missed: G.sx.st.some(s => s.log.some(e => e.y && /^You let the moment pass/.test(e.t))),
        stamps: [st({ k: "site", stg: 2, d: { win: "OH" } }), st({ k: "clo", stg: 1, d: { res: { k: "move" } } }), st({ k: "con", stg: 1, d: { res: 0 } }), st({ k: "con", stg: 0, d: { res: 0 } })],
        twice: [...document.querySelectorAll(".ch67-feed li")].filter(li => { const h = (li.querySelector("b") || {}).textContent || ""; const L = [h, ...[...li.querySelectorAll(":scope>span")].map(s => s.textContent)], w = x => x.split(". ")[0].replace(/\.$/, "").replace(/ (is|was) cleared$/, " cleared"); return L.some((x, i) => i && w(x) === w(L[i - 1])); }).length }; });
    assert.equal(r.missed, true, "the example career let a deadline pass"); assert.equal(r.move, false); assert.deepEqual(r.stamps, ["DECIDED", "DECIDED", "IN THE PAPERS", "DEVELOPING"]); assert.equal(r.twice, 0); assert.deepEqual(p.errs, []);
  });
});

test("Outside the chambers: near people first, the rest in groups that add up to everyone, and one search over all of them", async () => {
  await run(30914, async (b, game) => { const p = await open(b, game, "office", 9);
    await p.evaluate(() => { PCH = "FORMER"; tab = "People"; render(); });
    const r = await p.evaluate(() => { const g = fsGroups(), all = former(); return { all: all.length, sum: g.near.length + g.out.reduce((n, x) => n + x[1].length, 0), nearOk: g.near.every(fsNear), folds: [...document.querySelectorAll(".fs-fold")].map(d => [d.open, d.querySelectorAll(".person-card").length, +d.querySelector("summary span").textContent]), name: all[all.length - 1].nm }; });
    assert.ok(r.all >= 20, "the example career has a long list: " + r.all); assert.equal(r.sum, r.all, "nobody is left out"); assert.ok(r.nearOk); assert.ok(r.folds.length > 1); assert.ok(r.folds.every(x => !x[0] && x[1] === 0 && x[2] > 0));
    await p.click(".fs-fold:last-of-type summary"); await p.waitForFunction(() => document.querySelector(".fs-fold:last-of-type .person-card"));
    await p.fill("#fsq", r.name); const f = await p.evaluate(n => ({ hits: [...document.querySelectorAll(".fs-hits .person-name")].map(e => e.textContent), hid: document.querySelector(".fs-all").hidden, focus: document.activeElement.id, n }), r.name);
    assert.ok(f.hits.length > 0 && f.hits.every(t => t.includes(f.n)), JSON.stringify(f)); assert.equal(f.hid, true); assert.equal(f.focus, "fsq");
    await p.fill("#fsq", "<i>nobody"); assert.equal(await p.evaluate(() => document.querySelectorAll(".fs-hits i").length), 0); assert.match(await p.textContent(".fs-hits"), /Nobody who left office matches “<i>nobody”/); assert.deepEqual(p.errs, []);
  });
});

test("Outside the chambers: what a person did with the player is read from the record, comes first, and nothing is said without one", async () => {
  await run(30915, async (b, game) => { const p = await open(b, game, "office", 9);
    const r = await p.evaluate(() => { PCH = "FORMER"; tab = "People"; const L = former(), m = L.filter(x => !(x.mem || []).length).slice(0, 4), q = G.n.q;
      m.forEach(x => { x.vr = []; }); G.me.vr = [[q, "a1", 1, "A"], [q, "a2", 0, "B"], [q, "a3", 2, "C"]]; const bill = { id: "z9", t: "Z", sp: { id: 0 }, st: "dead" }; G.done.push(bill);
      m[0].vr = [[q, "a1", 1], [q, "a2", 1], [q, "a3", 1]]; m[1].vr = [[q, "z9", 0], [q, "z9", 1]]; G.dl.push({ id: 9999, q, st: "open", k: "favor", by: "them", mid: m[2].id, t: "return the favor" });
      const say = m.map(x => fsTie(x)[0]), before = JSON.stringify([G.dl, G.me.vr, m]); render();
      const rows = formerRowsH([m[3], m[0], m[1], m[2]], formerRole), box = document.createElement("div"); box.innerHTML = rows;
      const ord = [...box.querySelectorAll(".fs-lines .person-card, .fs-cards .person-card")].map(e => [e.parentElement.className, e.querySelectorAll(".fs-tie").length]);
      return { say, pure: before === JSON.stringify([G.dl, G.me.vr, m]), ord, art: box.querySelectorAll(".fs-lines .person-art").length, lines: document.querySelectorAll(".fs-lines .person-card").length, first: document.querySelector(".former-secs h3").textContent, last: [...document.querySelectorAll(".former-secs h3")].pop().textContent }; });
    assert.deepEqual(r.say, ["With you on one of two votes", "Voted for your bill", "Owes you a favor", ""]); assert.ok(r.pure, "drawing the page changed the game"); assert.equal(r.art, 0, "a line of text holds no picture slot"); assert.ok(r.lines > 0);
    for (const k of ["fs-cards", "fs-lines"]) { const t = r.ord.filter(x => x[0] === k).map(x => x[1]); assert.deepEqual(t, [...t].sort((x, y) => y - x), "people with a history come first"); }
    assert.match(r.last, /executive branch/i, "a long list comes before the governor and the President"); assert.deepEqual(p.errs, []);
  });
});

test("a governor's Office shows Sign and Veto without scrolling, and a crisis left alone is not said to have passed", async () => {
  await run(30916, async (b, game) => { const p = await open(b, game, "office", 0);
    const r = await p.evaluate(() => { startFresh(); newGame({ st: "MI", pt: "D", sd: 21, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); exStale(); officeStaffing();
      let x; for (let i = 0; i < 40; i++) { if (G.en) enClose(); G.mm = []; x = G.bills.find(z => z.st === "exec" && z.lvl !== "F"); if (x) break; tick(1); } msg = ""; tab = "Office"; render(); const q = [...document.querySelectorAll(".dk-q")].find(e => /signature/i.test(e.textContent)); if (q) q.click();
      const c = document.querySelector(".sgn-c"), kids = [...document.querySelectorAll(".sgn-c button")].map(e => Math.round(e.getBoundingClientRect().bottom)); return { found: !!x && !!c, kids, h: innerHeight, says: STY.frc.auto() }; });
    assert.ok(r.found, "this career reaches a bill to sign"); assert.equal(r.kids.length, 2); r.kids.forEach(y => assert.ok(y < 672, "above the bottom bar: " + y)); assert.doesNotMatch(r.says, /passed/); assert.deepEqual(p.errs, []);
  });
});

test("a President's desk opens on the bill that lapses this quarter, says plainly what was left, and reads national papers", async () => {
  await run(30917, async (b, game) => { const p = await open(b, game, "office", 0);
    const r = await p.evaluate(() => { startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; setExec("pres", G.me); G.off = 2; syncSeat(); exStale(); officeStaffing(); tab = "Office";
      for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } const x = G.bills.find(z => z.lvl === "F"); if (x) { x.st = "exec"; x.fin = x.fin || x.p; }
      const c = STY.frc.mk(); c.pend = 1; c.due = G.n.q + 2; G.sx.st.includes(c) || G.sx.st.push(c); sxLog(c, "You let the moment pass: No order was given, and the crisis goes on.", 1);
      const W = officeWork(), tags = dkQueue(W).map(q => q.tag), row = officeStoryRow(c, 1);
      G.inbox.push({ id: 99001, k: "sto", t: "Decision: “Family Support Act”", st: "done", q: G.n.q, end: G.n.q + 1, res: "““Family Support Act” is on your desk” closed: You left it undecided: Became law without the President’s signature." });
      G.news.unshift({ q: "Q4 2027", h: "2027 in review: Ohio", b: "Ohio.", st: "OH" }, { q: "Q4 2027", h: "2027 in review: the nation", b: "The nation." });
      G.news.length = 2; const press = officePressH(), rec = officeRecentH().replace(/<[^>]*>/g, "|"); return { x: !!x, tags, row: row.replace(/<[^>]*>/g, " "), press, rec }; });
    assert.ok(r.x, "this career reaches a bill to sign"); assert.equal(r.tags[0], "Signature", r.tags.join()); assert.doesNotMatch(r.row, /let the moment pass/);
    assert.match(r.press, /the nation/); assert.doesNotMatch(r.press, /review: Ohio/); assert.match(r.rec, /“Family Support Act”\| You left it undecided\. Became law/); assert.doesNotMatch(r.rec, /closed:|Decision:/); assert.deepEqual(p.errs, []);
  });
});

test("a crisis names all six answers in the first view at 1280x720, and says what silence does", async () => {
  await run(30918, async (b, game) => { const p = await open(b, game, "office", 0);
    await p.evaluate(() => { G.off = 2; syncSeat(); setExec("pres", G.me); exStale(); officeStaffing(); for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.mm = []; tick(1); } G.mm = []; msg = ""; QREP = null; G.bills.forEach(x => { if (x.st === "exec") x.st = "committee"; }); G.sx.st.forEach(s => { s.open = 0; s.pend = 0; }); frInit().ks = ["border", "cyber", "oil"];
      const c = STY.frc.mk(); if (!G.sx.st.includes(c)) G.sx.st.push(c); if (!c.pend) sxAsk(c, 1); DKS = null; tab = "Office"; render(); });
    await p.waitForFunction(() => document.querySelector(".office-ask .chx") && !document.querySelector(".office-ask .chx-r")); await wait(200); // the effects of each answer are worked out after the page is drawn
    const r = await p.evaluate(BAR => ({ bar: eval(BAR), a: [...document.querySelectorAll(".office-ask .opts>.chx>button")].map(e => [e.textContent, Math.round(e.getBoundingClientRect().top)]), t: document.querySelector(".office-ask").textContent }), BAR);
    assert.equal(r.a.length, 6, JSON.stringify(r.a)); r.a.forEach(x => assert.ok(x[1] + 22 < r.bar, x[0] + " at " + x[1])); assert.match(r.t, /If you give no answer: *The crisis stays on your desk/); assert.doesNotMatch(r.t, /nobody holds it against you/); assert.deepEqual(p.errs, []);
  });
});

test("first day: the platform is one slim strip, no issue moves when it is chosen, and the calendar box starts with its title", async () => {
  await run(30919, async (b, game) => { const p = await open(b, game, "office", 0);
    const look = n => p.evaluate(n => { G.intro = 1; G.plat = ["edu", "hlt", "inf"].slice(0, n); tab = "Office"; render(); const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.height].map(Math.round); };
      return { strip: R(document.querySelector(".ar-wide")), open: [...document.querySelectorAll(".ar-step:not(.ar-wide)")].map(R), chips: [...document.querySelectorAll(".ar-wide .plat-chip")].map(R), go: (document.querySelector(".ar-wide .fdd button") || {}).textContent || "" }; }, n);
    const ready = async () => { await p.waitForTimeout(100); await p.evaluate(() => document.fonts.ready.then(() => 1)); await p.waitForTimeout(150); }; await look(0); await ready(); await look(3); await ready(); // measure in the game's own letters: a slow start still shows the stand-in font, which is wider
    const a = await look(0), c = await look(2), d = await look(3);
    for (const x of [a, c, d]) { assert.equal(x.open.length, 2); assert.ok(x.strip[2] < 110, "strip height " + x.strip[2]); x.open.forEach(o => assert.ok(o[2] > x.strip[2], "an open step has more room")); assert.ok(x.chips.length >= 3); }
    for (const x of [c, d]) x.chips.forEach((k, i) => assert.ok(Math.abs(k[1] - a.chips[i][1]) <= 1, "issue moved " + k[1] + " from " + a.chips[i][1])); assert.match(c.go, /Continue with 2/); assert.match(d.go, /Continue to your desk/);
    await p.setViewportSize({ width: 778, height: 745 }); const n0 = await look(0), n3 = await look(3); assert.equal(n0.strip[2], n3.strip[2], "narrow window: the strip keeps its height"); assert.deepEqual(n0.open.map(x => x[1]), n3.open.map(x => x[1])); await p.setViewportSize({ width: 1280, height: 720 });
    const cal = await p.evaluate(() => { G.intro = 0; render(); const l = document.querySelector(".dk-list"), h = [...l.querySelectorAll("h3")].find(e => e.offsetHeight), s = getComputedStyle(h); return { t: h.textContent, gap: h.getBoundingClientRect().top - l.getBoundingClientRect().top, line: parseFloat(s.borderTopWidth), pad: parseFloat(s.paddingTop), listW: l.getBoundingClientRect().width, brief: Math.abs(document.querySelector(".dk-brief").getBoundingClientRect().left - l.getBoundingClientRect().left) <= 2, mainW: document.querySelector(".dk-main").getBoundingClientRect().width }; });
    assert.match(cal.t, /Next on the calendar/); assert.ok(cal.gap < 20, "gap " + cal.gap); assert.equal(cal.line + cal.pad, 0); assert.ok(cal.mainW > cal.listW * 1.4 && cal.brief, "a clear desk leads with the work; the narrow column holds the calendar and the briefing"); assert.deepEqual(p.errs, []);
  });
});
