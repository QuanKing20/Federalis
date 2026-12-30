// Laptops: all 15 pages at 1280x720, 1280x800, 1366x768 and 1440x900 with Windows scaling at 100%, 125% and 150%
// (the page sees the screen size divided by the scale). Through the real launcher. A page fails when it is wider than the
// window, or when a button, portrait or leader is pushed off the window or cut off by the box or scroller that holds it.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 900000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const TABS = ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"];
const SCREENS = [[1280, 720], [1280, 800], [1366, 768], [1440, 900]], SCALES = [1, 1.25, 1.5];

test("launcher: every page fits the window at laptop sizes and Windows scaling of 100, 125 and 150 percent", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30863, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "TX", pt: "D", sd: 7, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { G.inbox = []; G.mm = []; tick(1); } G.off = 1; syncSeat(); setExec("gov", G.me); QREP = null; });
    const bad = {}, seen = new Set();
    for (const [W, H] of SCREENS) for (const sc of SCALES) {
      const w = Math.round(W / sc), h = Math.round(H / sc); if (seen.has(w + "x" + h)) continue; seen.add(w + "x" + h);
      await p.setViewportSize({ width: w, height: h });
      for (const t of TABS) {
        await p.evaluate(t => { PRO = null; QREP = null; tab = t; render(); }, t); await p.waitForTimeout(220);
        const r = await p.evaluate(() => {
          const iw = innerWidth, d = document.documentElement, out = [];
          const scroller = (e, r) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll") { const q = a.getBoundingClientRect(); return (r.right > q.right + 2 || r.left < q.left - 2) ? "cut by scroller (" + String(a.className || a.tagName).slice(0, 28) + ")" : "ok"; } } return null; };
          const clipped = (e, r) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { if (/(hidden|clip)/.test(getComputedStyle(a).overflowX)) { const q = a.getBoundingClientRect(); if (q.width > 0 && (r.right > q.right + 2 || r.left < q.left - 2)) return "cut by box (" + String(a.className || a.tagName).slice(0, 28) + ")"; } } return null; };
          for (const e of document.querySelectorAll("main.view button, main.view .ps, main.view .pf, main.view img, .statusbar button")) {
            if (!e.offsetParent && getComputedStyle(e).position !== "fixed") continue; const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
            const what = (e.className || e.tagName).toString().slice(0, 22) + " “" + (e.textContent || "").trim().slice(0, 20) + "”";
            const s = scroller(e, r); if (s && s !== "ok") { out.push(s + ": " + what); continue; } if (s === "ok") continue;
            if (r.right > iw + 1 || r.left < -1) { out.push("off the window (" + Math.round(r.right) + " of " + iw + "): " + what); continue; }
            const c = clipped(e, r); if (c) out.push(c + ": " + what);
          }
          // a filter box must be wide enough for the words it shows ("All relationshi" is a defect)
          const cv = document.createElement("canvas").getContext("2d");
          document.querySelectorAll("main.view select").forEach(sel => { if (!sel.offsetParent) return; const cs = getComputedStyle(sel); cv.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; const need = cv.measureText(sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : "").width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight); if (need > sel.getBoundingClientRect().width + 1) out.push("filter box cuts its text (" + Math.round(need) + " needed, " + Math.round(sel.getBoundingClientRect().width) + "): " + (sel.options[sel.selectedIndex] || {}).text); });
          return { sw: d.scrollWidth, iw, out: out.slice(0, 3) };
        });
        if (r.sw > r.iw + 1 || r.out.length) bad[`${w}x${h} ${t}`] = r.sw > r.iw + 1 ? [`page is ${r.sw} wide in a ${r.iw} window`, ...r.out] : r.out;
      }
    }
    assert.deepEqual(bad, {}, "pages that do not fit: " + JSON.stringify(bad, null, 1).slice(0, 1500));
    // the six leaders on People are all inside the window; from 900 px up they open the list instead of standing in a row above it
    for (const [w, h] of [[890, 800], [860, 640], [800, 615]]) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { tab = "People"; render(); }); await p.waitForTimeout(300);
      const L = await p.evaluate(() => [...document.querySelectorAll(".r80-row")].slice(0, 6).map(e => { const r = e.getBoundingClientRect(); return { r: Math.round(r.right), n: (e.querySelector("b") || {}).textContent }; }) /* the list itself opens with the leaders; the strip above it repeated them */);
      assert.ok(L.length >= 6, "six leaders at " + w); assert.ok(L.every(x => x.r > 0 && x.r <= w && x.n), "every leader and name inside the window at " + w + ": " + JSON.stringify(L));
    }
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});

test("launcher: the six wizard steps fit at laptop sizes and 100, 125 and 150 percent (tabs, panel, build number)", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30864, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { MN.on = 1; MN.v = "new"; NG.nm = "Marcus Hale"; NG.pl = 1; NG.app.pid = [...pfIdx().keys()][0]; render(); });
    const bad = {}, seen = new Set();
    for (const [W, H] of SCREENS) for (const sc of SCALES) {
      const w = Math.round(W / sc), h = Math.round(H / sc); if (seen.has(w + "x" + h)) continue; seen.add(w + "x" + h);
      await p.setViewportSize({ width: w, height: h });
      for (let s = 0; s < 6; s++) {
        await p.evaluate(s => { MN.step = s; render(); }, s); await p.waitForTimeout(160);
        const out = await p.evaluate(() => {
          const o = [], iw = innerWidth, pv = document.querySelector("#pv").getBoundingClientRect();
          if (document.documentElement.scrollWidth > iw + 1) o.push("page wider than window");
          document.querySelectorAll(".op-route button").forEach(b => { const r = b.getBoundingClientRect(); if (r.right > pv.left + 1 && pv.left > 0 && r.top < pv.bottom && r.left < pv.left + 1 || r.right > iw + 1) o.push("step tab cut off: " + b.textContent.trim().slice(0, 12)); });
          const tag = document.querySelector("#rp-build"), t = tag && tag.shadowRoot && tag.shadowRoot.querySelector(".t");
          if (t) { const r = t.getBoundingClientRect(); document.querySelectorAll("#pv dt,#pv dd,#pv h2,#pv p,#wnav button,#wnav span").forEach(e => { const q = e.getBoundingClientRect(); if (q.width && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top) o.push("build number overlaps " + e.textContent.trim().slice(0, 14)); }); }
          document.querySelectorAll("#wnav button").forEach(b => { const r = b.getBoundingClientRect(); if (r.right > iw + 1 || r.bottom > innerHeight + 1) o.push("button off screen: " + b.textContent.trim().slice(0, 12)); });
          return o.slice(0, 3);
        });
        if (out.length) bad[`${w}x${h} step ${s + 1}`] = out;
      }
    }
    assert.deepEqual(bad, {}, "wizard problems: " + JSON.stringify(bad, null, 1).slice(0, 1500));
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
