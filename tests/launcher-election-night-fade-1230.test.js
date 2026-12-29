"use strict";
// Every new batch of results redraws the page. The night's opening fade used to restart with each one, so the whole screen went blank and the desk showed through about every 1.5 seconds. It plays once.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
test("election night fades in once and stays solid through every batch; the result appears once", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30875, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "no-preference" }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(500);
    await p.evaluate(() => {
      window.FADES = []; window.LOW = []; window.STAGES = []; window.ENDED = 0;
      document.addEventListener("animationstart", e => { const c = e.target.classList; if (c && c.contains("night")) FADES.push(e.animationName); if (c && c.contains("nva-result")) FADES.push("result"); }, true);
      // Counted from the end of the opening fade, not from a clock: a slow machine can draw the first frames late, and one late frame is still part of the fade.
      document.addEventListener("animationend", e => { if (e.animationName === "fade" && e.target.classList.contains("night")) ENDED++; }, true);
      const look = () => { const n = document.querySelector(".night"); if (n) { const o = +getComputedStyle(n).opacity; if (ENDED && o < .99) LOW.push(o); const c = G.en && G.en.sh; const t = n.innerText; if (STAGES[STAGES.length - 1] !== t) STAGES.push(t); /* the words, not their length: two batches can be equally long */ } requestAnimationFrame(look); }; look();
      MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, nm: "Dana Whitfield", start: "office", age: 40, se: "comp", ix: -40, bg: "teacher", pri: ["edu", "hlt"] }); G.intro = 0; G.run = "seat";
      for (let i = 0; i < 12 && !(G.en && !G.en.seen && G.en.fr && G.en.fr.length); i++) { G.inbox = []; tick(1); } G.mm = []; render();
    });
    await p.waitForSelector(".night"); await p.waitForSelector(".night .nva-result", { timeout: 40000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => render()); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ fades: FADES, low: LOW.length, ended: ENDED, stages: STAGES.length, shown: !!document.querySelector(".night .nva-result") }));
    assert.ok(r.stages >= 5, "batches were watched: " + r.stages); assert.ok(r.shown);
    assert.deepEqual(r.fades.filter(x => x === "fade"), ["fade"], "the opening fade plays once"); assert.equal(r.ended, 1, "the opening fade finished"); assert.equal(r.low, 0, "frames with the desk showing through"); assert.equal(r.fades.filter(x => x === "result").length, 1, "the result rises once");
    // a later election night opens with its own fade
    await p.evaluate(() => { enClose(); G.mm = []; render(); }); assert.equal(await p.locator(".night").count(), 0);
    await p.evaluate(() => { FADES.length = 0; G.en.seen = 0; render(); });
    // Waits for the fade itself, not half a second: on a busy machine the first frame, and with it the start of the animation, can come later than that.
    const again = await p.waitForFunction(() => FADES.includes("fade"), null, { timeout: 15000 }).then(() => true, () => false); assert.ok(again, "the next night fades in again");
  } finally { await b.close(); game.server.close(); }
});
