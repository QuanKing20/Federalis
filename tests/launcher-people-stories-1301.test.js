"use strict";
// Screen checklist, People and Stories. The People list has to start high on the page, its band has to follow the chamber that is open,
// nobody may fall outside Your Circle's map, and a waiting story has to show its first answers in a 1280x720 window under a headline that fits the career.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const wait = ms => new Promise(r => setTimeout(r, ms));
async function open(b, game, start, q, w = 1280, h = 720) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.errs = []; p.on("pageerror", e => p.errs.push(e.message));
  await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
  await p.evaluate(([start, q]) => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start }); G.intro = 0; for (let i = 0; i < q; i++) { if (G.en) enClose(); tick(1); } G.mm = []; msg = ""; }, [start, q]);
  return p;
}
const go = (p, t) => p.evaluate(t => { tab = t; render(); scrollTo(0, 0); const m = document.querySelector("main.view"); if (m) m.scrollTop = 0; }, t);

test("People: the list starts high, the band follows the open chamber, and every tie is inside the circle map", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30901, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await open(b, game, "office", 6); await go(p, "People"); await wait(500);
    const r = await p.evaluate(() => { const band = () => document.querySelector(".people-band").textContent, a = band(), top = (q => ({ act: q(".bst-people .bst-c button").getBoundingClientRect().bottom, cards: Math.min(...[...document.querySelectorAll(".people-coalition .pc-who")].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().top)), list: q("main .r80-roster, main .r80-list").getBoundingClientRect().top }))(q => document.querySelector(q));
      const t = [...document.querySelectorAll(".people-tabs button")].find(b => /Senate/.test(b.textContent) && b.getAttribute("aria-selected") !== "true"); t.click(); return { a, top, name: t.textContent, bar: innerHeight }; });
    await wait(400); const after = await p.evaluate(() => document.querySelector(".people-band").textContent);
    assert.ok(r.top.act < r.bar - 60 && r.top.cards < r.bar - 110 && r.top.list < r.bar, "one person with their answers, then the others to start with, show on opening: " + JSON.stringify(r.top)); assert.notEqual(after, r.a, "the band changes with the chamber (" + r.name + ")"); assert.match(after, /Senate/);
    // ties of every strength, drawn on the map
    const out = await p.evaluate(() => { const L = G.leg.filter(m => !m.P).slice(0, 8); L.forEach((m, i) => { m.rel = i % 2 ? -100 + i : 100 - i; }); const d = document.createElement("div"); d.innerHTML = cpCircleH(); document.body.append(d);
      const s = d.querySelector("svg"); if (!s) return null; const vb = s.getAttribute("viewBox").split(/\s+/).map(Number), bad = []; for (const e of s.querySelectorAll("image,circle,text")) { const y = +(e.getAttribute("y") ?? e.getAttribute("cy")); if (Number.isFinite(y) && !e.closest("defs,[transform]") && (y < vb[1] || y > vb[1] + vb[3])) bad.push(e.outerHTML.slice(0, 80)); } const n = d.querySelectorAll(".cp-tie").length; d.remove(); return { bad, n }; });
    assert.ok(out && out.n >= 4, "ties are listed as people: " + JSON.stringify(out)); assert.deepEqual(out.bad, []); assert.deepEqual(p.errs, []);
  } finally { await b.close(); game.server.close(); }
});

