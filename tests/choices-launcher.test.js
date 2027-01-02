"use strict";
// Picking an answer must be seen to do something: through the real launcher, at a normal and a small window.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let port = 31870;
async function play(w, h, fn) {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: port++, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] }), errors = [];
  try {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage(); p.on("pageerror", e => errors.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "R", sd: 3, ix: 40, se: "safe", nm: "Dana Reyes", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { tick(); if (G.en) G.en.seen = 1; QREP = null; G.mm = []; } /* a notice with one button has no answers to compare */ G.inbox = G.inbox.filter(i => i.k === "sx" || (i.opts || []).length > 1); tab = "Office"; msg = ""; render(); });
    await fn(p); assert.deepEqual(errors, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
}
// Stories keeps the answers behind "Or answer here", because the Office desk shows them too.
const openAnswers = p => p.evaluate(() => { const d = document.querySelector(".sty-here"); if (d && !d.open) d.querySelector("summary").click(); });
const filled = p => p.waitForFunction(() => { const e = [...document.querySelectorAll("[data-chx]")].filter(e => e.offsetParent); return e.length > 1 && e.every(x => x.dataset.done); }, null, { timeout: 30000 });
// The automatic save draws the page again, and Stories is built anew just before the next frame. Nobody sees the moment in between (25 redraws gave 26 identical recorded frames, 2026-12-30), but a script can read it:
// read once per drawn frame until two readings in a row agree and no answer is still being read (rarely all are read again just after a career opens).
const settled = async (p, read) => { let was = null; for (let i = 0; i < 200; i++) { await p.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)))); const busy = await p.evaluate(() => [...document.querySelectorAll("[data-chx]")].some(e => e.offsetParent && !e.dataset.done)), now = await read(); if (busy) { was = null; continue; } if (was !== null && JSON.stringify(now) === was) return now; was = JSON.stringify(now); } throw new Error("the page never came to rest: " + was); };
const receipt = p => p.evaluate(() => { const L = [...document.querySelectorAll(".chr")].filter(e => e.offsetParent), c = L[0]; if (!c) return null; const h = c.querySelector("h3").getBoundingClientRect(), t = document.querySelector(".top").getBoundingClientRect().bottom, b = document.querySelector("#bar").getBoundingClientRect().top;
  return { seen: h.top >= t && h.bottom <= b, focus: document.activeElement === c.querySelector("h3"), text: c.innerText, n: L.length, wide: c.scrollWidth > c.clientWidth + 1 }; });
