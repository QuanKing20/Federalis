// A window at 200% scaling is under 840 pixels wide (1557x1490 is 778x745). The whole design must still apply: the quarter report covers the page, it never stands beside it.
const { test: nodeTest } = require("node:test"); const assert = require("node:assert/strict"), path = require("path");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { chromium = null; }
nodeTest("launcher: in a narrow window the year report covers the page, Continue is on screen, and every page keeps its design; story figures and election night stay in their places", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30889, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 778, height: 745 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 11, ix: -40, se: "up", nm: "Walter Haas", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    for (const t of ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"]) {
      await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(150);
      const r = await p.evaluate(() => { const m = document.querySelector("#main-content"), b = m.getBoundingClientRect(); return { side: document.documentElement.scrollWidth - innerWidth, main: b.width / innerWidth, own: m.scrollWidth - m.clientWidth }; });
      assert.ok(r.side <= 0 && r.own <= 2 && r.main > .85, t + " fits the window: " + JSON.stringify(r));
    }
    await p.evaluate(() => { tab = "Courts"; render(); }); await p.locator("button", { hasText: "Advance a year" }).first().click(); await p.waitForSelector("#qr-ok");
    for (const [w, h] of [[839, 800], [778, 745], [700, 745], [1038, 993], [1557, 1490], [778, 745]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
      const v = await p.evaluate(() => { const q = document.querySelector(".qr-back"), b = q.getBoundingClientRect(), k = document.querySelector("#qr-ok").getBoundingClientRect(), m = document.querySelector("#main-content").getBoundingClientRect(), o = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); return { pos: getComputedStyle(q).position, left: b.left, wide: b.width - innerWidth, main: m.width / innerWidth, on: !!o && !!o.closest("#qr-ok") && k.bottom <= innerHeight }; });
      assert.deepEqual({ pos: v.pos, left: v.left, wide: Math.round(v.wide), on: v.on }, { pos: "fixed", left: 0, wide: 0, on: true }, `${w}x${h}`); assert.ok(v.main > .8, `${w}: the page behind keeps its width ${v.main}`);
    }
    await p.locator("#qr-ok").click(); assert.equal(await p.evaluate(() => !!document.querySelector(".qr-back")), false);
    await p.evaluate(() => { tab = "History"; render(); }); await p.waitForTimeout(200);
    const hist = await p.evaluate(() => { const h = document.querySelector(".history-report h2, .history-report h1"), r = h.getBoundingClientRect(), c = document.createElement("canvas").getContext("2d"), st = getComputedStyle(h); c.font = st.font; const m = c.measureText(h.textContent), base = r.bottom - (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 - m.fontBoundingBoxDescent, b = document.querySelector(".history-report>.subnav button").getBoundingClientRect(), mast = document.querySelector(".history-report>.subnav").previousElementSibling.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(h); return { title: h.textContent, beside: Math.round(b.left - g.getBoundingClientRect().right), gap: Math.round(b.top - base), foot: Math.round(mast.bottom - b.bottom) }; });
    assert.equal(hist.title, "Personal political record"); assert.ok(hist.gap >= 2 && hist.foot >= 0 || hist.beside >= 8, "the buttons stand below the title's letters or clear of them on the same line: " + JSON.stringify(hist));
    await p.evaluate(() => { tab = "Stories"; render(); }); await p.waitForTimeout(200);
    const row = await p.evaluate(() => { const a = [...document.querySelectorAll("#main-content .sx-decision-status")].find(e => e.offsetHeight); return a ? [...a.children].map(e => { const b = e.getBoundingClientRect(), s = e.querySelector("small").getBoundingClientRect(), v = e.querySelector("strong").getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, under: v.top >= s.bottom - 2 || v.left >= s.right + 3 }; }) : null; });
    assert.ok(row && row.length === 3, "a decision with its deadline, choices and slots is on the page"); assert.ok(row.every(r => r.under), "each figure sits under or right after its name, never over it");
    for (let i = 1; i < 3; i++) assert.ok(row[i].top > row[i - 1].top + 10 || row[i].left - row[i - 1].right >= 12, "the figures stand apart: " + JSON.stringify(row));
    await p.evaluate(() => { tab = "History"; G.run = "seat"; for (let i = 0; i < 9 && !(G.en && !G.en.seen && G.en.fr && G.en.fr.length); i++) { G.inbox = []; tick(1); } G.mm = []; render(); }); await p.waitForSelector(".night .nva-st-pct"); await p.waitForTimeout(400);
    const night = await p.evaluate(() => { const box = document.querySelector(".night .nva-stage").getBoundingClientRect(), desk = document.querySelector(".night .nva-desk").getBoundingClientRect(), right = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; }; return { shares: [...document.querySelectorAll(".night .nva-st-pct")].map(e => Math.round(box.right - right(e))), foot: Math.round(desk.bottom - document.querySelector(".night .nva-actions").getBoundingClientRect().bottom) }; });
    assert.equal(night.shares.length, 2); assert.ok(night.shares.every(x => x >= 8), "both shares stay inside the panel: " + JSON.stringify(night)); assert.ok(night.foot >= 6, "the buttons stand clear of the panel's edge: " + JSON.stringify(night));
    await p.evaluate(() => { G.en.seen = 1; render(); });
    // a message opens under the two-row header, the Office count is not cut by the rail, and people without a painting take the same room as the rest
    await p.setViewportSize({ width: 1038, height: 993 });
    const n = await p.evaluate(() => { for (let i = 0; i < 8; i++) { tick(1); if (G.en) G.en.seen = 1; } G.mm = []; QREP = null; tab = "Office"; msg = "Loaded autosave."; render(); const r = s => document.querySelector(s).getBoundingClientRect(), rail = r(".rail"), nb = r(".rail .nb"), t = r(".toast"); return { toast: t.top >= r("header.top").bottom, badge: nb.width > 12 && nb.right <= rail.right && nb.left >= rail.left && getComputedStyle(document.querySelector(".rail .nb")).position, kick: (() => { const k = document.querySelector(".dk-read>.dk-kick").textContent.split(" · ")[0]; return [...document.querySelectorAll(".dk-read small")].filter(e => e.textContent.split(" · ")[0] === k).length; })() }; });
    assert.deepEqual(n, { toast: true, badge: "absolute", kick: 1 });
    await p.evaluate(() => { tab = "People"; render(); }); await p.waitForTimeout(400);
    const w = await p.evaluate(() => [...new Set([...document.querySelectorAll(".people-strip .ps :is(img,.pf-plate)")].map(e => Math.round(e.getBoundingClientRect().width)))]); assert.ok(w.length && Math.max(...w) - Math.min(...w) <= 6, "leader faces are about one size: " + w);
    // a story whose first line is its own headline does not say it twice, and a percentage changes by what the two printed figures differ
    const q = await p.evaluate(() => { const s0 = qrSnap(), st = G.sx.st[0]; s0.q = G.n.q - 1; s0.cp = { lab: "Race standing", v: 49.4 }; const o = { ...st, t: "Prairie Hospitality leaves Florida for Wyoming", cast: {}, log: [{ q: G.n.q, t: "Prairie Hospitality leaves Florida for Wyoming.", y: 1 }, { q: G.n.q, t: "1,200 jobs end in Florida.", y: 1 }], sc: G.home }, keep = G.sx.st; G.sx.st = [o]; const r = qrBuild(s0, 1, 0, [], "x"); G.sx.st = keep; r.rows = [{ lab: "Race standing", a: 49.4, b: 48.6, f: "pct" }, { lab: "Race standing", a: 50.6, b: 48.6, f: "pct" }]; QREP = r; const d = document.createElement("div"); d.innerHTML = qrepH(); QREP = null; return { x: r.ev[0].x, figs: [...d.querySelectorAll(".qr-fig span")].map(e => e.textContent) }; });
    assert.equal(q.x, "1,200 jobs end in Florida."); assert.equal(q.figs[0], "unchanged"); assert.match(q.figs[1], /2 points.*was 51%/);
    assert.deepEqual(faults, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
