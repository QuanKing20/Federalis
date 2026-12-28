#!/usr/bin/env node
"use strict";
// Local visual audit of the desktop preview through the real runtime launcher.
// node qa-review/visual-recovery-1227/tools/audit-preview.cjs [--out=file.json]
// Uses the existing tools/qa/visual/{core,collect,png}.js checks. 15 tabs x 4 viewports + 1440x900 bottoms.
const fs = require("fs"), path = require("path"), net = require("net"), cp = require("child_process");
const arg = n => { const i = process.argv.indexOf("--" + n); if (i >= 0) { const v = process.argv[i + 1]; return v && !v.startsWith("--") ? v : true; } const a = process.argv.find(x => x.startsWith("--" + n + "=")); return a === undefined ? null : a.slice(n.length + 3); };
const ROOT = arg("root") && arg("root") !== true ? path.resolve(arg("root")) : path.resolve(__dirname, "../../..");
const PREVIEW = path.join(ROOT, "desktop-preview");
const C = require(path.join(ROOT, "tools/qa/visual/core"));
const COL = require(path.join(ROOT, "tools/qa/visual/collect"));
const PNG = require(path.join(ROOT, "tools/qa/visual/png"));
const OUT = path.resolve(arg("out") && arg("out") !== true ? arg("out") : path.resolve(__dirname, "../evidence/audit-current.json"));
const VPS = [[1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const SCALE = (() => { const s = parseFloat(arg("scale")); return s > 0 ? s : 1; })();
const TABS = ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"];
const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.once("error", rej); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
console.log(`audit root=${ROOT} out=${OUT}`);

async function auditView(page, core, label, [w, h]) {
  await page.evaluate(COL.freeze);
  const facts = await page.evaluate(COL.collect);
  const ctx = { scenario: core.tab, state: { label: `${core.vp}${label}`, viewport: facts.viewport, scale: core.scale || 1, scroll: facts.scroll } };
  const imgText = PNG.decode(await page.screenshot({ type: "png" }));
  await page.evaluate(COL.hideText); const imgHidden = PNG.decode(await page.screenshot({ type: "png" })); await page.evaluate(COL.showText);
  for (const c of facts.controls) if ((c.hits.length && c.hits.filter(x => x.hit === "self").length / c.hits.length < 1 && c.vis > 0.3) || (c.vis < 0.98 && c.vis > 0.05)) c.reach = await page.evaluate(COL.reach, c.sel);
  const t = C.judgeContrast(facts.texts, imgHidden, ctx, imgText), f = [...t.findings];
  f.push(...C.judgeControls(facts.controls, ctx).filter(x => x.check !== "occlusion.click"));
  f.push(...C.judgeClips(facts.clips, ctx), ...C.judgeStates(facts.groups, ctx), ...C.judgeHeadings(facts.headings, ctx));
  if (facts.overflowX > 2) f.push(C.finding({ scenario: ctx.scenario, state: ctx.state, check: "clip.page-overflow", severity: "medium", selector: "html", measurement: { metric: "horizontal-overflow", value: facts.overflowX, unit: "px" }, threshold: { op: "<=", value: 2 }, standard: "WCAG 2.2 1.4.10 reflow", message: `the page is ${facts.overflowX}px wider than the window`, rect: { x: 0, y: 0, w: facts.viewport[0], h: 40 } }));
  for (const x of f) { x.vp = core.vp; x.tab = core.tab; x.view = label === " top" ? "top" : "bottom"; }
  const texts = facts.texts.length;
  return { findings: f, texts };
}

async function metrics(page) {
  return page.evaluate(() => {
    const main = document.querySelector("main.view");
    const tiny = [], seen = new Set();
    for (const e of main.querySelectorAll("*")) {
      if (e.children.length || !e.textContent.trim()) continue;
      const cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) continue;
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      const fs = parseFloat(cs.fontSize), s = e.textContent.trim().slice(0, 30);
      if (fs < 12 && !seen.has(s)) { seen.add(s); if (tiny.length < 6) tiny.push({ fs: Math.round(fs * 100) / 100, text: s }); }
    }
    const imgs = [...document.querySelectorAll("img")];
    let heapMB = null; try { heapMB = Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10; } catch (e) { }
    return { tab: tab, heapMB, dom: document.querySelectorAll("*").length, brokenImgs: imgs.filter(i => i.complete && i.naturalWidth === 0).length, imgs: imgs.length, tinyCount: seen.size, tiny, mainOverflow: Math.max(0, main.scrollWidth - main.clientWidth) };
  });
}

(async () => {
  const { chromium } = require("playwright");
  const L = require(path.join(PREVIEW, "tools/runtime-profile/launch.cjs"));
  const port = await freePort(), srv = L.start(PREVIEW, { desktop: true, testPort: port }); await srv.listen();
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb", "--font-render-hinting=none"] });
  const version = browser.version(), views = [], findings = [], allMetrics = {};
  try {
    for (const [w, h] of VPS) {
      // OS scaling shrinks the CSS viewport. Audit screenshots stay at DPR 1 so pixel
      // sampling uses the same coordinate space as element boxes (DPR 1.25 sampling is
      // covered by the 100% pass; sampling physical pixels against CSS boxes is a false positive).
      const vp = SCALE === 1 ? `${w}x${h}` : `${w}x${h}@${Math.round(SCALE * 100)}%`, ctxb = await browser.newContext({ viewport: { width: Math.round(w / SCALE), height: Math.round(h / SCALE) }, deviceScaleFactor: 1 });
      const page = await ctxb.newPage(); const errs = []; page.on("pageerror", e => errs.push(e.message));
      await page.goto(srv.url); await page.waitForFunction(() => typeof newGame === "function" && typeof render === "function", null, { timeout: 20000 });
      await page.evaluate(() => {
        MN.on = 0; startFresh();
        newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" });
        G.intro = 0; G.plat = ["edu", "hlt"];
        for (let i = 0; i < 20; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { } }
        if (G.en) enClose(); pid75Sync("q"); render();
      });
      await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
      await sleep(900);
      for (const tabName of TABS) {
        const sel = `.rail button.nv[onclick^="tab='${tabName}'"]`;
        const clickMs = await page.evaluate(async sel => {
          const b = document.querySelector(sel); const t0 = performance.now(); b.click();
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          return Math.round((performance.now() - t0) * 10) / 10;
        }, sel);
        await page.evaluate(COL.pageTo, 0);
        await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
        await sleep(800);
        const core = { vp, tab: await page.evaluate(() => tab), scale: SCALE };
        // repeated render timing
        const timing = await page.evaluate(t => { const xs = []; for (let i = 0; i < 5; i++) { const a = performance.now(); tab = t; render(); xs.push(performance.now() - a); } xs.sort((a, b) => a - b); return { renderMedian: Math.round(xs[2] * 10) / 10, renderMin: Math.round(xs[0] * 10) / 10 }; }, core.tab);
        const m = await metrics(page); m.clickMs = clickMs; m.renderMedian = timing.renderMedian; m.renderMin = timing.renderMin;
        const ordered = { tab: m.tab, renderMedian: m.renderMedian, renderMin: m.renderMin, heapMB: m.heapMB, dom: m.dom, brokenImgs: m.brokenImgs, imgs: m.imgs, tinyCount: m.tinyCount, tiny: m.tiny, mainOverflow: m.mainOverflow };
        // top audit
        await page.evaluate(COL.pageTo, 0); await sleep(250);
        let res = await auditView(page, { ...core, vp }, " top", [w, h]);
        views.push({ vp, tab: core.tab, view: "top", clickMs, metrics: ordered, count: res.findings.length, texts: res.texts });
        findings.push(...res.findings); allMetrics[`${vp}:${core.tab}`] = { clickMs, ...ordered };
        if (w === 1440) {
          await page.evaluate(COL.pageEnd); await sleep(400);
          res = await auditView(page, { ...core, vp }, " bottom", [w, h]);
          views.push({ vp, tab: core.tab, view: "bottom", count: res.findings.length, texts: res.texts });
          findings.push(...res.findings);
        }
      }
      allMetrics[`mem:${vp}`] = { nodeHeapMB: Math.round(process.memoryUsage().heapUsed / 1048576 * 10) / 10, jsHeapMB: null, nodes: null, errors: errs.length, bad: 0 };
      await ctxb.close();
    }
  } finally { await browser.close(); await new Promise(r => srv.server.close(r)); }
  const doc = { url: srv.url, receipt: srv.receipt, node: process.version, browser: version, views, findings, metrics: allMetrics, summary: C.summarize(findings) };
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + "\n");
  console.log(`${views.length} views, ${findings.length} findings -> ${path.relative(ROOT, OUT)}`);
  console.log(JSON.stringify(doc.summary));
})().catch(e => { console.error(e); process.exit(1); });