for (const [w, h] of [[1440, 900], [960, 600]]) {
  test(`Office at ${w}: every answer names who it touches, and the pick leaves a receipt in view`, () => play(w, h, async p => {
    const before = await p.evaluate(() => JSON.stringify([G, R])); await filled(p);
    assert.equal(await p.evaluate(() => JSON.stringify([G, R])), before, "looking changed the game");
    const cards = await p.$$eval(".dk-read .chx", L => L.map(c => ({ t: c.innerText, over: c.scrollWidth > c.clientWidth + 1 })));
    assert.ok(cards.length >= 2 && cards.every(c => !c.over), JSON.stringify(cards)); assert.ok(cards.some(c => /warmer toward you|cooler toward you|You give your word/.test(c.t)));
    await p.locator(".dk-read .chx button").first().click(); await p.waitForTimeout(400);
    const r = await receipt(p); assert.ok(r && r.seen && r.focus && r.n === 1 && !r.wide, JSON.stringify(r)); assert.match(r.text, /What changed|When the roll is called|right away/);
    const kept = await p.evaluate(() => { render(); return document.activeElement === [...document.querySelectorAll(".chr h3")].find(e => e.offsetParent); }); assert.ok(kept, "a page drawn again by the automatic save keeps the reader on the receipt");
    const stuck = await p.evaluate(async () => { const m = document.querySelector(".dk-main"), s = appMain(); if (getComputedStyle(m).position !== "sticky") return null; s.scrollTop = 260; await new Promise(r => setTimeout(r, 200)); const r = [m.getBoundingClientRect().top, document.querySelector(".top").getBoundingClientRect().bottom]; s.scrollTop = 0; return r; });
    if (w === 1440) assert.ok(stuck && stuck[0] >= stuck[1], "the card rests below the top bar while the list scrolls: " + stuck);
    await p.locator(".chr-go:visible").click(); await p.waitForTimeout(300); assert.equal(await receipt(p), null); assert.ok(await p.locator(".dk-read").count());
  }));
  test(`Stories at ${w}: the same forecast and receipt`, () => play(w, h, async p => {
    await p.evaluate(() => sxOpenFile(sxOpen().find(s => sxStatus(s).k === "decide").id)); await openAnswers(p); await filled(p);
    const ink = await settled(p, () => p.$$eval(".dec .chx-up>.chx-a,.dec .chx-dn>.chx-a", L => L.filter(e => e.offsetParent).map(e => e.parentElement.classList.contains("chx-up") + getComputedStyle(e).color)));
    assert.ok(ink.length && ink.every(c => ["truergb(132, 219, 164)", "falsergb(255, 157, 146)", "truergb(31, 107, 63)", "falsergb(160, 44, 34)"].includes(c)), "good and bad marks keep their colors: " + ink);
    await p.locator(".chx button:visible").first().click(); await p.waitForTimeout(500);
    const r = await receipt(p); assert.ok(r && r.seen && r.focus && r.n === 1 && !r.wide, JSON.stringify(r));
    await p.locator(".chr-go:visible").click(); await p.waitForTimeout(300); assert.equal(await receipt(p), null);
  }));
}
test("answers do not move under the pointer while their lines are filled in", () => play(1440, 900, async p => {
  let rows = 0;
  for (const id of await p.evaluate(() => sxOpen().filter(s => sxStatus(s).a).map(s => s.id))) {
    await p.evaluate(id => sxOpenFile(id), id); await openAnswers(p); await p.waitForTimeout(1200); await p.locator(".ch67-card .dec .chx>button:visible").first().hover(); // the finished card, not the first draft it replaces; the automatic save has drawn the page once more; the pointer is on the card, as it is for someone about to choose
    const r = await p.evaluate(async id => { CXC.clear(); render(); const tops = () => [...document.querySelectorAll(".dec .chx>button")].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().top + appMain().scrollTop);
      await new Promise(r => setTimeout(r, 60)); const a = tops(), t = Date.now(); while (Date.now() - t < 15000 && [...document.querySelectorAll("[data-chx]")].some(e => e.offsetParent && !e.dataset.done)) await new Promise(r => setTimeout(r, 30));
      return tops().map((y, i) => Math.round(Math.abs(y - a[i]))); }, id);
    rows += r.length; assert.ok(r.every(d => d <= 12), `moved by ${r}`);
  }
  assert.ok(rows >= 4, `${rows} answers`);
}));
test("an answer that is drawn with its lines keeps its height when it has to be read again", () => play(1440, 900, async p => {
  const r = await p.evaluate(async () => { const id = sxOpen().find(s => sxStatus(s).k === "decide").id; for (const o of sxStatus(sxOpen().find(s => s.id === id)).a.opts) if (!o.lock) chxNow("s:" + id + ":" + o.id);
    CXH.clear(); sxOpenFile(id); await new Promise(r => setTimeout(r, 60)); await new Promise(r => setTimeout(r, 100)); const L = [...document.querySelectorAll(".dec .chx>.chx-f")].filter(e => e.offsetParent && e.dataset.done); return { n: L.length, known: L.filter(e => CXH.get(e.dataset.chx) === e.offsetHeight).length }; });
  assert.ok(r.n > 1, "answers drawn with their lines"); assert.equal(r.known, r.n);
}));
test("in a career too long to be read at once, a card settles once and never moves the answer under the pointer", () => play(1440, 900, async p => {
  const id = await p.evaluate(() => { const real = chxStep; chxStep = function () { const t = performance.now(); while (performance.now() - t < 45); return real.apply(this, arguments); }; return sxOpen().find(s => sxStatus(s).k === "decide" && sxStatus(s).a.opts.filter(o => !o.lock).length > 3).id; });
  const state = () => p.evaluate(() => { const L = [...document.querySelectorAll(".dec .chx")].filter(e => e.offsetParent); return { top: L.map(e => Math.round(e.getBoundingClientRect().top)), wait: L.filter(e => !e.querySelector("[data-done]")).length, held: document.querySelectorAll("[data-held]").length, n: L.length }; });
  await p.evaluate(id => { CXC.clear(); CXH.clear(); const t = performance.now(); sxOpenFile(id); window.__took = performance.now() - t; }, id); await openAnswers(p); assert.ok(await p.evaluate(() => __took) < 900, "the page opens without a long wait");
  await p.waitForTimeout(1300); /* the automatic save draws the page once more, about 0.8 s after a file opens */ const a = await state(); assert.ok(a.wait > 0, "the card is still being read"); const i = a.top.findIndex(y => y > a.top[0] + 2); assert.ok(i > 0);
  const card = p.locator(".ch67-card .dec .chx:visible").nth(i); await card.scrollIntoViewIfNeeded(); await card.hover(); const b = await state(); await filled(p); await p.waitForTimeout(100); const c = await state();
  assert.ok(Math.abs(b.top[i] - c.top[i]) <= 2, `moved under the pointer: ${b.top[i]} to ${c.top[i]}`); 
  // from one answer to the next: the gap between them is not a way out, and the answer aimed at stays where it was
  const box = await card.boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y - 4, { steps: 4 }); await p.waitForTimeout(700); assert.ok(Math.abs((await state()).top[i] - c.top[i]) <= 2, "moved while the pointer crossed the gap");
  await p.mouse.move(5, 5); await p.waitForTimeout(1000); assert.equal((await state()).held, 0, "room kept after the pointer left");
}));
for (const [w, h] of [[1440, 900], [960, 600]]) test(`lines that need more room than was held wait until the pointer leaves, and no answer moves meanwhile, at ${w}x${h}`, () => play(w, h, async p => {
  const id = await p.evaluate(() => { chxFirst = () => {}; const real = chxBodyH; chxBodyH = (o, l) => real(o, l) + "<p>One more line about this answer, long enough to need the room.</p>".repeat(6); return sxOpen().find(s => sxStatus(s).k === "decide" && sxStatus(s).a.opts.filter(o => !o.lock).length > 3).id; });
  await p.evaluate(id => sxOpenFile(id), id); await openAnswers(p); await p.waitForTimeout(300); // the page is up; the lines are read again from here, with the pointer on an answer
  await p.evaluate(() => { clearTimeout(CXT); CXT = 1; CXC.clear(); CXH.clear(); render(); }); await p.locator(".ch67-card .dec .chx:visible").first().hover(); await p.waitForTimeout(100);
  const at = () => p.evaluate(() => [...document.querySelectorAll(".dec .chx>button")].filter(e => e.offsetParent).map(e => Math.round(e.getBoundingClientRect().top + appMain().scrollTop))), a = await at();
  await p.evaluate(() => { CXT = 0; chxSoon(); }); await filled(p); await p.waitForTimeout(700); const b = await at();
  assert.ok(b.length > 3 && b.every((y, i) => Math.abs(y - a[i]) <= 12), `from ${a} to ${b}`); assert.ok(await p.locator(".chx-rest:visible").count() > 0, "the card says there is more");
  await p.evaluate(() => render()); await p.waitForTimeout(100); const c = await at(); assert.ok(c.every((y, i) => Math.abs(y - a[i]) <= 12), `drawn again: from ${a} to ${c}`);
  await p.mouse.move(5, 5); await p.waitForTimeout(1200); assert.equal(await p.evaluate(() => document.querySelectorAll("[data-wait],.chx-rest,.chx-one,[data-held]").length), 0, "everything is shown once the pointer has left");
}));
test("a press where another answer stood a moment ago does nothing; a press a moment later counts", () => play(1440, 900, async p => {
  await p.evaluate(() => sxOpenFile(sxOpen().find(s => sxStatus(s).k === "decide" && sxStatus(s).a.opts.filter(o => !o.lock).length > 3).id)); await filled(p); await p.waitForTimeout(1000);
  const r = await p.evaluate(async () => {
    const L = chxBoxes(), a = L[0], b = L.find(z => z[1].top > a[1].bottom), btn = a[0].querySelector("button"), q = btn.getBoundingClientRect(), x = q.left + 20, y = q.top + 8; let hits = 0; btn.onclick = () => { hits++; };
    const tap = n => btn.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: n, clientX: x, clientY: y }));
    tap(1); const calm = hits; hits = 0; chxMoved([[a[0], b[1]], [b[0], a[1]]]); // as if the two had just changed places
    tap(1); const early = hits; tap(0); const keys = hits - early; await new Promise(r => setTimeout(r, 500)); tap(1); return { calm, early, keys, late: hits - early - keys }; });
  assert.deepEqual(r, { calm: 1, early: 0, keys: 1, late: 1 });
}));
for (const [w, h] of [[1706, 919], [1280, 720]]) test(`every row of answers is as tall as its longest one, on arrival and after an action, at ${w}x${h}`, () => play(w, h, async p => {
  // room left under the longest answer of each row, in pixels
  const spare = () => settled(p, () => p.evaluate(() => { const rows = new Map(), bar = c => { const z = getComputedStyle(c, "::after"), v = k => parseFloat(z[k]) || 0; return z.content !== "none" && z.position === "static" ? v("height") + (z.boxSizing === "border-box" ? 0 : v("paddingTop") + v("paddingBottom") + v("borderTopWidth") + v("borderBottomWidth")) + v("marginBottom") : 0; }; /* the Choose bar at the foot of a story answer is not empty room */ for (const c of document.querySelectorAll("[data-screen] .chx")) { if (!c.offsetParent) continue; const r = c.getBoundingClientRect(), last = [...c.querySelectorAll(".chx-f>*"), c.querySelector("button")].filter(e => e && e.offsetParent).map(e => e.getBoundingClientRect().bottom), k = Math.round(r.top); rows.set(k, Math.min(rows.has(k) ? rows.get(k) : 1e9, Math.round(r.bottom - Math.max(...last) - bar(c)))); } return [...rows.values()]; }));
  let n = 0, late = 0; const ids = await p.evaluate(() => sxOpen().filter(s => sxStatus(s).k === "decide").map(s => s.id)); assert.ok(ids.length);
  for (const id of ids) { late += await p.evaluate(id => { CXC.clear(); CXH.clear(); tab = "Office"; render(); CXC.clear(); CXH.clear(); sxOpenFile(id); return performance.now() && [...document.querySelectorAll(".dec .chx>.chx-f")].filter(e => e.offsetParent && e.getBoundingClientRect().top < innerHeight && !e.dataset.done).length; }, id); await filled(p); const L = await spare(); n += L.length; assert.ok(L.every(x => x <= 24), `room left on arrival: ${L}`); }
  await p.evaluate(() => { G.cap--; render(); }); await filled(p); const L = await spare(); assert.ok(L.length && L.every(x => x <= 24), `room left after an action: ${L}`); assert.ok(n >= 2, `${n} rows`);
  if (late) console.log(`# ${late} answers were read after the page was drawn (a slow machine)`);
}));
test("a choice comes back: the quarter report names what was chosen and what came of it", () => play(1440, 900, async p => {
  let text = "";
  for (let q = 0; q < 6 && !text; q++) {
    for (const id of await p.evaluate(() => sxOpen().filter(s => s.sc === G.home && sxStatus(s).k === "decide").map(s => s.id))) { await p.evaluate(id => sxOpenFile(id), id); await openAnswers(p); await p.waitForTimeout(200); const b = p.locator(`button[onclick*="sxDo(${id},"]:not([disabled])`).first(); if (await b.count()) { await b.click({ timeout: 2500 }).catch(() => b.click()); /* the page may redraw between finding the button and pressing it: look it up again */ await p.waitForTimeout(200); } }
    await p.getByRole("button", { name: /^Advance a quarter/ }).first().click(); await p.waitForTimeout(400);
    const any = p.getByRole("button", { name: "Advance anyway" }); if (await any.count()) await any.first().click(); await p.waitForTimeout(900);
    // A milestone comes before the report. Read through it instead of discarding both.
    const next = p.locator('button[onclick="mmNext()"]:visible');
    for (let i = 0; i < 10 && await next.count(); i++) await next.first().click();
    text = await p.evaluate(() => { const e = document.querySelector(".qr-came"); return e && e.offsetParent && e.scrollWidth <= e.clientWidth + 1 ? e.innerText : ""; });
    await p.evaluate(() => { QREP = null; if (G.en) G.en.seen = 1; G.mm = []; render(); });
  }
  assert.match(text, /Q\d 20\d\d, you chose: |You voted /);
}));
for (const [w, h] of [[1706, 919], [1280, 720]]) test(`on a lawsuit, what an answer costs and how well it fits stand on their own line under its name, at ${w}x${h}`, () => play(w, h, async p => {
  await p.evaluate(() => { G.off = 1; syncSeat(); setExec("gov", G.me); G.me.held = 1; for (const i of G.inbox) i.st = "done"; G.sx.st = []; G.ct.pend = []; const O = ORD.permit, o = mkOrder("S", { nm: O.nm(null), doc: O.doc, key: O.key(null), P: s => O.P(s, null), dir: O.dir(), g: O.g(null), proc: 0 }); G.cap = 3; ctOpen({ src: "order", ord: o.id, lv: "S", t: o.nm, P: ordP(o), doc: O.doc, au: .4, par: "D" }, o); tab = "Office"; render(); });
  await p.waitForTimeout(600); await p.locator("#main-content button:visible", { hasText: "Lawsuit" }).first().click({ timeout: 4000 }); await p.waitForTimeout(600);
  const L = await p.evaluate(() => [...document.querySelectorAll('#main-content .chx>button[onclick^="inboxAct"]')].filter(e => e.offsetParent && e.querySelector("small")).map(e => { const s = e.querySelector("small").getBoundingClientRect(), r = document.createRange(); r.selectNode(e.firstChild); return { t: e.innerText, under: s.top >= r.getBoundingClientRect().bottom - 1, left: Math.abs(s.left - r.getBoundingClientRect().left) < 2 }; }));
  assert.equal(L.length, 5, JSON.stringify(L)); assert.ok(L.some(x => /1 slot/.test(x.t))); for (const x of L) assert.ok(x.under && x.left, JSON.stringify(x));
}));
