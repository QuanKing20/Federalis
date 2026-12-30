"use strict";
// Cards for choosing between people are paper in the Office and dark on Stories: their text must be readable on both, through the real launcher.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
// contrast of a line against the pixels really behind it
async function contrast(p, b) {
  const shot = (await p.locator(`[data-qa="${b.i}"]`).first().screenshot({ animations: "disabled" })).toString("base64");
  return p.evaluate(async ({ shot, c }) => {
    const im = new Image(); im.src = "data:image/png;base64," + shot; await im.decode(); const k = document.createElement("canvas"); k.width = im.width; k.height = im.height; const x = k.getContext("2d"); x.drawImage(im, 0, 0);
    const a = x.getImageData(0, 0, k.width, k.height).data, s = [0, 0, 0]; for (let i = 0; i < a.length; i += 4) for (let j = 0; j < 3; j++) s[j] += a[i + j] / (a.length / 4);
    const L = v => { const z = v.map(n => { n /= 255; return n <= .03928 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; }); return .2126 * z[0] + .7152 * z[1] + .0722 * z[2]; };
    const f = L(c.match(/[\d.]+/g).slice(0, 3).map(Number)), g = L(s); return (Math.max(f, g) + .05) / (Math.min(f, g) + .05);
  }, { shot, c: b.c });
}
nodeTest("the National Security Adviser's candidates can be read on Stories and on the desk", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    assert.ok(await p.evaluate(() => {
      MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "safe", nm: "Nora Whitlock", age: 50, bg: "teacher", pri: ["edu", "hlt"], start: "office" });
      G.intro = 0; G.n.q = 8; setExec("prs", G.me, "won"); G.prs.tm = 1; G.off = 2; G.me.hy = { 2: 0 }; syncSeat(); exStale();
      for (let i = 0; i < 6 && !G.sx.st.some(s => s.k === "pns" && s.open); i++) { tick(1); if (G.en) enClose(); G.mm = []; }
      const s = G.sx.st.find(x => x.k === "pns" && x.open); if (!s) return false; SXV = s.id; QREP = null; G.mm = [];
      // leave only this matter on the desk
      for (const i of G.inbox) if (i.st === "open" && i.sid !== s.id) i.st = "done"; for (const x of G.sx.st) if (x !== s) x.pend = 0;
      G.bills = G.bills.filter(b => b.st !== "exec"); G.ex.nom = []; G.ct.vac = []; ags("F").forEach(a => { if (!headOf(a)) a.head = mkExec("Secretary", "D", 0).id; }); return true;
    }), "the story came up");
    for (const page of ["Stories", "Office"]) {
      await p.evaluate(t => { tab = t; QREP = null; render(); }, page); await p.waitForTimeout(900);
      if (page === "Stories") { await p.locator("main .sty-here > summary").click(); await p.waitForTimeout(400); } // the answers are under "Or answer here"
      const boxes = await p.evaluate(() => (document.querySelectorAll("[data-qa]").forEach(e => delete e.dataset.qa), [...document.querySelectorAll("main .pp :is(.pp-n,.pp-role,.pp-want)")].filter(e => e.checkVisibility() && e.offsetHeight > 0 /* a closed fold shows nothing to read */).map((e, i) => { e.dataset.qa = i; return { i, c: getComputedStyle(e).color, t: e.textContent.slice(0, 30) }; })));
      assert.ok(boxes.length >= 6, page + ": the cards are shown, " + boxes.length);
      await p.addStyleTag({ content: "main .pp [data-qa],main .pp [data-qa] *{-webkit-text-fill-color:transparent!important}" });
      for (const b of boxes.slice(0, 6)) {
        const ratio = await contrast(p, b);
        assert.ok(ratio >= 4.5, `${page}: "${b.t}" ${b.c} has contrast ${ratio.toFixed(1)}`);
      }
      await p.evaluate(() => { for (const s of document.querySelectorAll("style")) if (s.textContent.includes("[data-qa]")) s.remove(); });
    }
  } finally { await browser.close(); await g.close(); }
});

nodeTest("a former official can read every line of the yearly plan, folded choices included, on the desk and on Stories", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    assert.ok(await p.evaluate(() => {
      MN.on = 0; startFresh(); newGame({ st: "PA", pt: "D", sd: 21, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" });
      G.intro = 0; G.off = -1; G.run = "none"; G.me.held = 1; syncSeat(); oo(); tick(1); G.mm = []; QREP = null; const s = G.sx.st.find(x => x.k === "out" && x.open); if (!s) return false; SXV = s.id;
      for (const i of G.inbox) if (i.st === "open" && i.sid !== s.id) i.st = "done"; for (const x of G.sx.st) if (x !== s) x.pend = 0; return true;
    }), "the yearly plan is open");
    for (const page of ["Office", "Stories"]) {
      await p.evaluate(t => { tab = t; QREP = null; render(); }, page); await p.waitForTimeout(1200);
      const boxes = await p.evaluate(() => { document.querySelectorAll("main .ox-more").forEach(d => { d.open = true; }); return [...document.querySelectorAll("main .ox-more > summary,main .ox-more .decision-group-label,main .ox-fit button,main .ox-more button:not(:disabled)")].filter(e => e.offsetParent).slice(0, 14).map((e, i) => { e.dataset.qa = i; return { i, c: getComputedStyle(e).color, t: e.textContent.trim().slice(0, 40) }; }); });
      assert.ok(boxes.some(b => /^Other ways to spend the time/.test(b.t)), page + ": the fold is shown, saw " + boxes.map(b => b.t).join(" | "));
      await p.addStyleTag({ content: "main [data-qa],main [data-qa] *{-webkit-text-fill-color:transparent!important}" });
      for (const b of boxes) { const ratio = await contrast(p, b); assert.ok(ratio >= 4.5, `${page}: "${b.t}" ${b.c} has contrast ${ratio.toFixed(1)}`); }
      await p.evaluate(() => { for (const s of document.querySelectorAll("style")) if (s.textContent.includes("[data-qa]")) s.remove(); });
    }
  } finally { await browser.close(); await g.close(); }
});
