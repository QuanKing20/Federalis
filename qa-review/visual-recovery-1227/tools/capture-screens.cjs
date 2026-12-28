#!/usr/bin/env node
"use strict";
// Capture desktop screens through the runtime launcher.
// node qa-review/visual-recovery-1227/tools/capture-screens.cjs --root=<repo> --out=<dir> [--scale=1.25] [--screens=News,Courts] [--bottoms=1]
const fs = require("fs"), path = require("path"), net = require("net");
const argv = process.argv.slice(2);
const val = (n, d) => { const i = argv.indexOf("--" + n); if (i >= 0) { const v = argv[i + 1]; if (v && !v.startsWith("--")) return v; } const eq = argv.find(x => x.startsWith("--" + n + "=")); return eq ? eq.slice(n.length + 3) : d; };
const ROOT = path.resolve(val("root", path.resolve(__dirname, "../../..")));
const OUT = path.resolve(val("out", path.resolve(__dirname, "../screens/after")));
const SCALE = (() => { const s = parseFloat(val("scale", "1")); return s > 0 ? s : 1; })();
const PREVIEW = path.join(ROOT, "desktop-preview");
const L = require(path.join(PREVIEW, "tools/runtime-profile/launch.cjs"));
const COL = require(path.join(ROOT, "tools/qa/visual/collect"));
const VPS = [[1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const ALL = ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"];
const pick = val("screens", "");
const SCREENS = pick ? pick.split(",").map(s => s.trim()).filter(s => ALL.includes(s)) : ALL;
const BOTTOMS = new Set(SCREENS);
const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.once("error", rej); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { chromium } = require("playwright");
  const port = await freePort(), srv = L.start(PREVIEW, { desktop: true, testPort: port }); await srv.listen();
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb", "--font-render-hinting=none"] });
  try {
    for (const [w, h] of VPS) {
      const vp = SCALE === 1 ? `${w}x${h}` : `${w}x${h}@${Math.round(SCALE * 100)}%`, dir = path.join(OUT, vp); fs.mkdirSync(dir, { recursive: true });
      const ctx = await browser.newContext({ viewport: { width: Math.round(w / SCALE), height: Math.round(h / SCALE) }, deviceScaleFactor: SCALE });
      const page = await ctx.newPage();
      await page.goto(srv.url); await page.waitForTimeout(700);
      await page.evaluate(() => {
        MN.on = 0; startFresh();
        newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" });
        G.intro = 0; G.plat = ["edu", "hlt"];
        for (let i = 0; i < 20; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { } }
        if (G.en) enClose(); pid75Sync("q"); render();
      });
      await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
      await page.waitForTimeout(800);
      for (const screen of SCREENS) {
        await page.evaluate(t => { tab = t; PRO = null; render(); }, screen);
        await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
        await page.waitForTimeout(900);
        await page.screenshot({ type: "jpeg", quality: 82, path: path.join(dir, `${screen}-top.jpg`) });
        if (w === 1440 && BOTTOMS.has(screen)) {
          await page.evaluate(COL.pageEnd); await page.waitForTimeout(600);
          await page.screenshot({ type: "jpeg", quality: 82, path: path.join(dir, `${screen}-bottom.jpg`) });
          await page.evaluate(COL.pageTo, 0);
        }
      }
      await ctx.close();
    }
  } finally { await browser.close(); await new Promise(r => srv.server.close(r)); }
  console.log("captured", SCREENS.length, "screens x", VPS.length, "viewports scale", SCALE, "->", OUT);
})().catch(e => { console.error(e); process.exit(1); });
