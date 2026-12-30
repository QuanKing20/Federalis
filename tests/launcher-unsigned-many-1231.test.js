"use strict";
// Bills a governor leaves unsigned in one quarter share one page. However many there are, the button that closes it stays in view in a small window.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
nodeTest("six bills left unsigned in one quarter: one page, all six named, Continue in view at 778x745", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30987, desktop: true }); await game.listen(); const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 778, height: 745 } }), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
    const names = await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 80, nm: "Dana Whitfield", age: 49, bg: "owner", start: "office" }); G.intro = 0; setExec("gov", G.me, "defeated"); G.me.tm = 1; G.off = 1; syncSeat(); exStale(); officeStaffing();
      const src = G.bills.filter(x => x.lvl === "S" && x.p && x.p.length), T = ["Water Systems Renewal Act", "Teacher Pay and Training Act", "County Roads Repair Act", "Rural Clinics Support Act", "Small Business Relief Act", "Open Records Improvement Act"]; G.mm = [];
      T.forEach((t, i) => { const s = src[i % src.length], x = mkB(t, JSON.parse(JSON.stringify(s.p)), members("SH").find(m => !m.P), h0(), G.bid++); fileBill(x, "SH", false); x.fin = x.p; x.pass = { SH: 1, SS: 1 }; x.st = "exec"; unsgStep(x, false); }); msg = ""; QREP = null; tab = "Office"; render(); return T; });
    await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const B = [...document.querySelectorAll("button")].find(x => /^(Continue|Close)/.test(x.textContent.trim()) && x.offsetWidth), q = B && B.getBoundingClientRect(), hit = q && document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return { pages: G.mm.length, text: document.body.innerText, bottom: q && q.bottom, top: hit === B || !!(B && B.contains(hit)) }; });
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
    assert.equal(r.pages, 1); for (const n of names) assert.ok(r.text.toLowerCase().includes(n.toLowerCase()), "named: " + n); assert.ok(r.bottom <= 745, "Continue in view: " + r.bottom); assert.ok(r.top, "nothing covers it"); assert.deepEqual(errs, []);
  } finally { await b.close(); game.server.close(); }
});
