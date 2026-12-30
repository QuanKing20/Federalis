"use strict";
// Once a story's answers are on the screen they stay there. The first save after a career starts draws the page again; the answers were once seen going back to "Reading who this touches" at that moment.
// The page is read where the player sees it: a ResizeObserver runs after every script of a frame and just before it is painted, so a half-built page between two frames does not count.
const { test } = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher"), skip = chromium ? false : "playwright is not installed";
const watch = async place => {
  MN.on = 0; startFresh(); newGame({ st: "OH", pt: "R", sd: 3, ix: 40, se: "safe", nm: "Dana Reyes", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0;
  for (let i = 0; i < 3; i++) { tick(); if (G.en) G.en.seen = 1; QREP = null; G.mm = []; }
  /* a notice with one button has no answers to watch */ G.inbox = G.inbox.filter(i => i.k === "sx" || (i.opts || []).length > 1);
  tab = "Office"; msg = ""; render(); const ids = sxOpen().filter(s => sxStatus(s).k === "decide").map(s => s.id);
  let frames = 0, full = 0, draws = 0, was = new Set(); const lost = [], r0 = render; render = function () { if (!CXDRY) draws++; return r0.apply(this, arguments); };
  const probe = document.createElement("div"); probe.style.cssText = "position:fixed;left:-99px;top:0;width:1px;height:1px"; document.documentElement.append(probe);
  const look = () => { frames++; const E = [...document.querySelectorAll("[data-chx]")].filter(e => e.offsetParent && e.getBoundingClientRect().height > 0); const now = new Set(E.filter(e => e.dataset.done).map(e => e.dataset.chx)); if (now.size && now.size === E.length) full++;
    for (const e of E) if (!e.dataset.done && was.has(e.dataset.chx)) lost.push(e.dataset.chx); was = now; };
  new ResizeObserver(look).observe(probe); let on = true; const beat = () => { if (!on) return; probe.style.width = (frames % 2 + 1) + "px"; requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  if (place === "Stories") sxOpenFile(ids[0]); const t0 = performance.now();
  // Long enough for the first save, and for the answers to be read on a slow machine.
  while (performance.now() - t0 < 12000 && !(full > 3 && draws > 1 && !SB.pending && performance.now() - t0 > 1500)) await new Promise(r => setTimeout(r, 50));
  const quiet = lost.length; render(); await new Promise(r => setTimeout(r, 400)); const again = lost.length - quiet;
  // The check can fail: throw the read answers away and draw again, and it has to see them go.
  CXC.clear(); render(); await new Promise(r => setTimeout(r, 400)); on = false; render = r0;
  return { frames, full, draws, lost: quiet, again, control: lost.length - quiet - again };
};
test("a story's answers do not blink away when the first save draws the page again", { skip, timeout: 120000 }, async () => {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const R = await Promise.all(["Stories", "Stories", "Office", "Office"].map(async (place, i) => { const p = await (await b.newContext({ viewport: { width: 1706, height: 919 } })).newPage(); await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400 + 150 * i); return { place, ...await p.evaluate(watch, place) }; }));
    for (const r of R) { const s = JSON.stringify(r); assert.ok(r.full > 3, "the answers were on the screen " + s); assert.ok(r.draws > 1, "the page was drawn again " + s); assert.equal(r.lost, 0, "answers blinked away " + s); assert.equal(r.again, 0, s); }
    assert.ok(R.some(r => r.control > 0), "the check sees answers that do go " + JSON.stringify(R));
  } finally { await b.close(); await g.close(); }
});
