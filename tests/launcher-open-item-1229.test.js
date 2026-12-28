// Office, "Waiting on you": picking an item low in the list brings its card on screen; its button opens Stories on that story, not at the top.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
nodeTest("launcher: a picked desk item and the story it opens are both brought into view", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30866, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    // play on until the desk holds at least two stories to decide, with the last one low in a long list
    const n = await p.evaluate(() => {
      MN.on = 0; startFresh(); newGame({ st: "TX", pt: "R", sd: 3, ix: 40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; let k = 0;
      for (; k < 24; k++) { tick(); if (G.en) G.en.seen = 1; QREP = null; G.mm = []; const Q = dkQueue(officeWork()); if (Q.length >= 6 && Q.filter(x => x.k[0] === "s").length >= 2) break; } tab = "Office"; render(); return k;
    });
    assert.ok(n < 24, "a normal career reaches a full desk");
    for (const [w, h] of [[1440, 900], [960, 600]]) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => { SXV = null; DKS = null; tab = "Office"; render(); scrollTo(0, 0); }); await p.waitForTimeout(300);
      const items = p.locator(".dk-q"), top = await (async () => { // the story tested is the lowest in the list that is not already the first card on the Stories page
        await p.evaluate(() => { tab = "Stories"; render(); }); await p.waitForTimeout(400); const id = await p.evaluate(() => (document.querySelector(".ch67-card") || { dataset: {} }).dataset.sid);
        await p.evaluate(() => { SXV = null; tab = "Office"; render(); scrollTo(0, 0); }); await p.waitForTimeout(300); return id; })(),
        at = await p.evaluate(top => { const Q = dkQueue(officeWork()); return Q.map((x, i) => [x.k, i]).filter(x => x[0][0] === "s" && x[0].slice(1) !== top).pop(); }, top);
      assert.ok(top, "the Stories page has a first card");
      await items.nth(at[1]).click(); await p.waitForTimeout(300);
      const card = await p.evaluate(() => { const r = document.querySelector(".dk-read").getBoundingClientRect(), a = document.querySelector(".top").getBoundingClientRect().bottom, b = document.querySelector(".dk-read button").getBoundingClientRect(); return { top: Math.round(r.top), head: Math.round(a), btn: Math.round(b.bottom), h: innerHeight, sel: DKS }; });
      assert.equal(card.sel, at[0]); assert.ok(card.top >= card.head - 1 && card.top < card.h * .6 && card.btn < card.h - 40, `${w}: the picked card and its button are on screen ${JSON.stringify(card)}`);
      await p.locator(".dk-read button").last().click(); await p.waitForTimeout(500);
      const st = await p.evaluate(id => { const c = [...document.querySelectorAll('#main-content [data-sid="' + id + '"]')].find(e => e.offsetParent), a = document.querySelector(".top").getBoundingClientRect().bottom; if (!c) return { missing: id }; const t = c.querySelector("h3,h2").getBoundingClientRect(); return { tab, title: Math.round(t.top), head: Math.round(a), h: innerHeight, first: document.querySelector(".ch67-card").dataset.sid === String(id) }; }, +at[0].slice(1));
      assert.equal(st.tab, "Stories"); assert.ok(st.title >= st.head - 1 && st.title < st.h * .75, `${w}: the story's own title is on screen ${JSON.stringify(st)}`); if (w === 1440) assert.equal(st.first, false, "the story tested is not simply the first on the page");
    }
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
