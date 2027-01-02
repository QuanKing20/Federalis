"use strict";
// Answers to a story on the desk are cards: what an answer brings stands inside the same box as its button, through the real launcher.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
nodeTest("a President's crisis on the desk: every answer is one box, in even rows", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async () => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    // several careers may be read until one has a story to answer on the President's desk
    const found = await p.evaluate(() => {
      for (let sd = 11; sd < 21; sd++) {
        MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "safe", nm: "Nora Whitlock", age: 50, bg: "teacher", pri: ["edu", "hlt"], start: "office" });
        G.intro = 0; G.n.q = 8; setExec("prs", G.me, "won"); G.prs.tm = 1; G.off = 2; syncSeat(); exStale(); tab = "Office";
        for (let q = 0; q < 8; q++) { QREP = null; G.en = null; G.mm = []; render(); if (document.querySelectorAll(".office-ask .chx").length > 2) return true; for (const i of G.inbox) if (i.st === "open" && i.k !== "story") i.st = "done"; tick(1); if (G.off !== 2) break; }
      }
      return false;
    });
    assert.ok(found, "a story with several answers reached the desk");
    for (const [width, height] of [[1706, 919], [1280, 720], [778, 745]]) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(300);
      const r = await p.evaluate(() => [...document.querySelectorAll(".office-ask .chx")].map(c => {
        const s = getComputedStyle(c), b = c.querySelector("button"), a = c.getBoundingClientRect(), t = c.querySelector(".chx-f").getBoundingClientRect(), n = b.getBoundingClientRect();
        return { say: b.textContent.trim().slice(0, 40), box: (s.borderTopWidth !== "0px" || s.boxShadow !== "none") && s.backgroundColor !== "rgba(0, 0, 0, 0)", clear: getComputedStyle(b).backgroundColor === "rgb(34, 48, 61)" || b.disabled, /* the name of the answer is a dark bar across the box */ inside: t.bottom <= a.bottom + 1 && n.top >= a.top - 1 && t.right <= a.right + 1, w: Math.round(c.offsetWidth) };
      }));
      assert.ok(r.length > 2, `${width}: answers are shown`);
      assert.deepEqual(r.filter(x => !x.box || !x.clear || !x.inside), [], `${width}: each answer and what it brings share one box`);
      assert.ok(Math.max(...r.map(x => x.w)) - Math.min(...r.map(x => x.w)) <= 1, `${width}: the cards are one width ${r.map(x => x.w)}`);
    }
  } finally { await browser.close(); await g.close?.(); }
});
