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
    for (const [w, h] of [[960, 600], [1024, 640], [1152, 720], [1280, 720], [1440, 900]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(500);
      const r = await p.evaluate(async () => {
        const wait = () => new Promise(r => setTimeout(r, 400)), first = () => document.querySelector(".ch67-card.decide .dec .opts button");
        // The first seed whose career has a story waiting for an answer after six quarters.
        for (let sd = 5; sd < 45; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0;
        for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = [];
        tab = "Stories"; render(); scrollTo(0, 0); if (first()) break; } await wait();
        const c = first().getBoundingClientRect(), bar = [...document.querySelectorAll("button")].find(b => /Advance a quarter/.test(b.innerText)).getBoundingClientRect();
        tab = "Draft"; render(); await wait();
        return { bottom: c.bottom, bar: bar.top, wide: document.documentElement.scrollWidth <= innerWidth, tops: [...document.querySelectorAll(".dfx-tray button")].map(x => Math.round(x.getBoundingClientRect().top)) };
      });
      assert.ok(r.bottom <= r.bar, `${w}x${h}: first choice ends at ${r.bottom}, the bar starts at ${r.bar}`); assert.ok(r.wide, w + ": no sideways scrolling");
      assert.equal(r.tops.length, 10); for (let i = 0; i < 10; i += 2) assert.equal(r.tops[i], r.tops[i + 1], `${w}: samples ${i} and ${i + 1} share a row`);
      await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});
