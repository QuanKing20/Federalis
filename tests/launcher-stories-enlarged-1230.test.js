"use strict";
// On an enlarged screen (150% on a 1440x900 window leaves 960x600) the lead story's headline filled the page and its first choice sat below the bottom bar. The bill desk's samples also have to sit in rows.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
test("in a small window or on an enlarged screen the first choice of a waiting story shows whole above the bottom bar, and bill samples line up", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30874, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    let from = 5; // the career found at the first window size serves the others
    for (const [w, h] of [[960, 600], [1024, 640], [1152, 720], [1280, 720], [1440, 900]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(500);
      const r = await p.evaluate(async from => {
        const wait = () => new Promise(r => setTimeout(r, 400)), first = () => document.querySelector(".ch67-card.decide .dec .opts button");
        // The first seed whose career has a story waiting for an answer after six quarters.
        let found = 0; for (let sd = from; sd < 45; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0;
        for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = [];
        tab = "Stories"; render(); scrollTo(0, 0); await new Promise(r => setTimeout(r, 120)); /* the answers are added just after the page draws */ if (first()) { found = sd; break; } } await wait();
        const c = first().getBoundingClientRect(), bar = [...document.querySelectorAll("button")].find(b => /Advance a quarter/.test(b.innerText)).getBoundingClientRect();
        tab = "Draft"; render(); await wait();
        return { found, bottom: c.bottom, bar: bar.top, wide: document.documentElement.scrollWidth <= innerWidth, tops: [...document.querySelectorAll(".dfx-tray button")].map(x => Math.round(x.getBoundingClientRect().top)) };
      }, from);
      from = r.found; assert.ok(r.found, "a career with a waiting story"); assert.ok(r.bottom <= r.bar, `${w}x${h}: first choice ends at ${r.bottom}, the bar starts at ${r.bar}`); assert.ok(r.wide, w + ": no sideways scrolling");
      assert.equal(r.tops.length, 10); for (let i = 0; i < 10; i += 2) assert.equal(r.tops[i], r.tops[i + 1], `${w}: samples ${i} and ${i + 1} share a row`);
      await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});

test("the story's own answers stand on its card, reach the keyboard and are not covered", async () => {
  const g = await require("./helpers/launcher.js").openLauncher(), b = await chromium.launch();
  try {
    for (const [width, height] of [[960, 600], [640, 360], [1280, 720]]) {
      const p = await b.newPage({ viewport: { width, height } }), errors = []; p.on("pageerror", e => errors.push(e.message)); await p.goto(g.url);
      await p.waitForFunction(() => typeof newGame === "function" && SB.ready);
      await p.evaluate(async () => { for (let sd = 5; sd < 45; sd++) { MN.on = 0; startFresh(); /* the first seed whose lead story offers two answers or more: any change to the rules shifts what one seed plays out */ newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; tab = "Stories"; render(); await new Promise(r => setTimeout(r, 150)); if (document.querySelectorAll(".bst-story .opts button[onclick^=sxDo]").length >= 2) break; } });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
      const A = p.locator(".bst-story .opts button[onclick^=sxDo]"), n = await A.count(); assert.ok(n >= 2, "the story has real alternatives");
      for (let i = 0; i < n; i++) { await A.nth(i).focus(); await A.nth(i).scrollIntoViewIfNeeded(); await p.waitForTimeout(80); assert.ok(await A.nth(i).evaluate(e => { const r = e.getBoundingClientRect(), y = Math.min(r.y + r.height / 2, r.y + 14); return document.activeElement === e && e.contains(document.elementFromPoint(r.x + r.width / 2, y)); }), `${width}x${height}: answer ${i + 1} is covered`); }
      assert.deepEqual(errors, []); await p.close();
    }
  } finally { await b.close(); await g.close(); }
});

test("someone who chooses with the keyboard stays on the answer in view while the cards above fill in, on a slow computer too", async () => {
  const g = await require("./helpers/launcher.js").openLauncher(), b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && SB.ready);
    const r = await p.evaluate(async () => {
      const Q = ".bst-story .opts button[onclick^=sxDo]", wait = t => new Promise(r => setTimeout(r, t));
      for (let sd = 5; sd < 45; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; tab = "Stories"; render(); await wait(150); if (document.querySelectorAll(Q).length >= 3) break; }
      for (let i = 0; i < 100 && document.querySelectorAll(".bst-story [data-chx][data-done]").length < 3; i++) await wait(200); await wait(300); const L = [...document.querySelectorAll(Q)], F = [...document.querySelectorAll(".bst-story [data-chx][data-done]")].filter(e => e.offsetParent); if (L.length < 3 || F.length < 3) return null;
      // A slow computer: the cards above are still waiting, with other heights, when the player has reached the third answer.
      F.forEach(e => { delete e.dataset.done; e.style.minHeight = e.offsetHeight + 60 + "px"; }); L[2].focus(); L[2].scrollIntoView({ block: "center" }); await wait(0);
      const a = L[2].getBoundingClientRect().top; chxFill(F); const now = L[2].getBoundingClientRect().top; await wait(400); return { a, now, later: L[2].getBoundingClientRect().top, on: document.activeElement === L[2] };
    });
    assert.ok(r, "a story with three answers was found"); assert.ok(r.on && Math.abs(r.now - r.a) <= 2 && Math.abs(r.later - r.a) <= 2, JSON.stringify(r));
  } finally { await b.close(); await g.close(); }
});
