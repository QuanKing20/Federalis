"use strict";
// Lists every directory nameplate shown larger than a list row, on all fifteen screens of the shipped launcher, in a new career and years later.
//   node tools/casting/plates.js <outdir> [state=OH] [quarters=40] [port=47725]
// For each: screen, size, where it sits, who it is, and whether its initials are whole and centered in the shape the page cuts it to.
const { chromium } = require("playwright"), cp = require("child_process"), path = require("path"), fs = require("fs");
const out = process.argv[2] || "/tmp/plates", st = process.argv[3] || "OH", Q = +(process.argv[4] || 40), PORT = process.argv[5] || "47725", ROW = 44, root = path.join(__dirname, "../..");
const TABS15 = ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"];
const scan = ROW => { const L = [];
  for (const e of document.querySelectorAll(".pf-plate")) { const r = e.getBoundingClientRect(); if (r.width < 4) continue; const b = e.querySelector("b"); let box = r, n = e.parentElement, round = getComputedStyle(e).borderRadius;
    for (let i = 0; n && i < 4; i++, n = n.parentElement) { const c = getComputedStyle(n); if (c.overflow !== "visible" || c.clipPath !== "none") { const q = n.getBoundingClientRect(); if (q.width * q.height < box.width * box.height && q.height > 4) { box = q; round = c.borderRadius; } } }
    const rg = document.createRange(); rg.selectNodeContents(b); const t = rg.getBoundingClientRect(), dx = (t.left + t.right) / 2 - (box.left + box.right) / 2, dy = (t.top + t.bottom) / 2 - (box.top + box.bottom) / 2, sz = Math.min(r.width, box.width);
    const cut = t.left < box.left - .5 || t.right > box.right + .5 || t.top < box.top - 1 || t.bottom > box.bottom + 1;
    L.push({ w: Math.round(sz), h: Math.round(Math.min(r.height, box.height)), big: sz > ROW, cut, dx: +dx.toFixed(1), dy: +dy.toFixed(1), off: Math.abs(dx) > 1.6 || /50%|999|[3-9]\dpx/.test(round) && Math.abs(dy) > 3, in: e.parentElement.className || e.parentElement.tagName, near: e.closest("section,article,aside,header,li,tr,button")?.className?.toString().slice(0, 60) || "", who: e.getAttribute("aria-label") }); }
  return L; };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = cp.spawn("node", ["desktop-preview/tools/runtime-profile/desktop.cjs", "--no-open", "--foreground"], { cwd: root, stdio: "ignore" }); await new Promise(r => setTimeout(r, 3500));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), errs = []; p.on("pageerror", e => errs.push(e.message));
  try {
    await p.goto("http://127.0.0.1:47725/"); await p.waitForTimeout(2000);
    await p.evaluate(st => { startFresh(); newGame({ st, pt: "D", sd: 2, nm: "Dana Whitfield", start: "office", age: 40, se: "safe" }); G.intro = 0; MN.on = 0; }, st);
    if (process.env.PLAIN) await p.evaluate(() => { const f = pfPick; pfPick = m => m && !m.P ? null : f(m); pfPick.memo = f.memo; }); // every plate the page could ever draw, to check how each frame holds one
    let q = 0; for (const stop of [0, 2, Q]) {
      while (q < stop) { if (process.env.HOLD) await p.evaluate(h => { const me = G.me; if (h === "seat" && !G.leg.includes(me)) { G.leg[G.leg.findIndex(m => !m.P)] = me; IX = null; G.off = 0; } if (h === "house") { if (!G.USH.includes(me)) G.USH[0] = me; IX = null; G.off = 4; } }, process.env.HOLD); const n = Math.min(4, stop - q); await p.evaluate(n => { for (let i = 0; i < n; i++) { try { G.mm = []; if (G.en) enClose(); if (pch() && G.n.q % 2) { const b = G.bills.find(x => x.ch === pch() && !x.req), m = b && members(pch()).filter(x => !x.P)[G.n.q * 7 % 60]; if (m) { talk(m.id, b.id); G.cv = null } } tick(1) } catch (e) { console.error(e) } } G.mm = []; if (G.en) enClose(); }, n); q += n; }
      for (const t of TABS15) { await p.evaluate(t => { PRO = null; G.cv = null; G.mm = []; tab = t; render(); }, t); await p.waitForTimeout(350);
        const L = await p.evaluate(scan, ROW), big = L.filter(x => x.big), bad = L.filter(x => x.cut || x.off), g = {};
        for (const x of big) { const k = `${x.in} | ${x.near} | ${x.w}x${x.h}`; (g[k] = g[k] || []).push(x.who); }
        console.log(`q${stop} ${t}: plates ${L.length}, larger than a row ${big.length}, cut or off center ${bad.length}`);
        for (const k in g) console.log("   ", k, "x" + g[k].length, "e.g.", g[k][0]);
        const bg = {}; for (const x of bad) { const k = `${x.in} ${x.w}x${x.h}`; bg[k] = bg[k] || [0, x.dx, x.dy, x.cut]; bg[k][0]++; } for (const k in bg) console.log("    BAD", k, JSON.stringify(bg[k]));
        if (process.env.SHOTS && process.env.SHOTS.split(",").includes(t)) await p.screenshot({ path: path.join(out, `q${stop}-${t}.png`) }); }
      console.log(`q${stop} casting:`, await p.evaluate(() => { const s = pid75Stats(); return JSON.stringify({ avail: s.avail, known: s.known, gaps: s.knownGaps, shared: s.knownShared, office: G.off }); }));
    }
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); process.exitCode = 1; }
  console.log("page errors", errs.length, errs.slice(0, 3)); await b.close(); srv.kill();
})();
