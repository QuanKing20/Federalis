"use strict";
// The owner's scorecard of 2026-12-29 (V2, V3): at 200% zoom a 1280x720 window leaves 640x360 to the page. The count of waiting decisions keeps its digits on one line, and an election page with a race in it does not run past its own edge.
const test = require("node:test"), assert = require("node:assert/strict"), { openLauncher } = require("./helpers/launcher");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skipped below */ }
test("200% zoom: the badge and the race calendar fit", { skip: chromium ? false : "playwright is not installed", timeout: 110000 }, async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof MN === "object");
    await p.evaluate(() => { startFresh(); /* a career that still holds its seat, so there is a race and a desk */ for (const sd of [338, 339, 340, 341, 342, 343]) { newGame({ st: "OH", pt: "D", sd, nm: "Dana Whitfield", start: "office", age: 44, se: "comp" }); G.intro = 0; MN.on = 0; for (let i = 0; i < 7; i++) tick(1); if (G.off >= 0) break; } G.mm = []; G.en = null; QREP = null; for (let i = 0; i < 12; i++) G.inbox.push({ id: 90000 + i, q: G.n.q, st: "open", k: "ask", sub: "zz", mid: 0, due: G.n.q + 3, key: "zz" + i, t: "Matter " + i, body: "x", opts: [{ id: "no", l: "No" }] }); tab = "Elections"; render(); });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const m = document.querySelector("#main-content"), d = document.querySelector(".cmd .dec b"), R = document.createRange(); R.selectNodeContents(d); const n = +(d.dataset.n || d.textContent), tr = document.querySelector(".rk-track"), mr = m.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(d).fontSize); return { over: m.scrollWidth - m.clientWidth, n, h: d.scrollHeight, fs, ws: getComputedStyle(d).whiteSpace, w: d.getBoundingClientRect().width, track: tr && [...tr.children].every(x => x.getBoundingClientRect().right <= mr.right) }; });
    assert.ok(r.n >= 10, "two digits: " + JSON.stringify(r)); assert.equal(r.ws, "nowrap"); assert.ok(r.w >= r.fs * 1.2, JSON.stringify(r)); assert.ok(r.over <= 1, JSON.stringify(r)); assert.equal(r.track, true, "every date of the race is inside the page");
  } finally { await b.close(); await g.close(); }
});
