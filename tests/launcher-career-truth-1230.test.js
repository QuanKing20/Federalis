// What the pages say about a career, compared with what happened in it: a seat won, a U.S. House primary lost, then no office.
// The career is played with the game's own player actions (raise money, file, advance) through the real launcher.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let GAME = null, B = null, SAVE = null;
nodeTest.after(async () => { if (B) await B.close(); if (GAME) { GAME.server.close(); if (GAME.server.closeAllConnections) GAME.server.closeAllConnections(); } });
async function open(w, h) {
  if (!GAME) { GAME = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30868, desktop: true }); await GAME.listen(); B = await chromium.launch({ args: ["--disable-gpu"] }); }
  const p = await (await B.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(GAME.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
  if (!SAVE) SAVE = await p.evaluate(() => {
    // Any change to the simulation shifts what one seed plays out, so take the first seed whose career has this shape.
    for (let sd = 26; sd < 90; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0;
    const has = re => (G.ms || []).some(m => re.test(m.k || ""));
    for (let i = 0; i < 30 && !(has(/^primlose/) && G.off < 0 && !G.camp); i++) { if (!has(/^won/)) { if (G.run !== "seat") setRun("seat"); } else if (G.run !== "ush" && !has(/^primlose/)) { fund(); fund(); balDrive("ush"); setRun("ush"); } tick(); EN = null; ELN = 0; }
    tick(); EN = null; ELN = 0; const n = re => G.ms.filter(m => re.test(m.k || "")).length;
    if (n(/^won/) === 1 && n(/^primlose/) === 1 && !n(/^lost/) && G.off < 0 && !G.ms.some(m => /became chair/.test(m.t))) return saveText(); } return null; });
  assert.ok(SAVE, "a career with a seat won, then a primary lost");
  assert.equal(await p.evaluate(s => { MN.on = 0; const r = loadText(s); G.intro = 0; EN = null; ELN = 0; render(); return r; }, SAVE), true);
  return p;
}
const go = async (p, t) => { await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(600); return p.evaluate(() => document.querySelector("main.view").innerText); };

test("one lost primary is told as one loss, everywhere, and never as a November defeat or a lost seat", async () => {
  const p = await open(1440, 900);
  const f = await p.evaluate(() => ({ ms: G.ms.map(m => [m.k, m.q, m.t]), lost: G.me.lost, off: G.off, yrs: G.yrs, car: G.me.car.map(x => x.t), rival: G.me.nem && who(G.me.nem.id).nm }));
  assert.equal(f.ms.filter(m => /^won/.test(m[0])).length, 1, JSON.stringify(f.ms)); assert.equal(f.ms.filter(m => /^primlose/.test(m[0])).length, 1); assert.equal(f.off, -1);
  assert.equal(f.lost, 1, "one campaign lost"); assert.deepEqual(f.ms.filter(m => /^lost/.test(m[0])), [], "no November loss on record");
  const h = await go(p, "History");
  assert.match(h, /One election win, then a lost primary, then out of office/); assert.equal((h.match(/Lost the (?:\d{4} )?Democratic primary/g) || []).length, 2, "once on the timeline, once in the record list"); assert.doesNotMatch(h, /defeat|Lost the (?:\d{4} race|U\.S\. House race)/i);
  const y = [...h.matchAll(/(\d+) years? in public life/g)].map(m => +m[1]); assert.ok(y.length >= 1); for (const n of y) assert.equal(n, Math.floor(f.yrs + .25));
  const chron = f.car.find(t => /^Left office after/.test(t)); assert.equal(+chron.match(/\d+/)[0], y[0], "the departure entry and the page give the same years: " + chron);
  // the rival is named on the out-of-office card, which a special election can hold back for a few quarters
  await p.evaluate(() => { for (let i = 0; i < 8 && !sxOpen().some(x => x.k === "out"); i++) { tick(); EN = null; ELN = 0; } });
  await go(p, "Stories"); /* Stories shows one file at a time: open the out-of-office one */ await p.evaluate(() => sxOpenFile(sxOpen().find(x => x.k === "out").id)); const s = await p.evaluate(() => { document.querySelectorAll("main.view details.decision-more").forEach(d => d.open = true); return document.querySelector("main.view").innerText; }); assert.doesNotMatch(s, /seat you lost|who beat you/); assert.ok(s.includes("the U.S. House seat you ran for"), "the rival line names the race, and this career has one: " + f.rival);
  // a career saved before the fix, holding a second loss for the same race
  const old = await p.evaluate(() => { const q = G.ms.find(m => /^primlose/.test(m.k)).q.slice(-4); G.ms.splice(G.ms.length - 1, 0, { k: "lostush" + q, t: "Lost the U.S. House race", q: "Q4 " + q }); G.me.car.push({ q: (+q - 2027) * 4 + 3, t: "Lost the " + q + " race for the U.S. House" }); tab = "History"; render(); return new Promise(r => setTimeout(() => r(document.querySelector("main.view").innerText), 600)); });
  assert.match(old, /One election win, then a lost primary, then out of office/); assert.doesNotMatch(old, /Lost the U\.S\. House race|Lost the \d{4} race/);
  await p.context().close();
});

test("the press table counts every new law and economic report the edition holds", async () => {
  const p = await open(1440, 900);
  const r = await p.evaluate(() => ["Oregon enacts Affordable Homes Act", "Fair Share Revenue Act becomes law in New Mexico", "New law in Texas: Safe Streets Act", "Federal law: Community Schools Act", "“Defense Readiness Act” clears Congress"].map(h => nkind({ h, b: "" })).concat([nkind({ h: "Ohio: Clean Water Act", b: "Gov. Ann Lee (D) signs the Clean Water Act in Ohio, 60–39." }), nkind({ h: "Recession begins", b: "" }), nkind({ h: "Health Access Act vetoed", b: "" })]));
  assert.deepEqual(r.slice(0, 7), ["law", "law", "law", "law", "law", "law", "econ"]); assert.notEqual(r[7], "law", "a vetoed bill is not a new law");
  const laws = await p.evaluate(() => G.news.filter(n => /\benacts\b|becomes law|^New law in|^Federal law/.test(n.h)).map(n => [n.h, nkind(n)])); assert.ok(laws.length > 0, "the career has new laws in the papers"); for (const [h, k] of laws) assert.equal(k, "law", h);
  assert.match(await go(p, "News"), /\nLaws\s/);
  await p.context().close();
});

test("a company that has decided is no longer 'weighing' it, and a resignation is not still being investigated", async () => {
  const p = await open(1440, 900);
  const r = await p.evaluate(() => { let n = 0, bad = []; /* one career may see no company decide, so later careers are read until one does */ for (let sd = 0; sd < 5 && !n; sd++) { if (sd) { newGame({ st: "OH", pt: "D", sd: 500 + sd, nm: "QA", start: "office", age: 40 }); G.intro = 0; MN.on = 0; } for (let i = 0; i < 24; i++) { tick(); EN = null; ELN = 0; for (const s of G.sx.st) if (s.k === "clo" && /closed|leaves|stays|closes|keeps/i.test(((s.log || []).slice(-1)[0] || {}).t || "")) { n++; if (/weighs closing/.test(s.t)) bad.push(s.t + " / " + s.log.slice(-1)[0].t); } } } return { n, bad, op: opinion("led", { h: "Labor Secretary Ann Lee resigns", b: "", k: "scandal", q: "Q3 2035" }) }; });
  assert.ok(r.n > 0, "the career saw a closing decided"); assert.deepEqual(r.bad, []); assert.match(r.op, /resignation/i); assert.doesNotMatch(r.op, /investigation proceeds/);
  await p.context().close();
});

test("a recession with output still growing says why", async () => {
  const p = await open(1440, 900);
  const r = await p.evaluate(() => { const row = (g, u) => { const x = G.n.hist[G.n.hist.length - 1].slice(); x[2] = g; x[4] = u; return x; }; return [cpEconVerdict([4, 4.2, 4.8, 5.3, 5.9].map(u => row(1, u)), 1)[1], cpEconVerdict([5, 5, 5, 5, 5].map(u => row(1, u)), 1)[1], cpEconVerdict([5, 5, 5, 5, 5].map(u => row(-1, u)), 1)[1]]; });
  assert.match(r[0], /recession because unemployment has climbed 1\.9 points/); assert.match(r[1], /two quarters in a row/); assert.doesNotMatch(r[2], /counts as a recession|two quarters/);
  await p.context().close();
});

test("no formula words or developer tools on Nation and Economy; mood and home prices carry words or units", async () => {
  const p = await open(1440, 900);
  for (const t of ["State", "Economy", "Energy", "Justice"]) { const x = await go(p, t); assert.doesNotMatch(x, /structural|stress test|QoQ|Target \d+\.\d|Supply shock|demand \d\.\d|CREDIT \d|modeled tax/i, t); }
  const n = await go(p, "State"); assert.match(n, /VOTER MOOD\s+(Happy|Content|Mixed|Uneasy|Angry)/i); assert.match(n, /HOME PRICE\s+[\d.]+\s+years’ income/i); assert.match(n, /Unemployment should (stay near|rise toward|fall toward) \d+%/);
  assert.equal(await p.evaluate(() => typeof stress), "function", "the tool stays for tests");
  const e = await go(p, "Energy"), rm = await p.evaluate(() => Math.round(G.S[G.home].en.rm * 100)); const near = (e.match(/(\d+)% spare/) || [])[1]; assert.equal(+near, rm); assert.doesNotMatch(e, /\d+\.\d+% spare|Hydro\s+0%/);
  await p.context().close();
});

test("at 1440, 1280 and 150% scaling: timeline labels never touch, titles show, labels are not cut", async () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [960, 600]]) {
    const p = await open(w, h); await go(p, "History");
    const hit = await p.evaluate(() => { const L = [...document.querySelectorAll(".cpr-mk")].map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = [...e.children].filter(c => c.getClientRects().length && c.innerText).map(c => c.getBoundingClientRect()); return { l: Math.min(...b.map(x => x.left)), r: Math.max(...b.map(x => x.right)), t: Math.min(...b.map(x => x.top)), b: Math.max(...b.map(x => x.bottom)), n: e.innerText.replace(/\n/g, " ") }; }); const o = []; L.forEach((a, i) => L.slice(i + 1).forEach(c => { if (a.l < c.r && c.l < a.r && a.t < c.b && c.t < a.b) o.push(a.n + " x " + c.n); })); return { n: L.length, o }; });
    assert.ok(hit.n >= 4, "markers " + hit.n); assert.deepEqual(hit.o, [], w + "px");
    for (const t of ["Stories", "News", "State", "Economy", "Energy"]) { await go(p, t); const b = await p.evaluate(() => { const e = [...document.querySelectorAll("#main-content > header h1, #main-content > header h2, #main-content .command-hero h2, #main-content header h2")].find(x => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(), paper = document.querySelector(".mp"); return { ok: r.height > 10, under: paper ? r.bottom - paper.getBoundingClientRect().top : -1 }; }); assert.ok(b && b.ok, t + " has its title at " + w); assert.ok(b.under <= 0, t + " title clear of the paper at " + w); }
    await go(p, "Economy"); const cut = await p.evaluate(() => [...document.querySelectorAll(".cp-tl-l")].filter(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), t = e.closest(".cp-tile").getBoundingClientRect(); return b.right > t.right || e.scrollWidth > e.clientWidth + 1; }).map(e => e.innerText)); assert.deepEqual(cut, [], w + "px tiles");
    await go(p, "State"); const gap = await p.evaluate(() => { const b = s => document.querySelector("#main-content " + s).getBoundingClientRect(), rec = b(".nation-state-record"), atlas = b(".nation-atlas"), top = Math.max(atlas.bottom, b(".cp-nation").bottom); // the trend chart stands between the map and the record since 1229: no hole under the map, and the record keeps the map's left edge
      return { next: Math.min(...[...document.querySelectorAll("#main-content *")].map(e => e.getBoundingClientRect()).filter(r => r.height > 60 && r.width > 300 && r.top >= top - 2).map(r => r.top)) - top, left: Math.abs(rec.left - atlas.left) }; }); assert.ok(gap.next < 80, "no hole under the map at " + w + ": " + gap.next); assert.ok(gap.left < 2, "the record keeps the map's left edge at " + w);
    await p.context().close();
  }
});