test("Stories: the first answers show at 1280x720, boxes are no taller than their words, and every file has a headline", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30902, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    for (const kind of ["organizer", "office"]) {
      const p = await open(b, game, kind, 2); await go(p, "Stories"); const fold = p.locator(".sty-here>summary"); if (await fold.count()) await fold.first().click(); // the desk is where answers live; they open here too
      await p.waitForFunction(() => { const c = document.querySelector(".ch67-card.decide"); return c && !c.querySelector("[data-chx]:not([data-done])"); }, null, { timeout: 20000 }); await wait(200);
      const r = await p.evaluate(() => { const c = document.querySelector(".ch67-card.decide"), bar = [...document.querySelectorAll("button")].find(b => /Advance a quarter/.test(b.innerText)).getBoundingClientRect().top;
        return { bar, btn: c.querySelector(".opts button").getBoundingClientRect().bottom, cards: document.querySelectorAll(".ch67-card").length, go: (g => g && g.getBoundingClientRect().bottom)(document.querySelector(".sty-go")), heads: [...document.querySelectorAll(".ch67-card>h3, .sty-row b")].map(h => h.textContent.trim()), feed: [...document.querySelectorAll(".ch67-feed li>b")].map(h => h.textContent.trim()),
          slack: [...c.querySelectorAll(".opts .chx")].map(x => [Math.round(x.getBoundingClientRect().top), (x => { const k = x.querySelector(".chx-f"), l = k.lastElementChild; return l ? Math.round(x.getBoundingClientRect().bottom - l.getBoundingClientRect().bottom - (z => z.position === "static" && z.content !== "none" ? parseFloat(z.height) + (z.boxSizing === "border-box" ? 0 : 2 * parseFloat(z.paddingTop) + 2) + parseFloat(z.marginBottom) : 0)(getComputedStyle(x, "::after"))) : 0; })(x)]).reduce((M, [y, v]) => M.set(y, Math.min(v, M.has(y) ? M.get(y) : 1e9)), new Map()).values().toArray(), title: c.querySelector("h3").textContent, all: document.querySelector("main").innerText }; });
      const twice = await p.evaluate(() => { const L = [...document.querySelectorAll(".ch67-card p")].filter(e => e.offsetParent).map(e => e.textContent.replace(/\s+/g, " ").trim()).filter(t => t.length > 60); return L.filter((t, i) => L.some((u, j) => i !== j && u.includes(t))); });
      assert.deepEqual(twice, [], kind + ": a paragraph said twice on one card");
      assert.equal(r.cards, 1, "one story at a time"); const first = r.go || r.btn; assert.ok(first < r.bar - 40, `${kind}: the way to answer ends at ${first}, the bar starts at ${r.bar}`); assert.ok(r.heads.length && r.heads.every(Boolean), "every card has a headline"); assert.ok(r.feed.every(Boolean), "every chronology entry names its file");
      assert.ok(Math.max(...r.slack) <= 24, kind + ": empty room under the longest answer of a row " + r.slack);
      if (kind === "organizer") { assert.match(r.all, /Make your name in the district/); assert.doesNotMatch(r.all, /comeback|Out of office/); }
      assert.deepEqual(p.errs, []); await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});

test("People: a role stays inside its pill for both chambers of Congress, whose committees carry long real names", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30907, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    for (const [w, h] of [[1138, 613], [1280, 720], [778, 745], [1440, 900]]) {
      const p = await open(b, game, "office", 0, w, h);
      for (const ch of ["USS", "USH"]) {
        await p.evaluate(ch => { const me = G.leg.find(m => m.P); if (me) G.leg.splice(G.leg.indexOf(me), 1); const m = G.leg.P || G.me; for (const c of ["USS", "USH"]) { const i = members(c).findIndex(x => x.P); if (i >= 0) members(c).splice(i, 1); } if (me) members(ch)[1] = me; G.off = ch === "USS" ? 3 : 4; tab = "People"; render(); }, ch); await wait(400);
        await p.evaluate(ch => { const t = [...document.querySelectorAll(".people-tabs button")].find(b => b.textContent.includes(CHN[ch])); if (t) t.click(); }, ch); await wait(300);
        const r = await p.evaluate(() => { const B = [...document.querySelectorAll(".r80-list .r80-badge")].filter(e => e.getClientRects().length); return { band: document.querySelector(".people-band").textContent.slice(0, 20), t: B.map(e => e.textContent), out: B.filter(e => e.scrollWidth > e.clientWidth + 1 || e.closest(".r80-role").scrollWidth > e.closest(".r80-role").clientWidth + 1).map(e => e.textContent + " " + (e.scrollWidth - e.clientWidth)), tips: B.map(e => e.title) }; });
        assert.ok(r.t.filter(x => /^Chair, /.test(x)).length >= 4, `${ch} at ${w}: chairs are listed ` + JSON.stringify(r)); assert.deepEqual(r.out, [], `${ch} at ${w}x${h}`);
        assert.doesNotMatch(await p.evaluate(() => document.querySelector(".people-band").innerText), /Chair, Ways(?!.and)/, "a name is never cut to nonsense");
        assert.ok(r.tips.some(x => /, and |  ?and /.test(x)), "the full name is in the tip: " + r.tips);
      }
      if (process.env.SHOT) await p.evaluate(() => document.querySelector(".r80-list").scrollIntoView()), await p.screenshot({ path: `${process.env.SHOT}-${w}.png` }); assert.deepEqual(p.errs, []); await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});
