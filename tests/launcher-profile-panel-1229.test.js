// The profile panel must read the same for a person with a painting and for one with an initials plate (most U.S. House members):
// picture beside the name, name on normal lines, every button inside the panel. All 15 pages, three window sizes, through the launcher.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const TABS = ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"];
const SIZES = [[1280, 720, "1280x720"], [1440, 900, "1440x900"], [960, 600, "1440x900 at 150%"], [853, 480, "1280x720 at 150%"]];

nodeTest("launcher: the profile panel reads properly on all 15 pages, with a painting and with an initials plate", { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 47865, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    const ids = await p.evaluate(() => {
      MN.on = 0; startFresh(); newGame({ st: "TX", pt: "R", sd: 3, ix: 40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) tick(); QREP = null; G.mm = [];
      const M = members("USH").filter(m => m && !m.P), plate = m => /pf-plate/.test(portrait(m, 104)), long = L => L.sort((a, b) => b.nm.length - a.nm.length)[0];
      return { plate: long(M.filter(plate)).id, painting: long(M.filter(m => !plate(m))).id };
    });
    assert.ok(ids.plate && ids.painting, JSON.stringify(ids)); const bad = []; let seen = 0;
    for (const [w, h, label] of SIZES) {
      await p.setViewportSize({ width: w, height: h });
      for (const t of TABS) for (const kind of ["plate", "painting"]) {
        await p.evaluate(([t, id]) => { PRO = null; QREP = null; G.mm = []; tab = t; render(); openPro(id); }, [t, ids[kind]]); await p.waitForTimeout(110);
        const r = await p.evaluate(() => {
          document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless animation */ } }); // measure the panel at rest, not sliding in
          const pic = [...document.querySelectorAll(".profile-portrait")].find(e => e.getBoundingClientRect().width); if (!pic) return { none: 1 };
          const root = pic.closest(".drawer") || pic.closest(".r80-doss") || pic.parentElement, h2 = pic.parentElement.querySelector("h2"), a = pic.getBoundingClientRect(), n = h2.getBoundingClientRect(), q = root.getBoundingClientRect(), rg = document.createRange(); let broken = 0;
          const w = document.createTreeWalker(h2, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(x.data))) { rg.setStart(x, m.index); rg.setEnd(x, m.index + m[0].length); if (new Set([...rg.getClientRects()].map(c => Math.round(c.top))).size > 1) broken++; } }
          const out = [...root.querySelectorAll("button")].filter(b => b.offsetParent && b.getBoundingClientRect().width > 4).filter(b => { const c = b.getBoundingClientRect(); return c.left < q.left - 1 || c.right > Math.min(q.right, innerWidth) + 1; }).map(b => b.textContent.trim().slice(0, 25));
          const st = pic.querySelector(".pf-state"), c = st && st.getBoundingClientRect(), spill = !!(c && (c.width > a.width || c.right > a.right + 1 || c.bottom > a.bottom + 1));
          return { spill, pic: Math.round(a.width), ph: Math.round(a.height), share: a.width / q.width, name: Math.round(n.width), broken, out };
        });
        if (r.none) { bad.push(`${label} ${t} ${kind}: no panel`); continue; } seen++;
        if (r.pic > 150 || r.ph > 190 || r.share > .45 || r.name < 100 || r.broken || r.spill || r.out.length) bad.push(`${label} ${t} ${kind}: ${JSON.stringify(r)}`);
      }
    }
    assert.deepEqual(bad, []); assert.equal(seen, SIZES.length * TABS.length * 2);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