test("initials on the cream Secretary cards read on their plate in both portrait styles, and leader titles on People never touch", async () => {
  const p = await open(1440, 900); await go(p, "People"); await p.setViewportSize({ width: 880, height: 900 }); await p.waitForTimeout(400);
  const g = await p.evaluate(() => { const L = [...document.querySelectorAll(".r80-row .r80-badge")].slice(0, 6).map(e => { const r = document.createRange(); r.selectNodeContents(e); const c = e.closest(".r80-row").getBoundingClientRect(), b = r.getBoundingClientRect(); return { t: b.top, b: b.bottom, in: b.right <= c.right + 1 }; }); return { n: L.length, in: L.every(x => x.in), gap: L.slice(1).map((r, i) => r.t - L[i].b) }; }); // the row of leaders above the list repeated its first rows and is gone in a narrow window
  assert.ok(g.n >= 4, "titles " + g.n); assert.ok(g.in, "a title leaves its row"); for (const x of g.gap) assert.ok(x >= 4, "gaps between titles " + g.gap.map(Math.round));
  await p.setViewportSize({ width: 1440, height: 900 });
  // whether a nominee has a painting depends on the career, so the game’s own initials plate is drawn for each of the three nominees on the desk
  const c = await p.evaluate(async () => { startFresh(); newGame({ st: "OH", pt: "D", sd: 12, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; setExec("pres", { nm: G.me.nm, p: G.me.p, ideo: G.me.ideo, int: G.me.int, id: 0, P: 1 }, "defeated"); G.off = 2; tick(1); G.inbox = G.inbox.filter(i => i.sub === "cab"); EN = null; ELN = 0; tab = "Office"; render(); await new Promise(r => setTimeout(r, 900)); const N = G.ex.nom.find(n => n.l === "F" && n.st === "pick"); document.querySelectorAll(".office-choice").forEach((e, i) => { e.firstElementChild.outerHTML = castPlate(N.cands[i], 40, ""); }); await new Promise(r => setTimeout(r, 300)); const lum = c => c.match(/\d+/g).slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((a, x, i) => a + x * [.2126, .7152, .0722][i], 0);
    const read = () => [...document.querySelectorAll(".office-choice .pf-plate")].map(e => { const a = lum(getComputedStyle(e).backgroundColor), b = lum(getComputedStyle(e.querySelector("b")).color); return { paper: a, ink: b, ratio: (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }; });
    const poster = read(); ST.pst = "paint"; render(); await new Promise(r => setTimeout(r, 300)); document.querySelectorAll(".office-choice").forEach((e, i) => { e.firstElementChild.outerHTML = castPlate(N.cands[i], 40, ""); }); await new Promise(r => setTimeout(r, 300)); return { poster, paint: read() }; });
  for (const k of ["poster", "paint"]) { assert.equal(c[k].length, 3, "three nominees on the desk, " + k); for (const x of c[k]) assert.ok(k === "poster" ? x.ratio >= 4.5 && x.paper > x.ink : x.ink > .6, `${k} initials read: ${JSON.stringify(x)}`); }
  await p.context().close();
});

test("savings just below zero read as $0, and a loaded older save says its reasons in plain words at once", async () => {
  const p = await open(1440, 900);
  const r = await p.evaluate(() => {
    const zero = [-.3, 0, .3].map(resTxt), t0 = saveText(), whys = () => JSON.stringify(Object.values(G.S).map(s => s.why)), now = whys();
    if (!loadText(t0)) throw Error("load"); const same = whys() === now, x = JSON.parse(saveText()), g = x.G || x;
    const old = { u: "Target 4.9% = structural 4.6 (jobs demanded are 99.1% of baseline across 11 industries).", w: "Pay grows 3.1% a year", p: "Net migration +0.2% a year", h: "Prices run 2.4% inflation", pov: "Poverty 12.1%: the bottom fifths", b: "Revenue $4,120 vs. spending $4,100 per person; reserve $-0." };
    for (const s of Object.values(g.S)) s.why = { ...old }; if (!loadText(JSON.stringify(x))) throw Error("load old");
    return { zero, same, old: whys(), n: Object.keys(G.S).length, u: h0().why.u, b: h0().why.b };
  });
  assert.deepEqual(r.zero, ["$0 in savings", "$0 in savings", "$0 in savings"]); assert.equal(r.same, true, "today's saves load with their words untouched"); assert.equal(r.n, 50);
  assert.doesNotMatch(r.old, /structural|Revenue \$|\$-0|Net migration/); assert.match(r.u, /^Employers want/); assert.match(r.b, /^The state takes in \$/);
  await p.context().close();
});
