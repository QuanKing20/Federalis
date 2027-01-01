"use strict";
// The results of election night are a window over the page. Tab stepped out of it, because the quarter report was already waiting behind it and the keyboard rule looked for that report instead.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
test("with a quarter report waiting, Tab and Shift+Tab go round the election night window and the report after it", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 31877, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(500);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "GA", pt: "R", sd: 11, nm: "Alex Morgan", ix: 45, start: "office", se: "comp", age: 40 }); G.intro = 0; for (let i = 0; i < 6; i++)tick(1); G.mm = []; tab = "Elections"; render(); });
    await p.getByRole("button", { name: /Advance a quarter/ }).click(); await p.getByRole("button", { name: /Skip to results/ }).click(); await p.waitForSelector(".night .nva-result"); await p.waitForTimeout(600);
    assert.equal(await p.evaluate(() => !!(QREP && QREP.g === G) && !document.querySelector(".qr")), true, "a report waits, not drawn yet");
    const walk = async (sel, key) => {
      const n = await p.evaluate(s => [...document.querySelector(s).querySelectorAll("button,summary,[href],[tabindex]:not([tabindex='-1'])")].filter(x => !x.disabled && x.checkVisibility()).length, sel), seen = new Set(); assert.ok(n > 1, sel + " has controls: " + n);
      await p.keyboard.press(key);
      for (let i = 0; i < n * 2; i++) { await p.keyboard.press(key); const at = await p.evaluate(s => { const a = document.activeElement; return document.querySelector(s).contains(a) ? a.tagName + "|" + (a.innerText || a.getAttribute("aria-label") || "").trim().slice(0, 60) + "|" + [...document.querySelectorAll("*")].indexOf(a) : "OUTSIDE " + a.tagName; }, sel); assert.doesNotMatch(at, /^OUTSIDE/, sel + " " + key + " step " + i); seen.add(at); }
      assert.equal(seen.size, n, sel + " " + key + " reaches every control: " + [...seen].join("; ")); return [...seen].join("; ");
    };
    await walk(".night", "Tab"); assert.match(await walk(".night", "Shift+Tab"), /National and other results/i);
    await p.evaluate(() => { enClose(); G.mm = []; render(); }); await p.waitForSelector(".qr"); await walk(".qr", "Tab"); await walk(".qr", "Shift+Tab");
  } finally { await b.close(); game.server.close(); }
});
