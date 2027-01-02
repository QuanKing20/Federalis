// Slow whole-game sweeps through the real launcher, split from launcher-first-screens-1228.test.js, which had grown to the 10-minute limit of one file.
const { advQ } = require("./_adv");
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let GAME = null;
// Advancing with decisions open first shows a warning (PR 1049); these tests mean to advance, so they press "Advance anyway" when it shows.
async function withGame(w, h, fn) {
  if (!GAME) { GAME = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30920, desktop: true }); await GAME.listen(); }
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto(GAME.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(800);
    await fn(p, GAME);
  } finally { await browser.close(); }
}
nodeTest.after(() => { if (GAME) { GAME.server.close(); if (GAME.server.closeAllConnections) GAME.server.closeAllConnections(); } });
const newCareer = p => p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "TX", pt: "D", sd: 2, ix: -40, se: "safe", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; });
// Drawing a screen must never change the game: compare the saved game text before and after, for four careers on all 15 screens.
const CAREERS = [["legislator", ""], ["governor", "G.off=1;syncSeat();setExec('gov',G.me);"], ["president", "const w={nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1};setExec('pres',w,'defeated');G.off=2;tick(1);G.inbox=G.inbox.filter(i=>i.sub==='cab');"], ["out of office", "G.off=-1;G.run='none';"]];
for (const [label, setup] of CAREERS) test("launcher: drawing all 15 screens leaves the game unchanged for a " + label, async () => {
  await withGame(1440, 900, async p => {
    await newCareer(p);
    await p.evaluate(s => { if (s) (0, eval)("(()=>{" + s + "})()"); tab = "Office"; render(); }, setup); await p.waitForTimeout(600);
    const changed = [];
    for (const t of ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"]) {
      await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(450);
      const r = await p.evaluate(t => { const a = JSON.stringify(G); const seed = typeof rnd === "function" ? 0 : 0; render(); const b = JSON.stringify(G); if (a === b) return null; let i = 0; while (a[i] === b[i]) i++; return t + " @" + a.slice(Math.max(0, i - 40), i + 40) + " => " + b.slice(Math.max(0, i - 40), i + 40); }, t);
      if (r) changed.push(r);
    }
    assert.deepEqual(changed, [], "rendering changed G");
  });
});
// What is behind the buttons: every tab and fold reachable from the 15 screens, for each kind of office, must stay readable.
const SQ = () => [...document.querySelectorAll("main.view p, main.view li, main.view h3, main.view h4, main.view td, main.view span, main.view div, main.view small")].filter(e => {
  if (!e.offsetParent) return false; for (let x = e; x && x !== document.body; x = x.parentElement) { const q = x.getBoundingClientRect(); if (q.width <= 1 && q.height <= 1 && getComputedStyle(x).position === "absolute") return false; } /* text kept only for screen readers */ let own = ""; for (const n of e.childNodes) if (n.nodeType === 3) own += n.textContent; own = own.trim(); if (own.length < 24) return false;
  const b = e.getBoundingClientRect(); if (b.width === 0 || b.height > 1100) return true; const cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35, lines = Math.max(1, Math.round(b.height / lh)); return b.width < 200 && own.length / lines < 9;
}).map(e => { const b = e.getBoundingClientRect(); return e.tagName + "." + (e.className + "").slice(0, 30) + " w" + Math.round(b.width) + " h" + Math.round(b.height) + " “" + e.textContent.trim().slice(0, 28) + "”"; });
const KINDS = [["seat", p => 0], ["governor", p => p.evaluate(() => { G.off = 1; })], ["president", p => p.evaluate(() => { G.off = 2; })], ["out of office", p => p.evaluate(() => { G.off = -1; })]];
for (const [kind, setup] of KINDS) test("launcher behind the buttons: every tab and fold stays readable (" + kind + ")", async () => {
  await withGame(1440, 900, async p => {
    await newCareer(p); await setup(p); const bad = [];
    for (const t of ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "State", "Laws", "Executive", "Courts", "Justice", "Nation", "Economy", "Energy", "News", "History"]) {
      const ok = await p.evaluate(t => { if (!TABS.some(x => x[0] === t)) return false; tab = t; PRO = null; render(); return true; }, t); if (!ok) continue; await p.waitForTimeout(450);
      await p.evaluate(() => document.querySelectorAll("main.view details").forEach(d => { d.open = true; })); await p.waitForTimeout(150);
      for (const m of await p.evaluate(SQ)) bad.push(kind + "/" + t + ": " + m);
      const n = await p.evaluate(() => document.querySelectorAll("main.view .tabs button, main.view [role=tab]").length);
      for (let i = 0; i < Math.min(n, 8); i++) {
        const clicked = await p.evaluate(i => { const b = [...document.querySelectorAll("main.view .tabs button, main.view [role=tab]")][i]; if (!b || b.disabled) return false; b.click(); return true; }, i); if (!clicked) continue; await p.waitForTimeout(350);
        await p.evaluate(() => document.querySelectorAll("main.view details").forEach(d => { d.open = true; }));
        for (const m of await p.evaluate(SQ)) bad.push(kind + "/" + t + "/tab" + i + ": " + m);
      }
      if (t === "Elections") { const opened = await p.evaluate(() => { if (typeof cdOpen !== "function") return false; cdOpen(); return true; }); if (opened) { await p.waitForTimeout(500); for (const m of await p.evaluate(SQ)) bad.push(kind + "/Elections/explore: " + m); } }
    }
    assert.deepEqual([...new Set(bad)], [], "squeezed or oversized text behind buttons");
  });
});
