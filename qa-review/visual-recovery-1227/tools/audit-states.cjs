#!/usr/bin/env node
"use strict";
// Audit interactive states, overlays and expanded panels through the real preview launcher.
// node qa-review/visual-recovery-1227/tools/audit-states.cjs [--root=path] [--out=json] [--shots=dir] [--scale=1.25]
const fs = require("fs"), path = require("path"), net = require("net");
const arg = n => { const i = process.argv.indexOf("--" + n); if (i >= 0) { const v = process.argv[i + 1]; return v && !v.startsWith("--") ? v : true; } const a = process.argv.find(x => x.startsWith("--" + n + "=")); return a === undefined ? null : a.slice(n.length + 3); };
const ROOT = arg("root") && arg("root") !== true ? path.resolve(arg("root")) : path.resolve(__dirname, "../../..");
const PREVIEW = path.join(ROOT, "desktop-preview");
const C = require(path.join(ROOT, "tools/qa/visual/core"));
const COL = require(path.join(ROOT, "tools/qa/visual/collect"));
const PNG = require(path.join(ROOT, "tools/qa/visual/png"));
const SCALE = (() => { const s = parseFloat(arg("scale")); return s > 0 ? s : 1; })();
const OUT = path.resolve(arg("out") && arg("out") !== true ? arg("out") : path.resolve(__dirname, "../evidence/states-after.json"));
const SHOTS = path.resolve(arg("shots") && arg("shots") !== true ? arg("shots") : path.resolve(__dirname, "../screens/states"));
const TABS = ["Office", "Stories", "People", "Elections", "Legislature", "Draft", "Laws", "Executive", "Courts", "Justice", "State", "Economy", "Energy", "News", "History"];
const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.once("error", rej); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => res(p)); }); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function auditView(page, core, label, factsOverride) {
  await page.evaluate(COL.freeze);
  const facts = factsOverride || await page.evaluate(COL.collect);
  const ctx = { scenario: core.tab, state: { label: `${core.vp}${label}`, viewport: facts.viewport, scale: SCALE, scroll: facts.scroll } };
  const imgText = PNG.decode(await page.screenshot({ type: "png" }));
  if (!factsOverride) {
    await page.evaluate(COL.hideText); const imgHidden = PNG.decode(await page.screenshot({ type: "png" })); await page.evaluate(COL.showText);
    facts.__hidden = imgHidden;
  }
  for (const c of facts.controls || []) if ((c.hits.length && c.hits.filter(x => x.hit === "self").length / c.hits.length < 1 && c.vis > 0.3) || (c.vis < 0.98 && c.vis > 0.05)) c.reach = await page.evaluate(COL.reach, c.sel);
  const t = C.judgeContrast(facts.texts, facts.__hidden, ctx, imgText), f = [...t.findings];
  f.push(...C.judgeControls(facts.controls || [], ctx).filter(x => x.check !== "occlusion.click"));
  f.push(...C.judgeClips(facts.clips || [], ctx), ...C.judgeStates(facts.groups || [], ctx), ...C.judgeHeadings(facts.headings || [], ctx));
  for (const x of f) { x.vp = core.vp; x.tab = core.tab; x.view = label.trim(); }
  return f;
}

(async () => {
  const { chromium } = require("playwright");
  const L = require(path.join(PREVIEW, "tools/runtime-profile/launch.cjs"));
  const port = await freePort(), srv = L.start(PREVIEW, { desktop: true, testPort: port }); await srv.listen();
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb", "--font-render-hinting=none"] });
  const W = 1440, H = 900, vp = SCALE === 1 ? "1440x900" : "1440x900@" + Math.round(SCALE * 100) + "%";
  const ctxb = await browser.newContext({ viewport: { width: Math.round(W / SCALE), height: Math.round(H / SCALE) }, deviceScaleFactor: SCALE });
  const page = await ctxb.newPage(); const errs = []; page.on("pageerror", e => errs.push(e.message));
  fs.mkdirSync(SHOTS, { recursive: true });
  const findings = [], states = [];
  const fresh = async () => {
    await page.goto(srv.url); await page.waitForFunction(() => typeof newGame === "function" && typeof render === "function", null, { timeout: 20000 });
    await page.evaluate(() => {
      MN.on = 0; startFresh();
      newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" });
      G.intro = 0; G.plat = ["edu", "hlt"];
      for (let i = 0; i < 20; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { } }
      if (G.en) enClose(); pid75Sync("q"); render();
    });
    await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await sleep(600);
  };
  const snap = async (name, extra) => {
    await page.evaluate(async () => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    await sleep(350);
    await page.screenshot({ type: "jpeg", quality: 82, path: path.join(SHOTS, `${vp}-${name}.jpg`) });
    const f = await auditView(page, { vp, tab: name }, "state");
    states.push({ name, count: f.length, ...(extra || {}) });
    findings.push(...f);
    console.log(name, f.length);
  };
  try {
    // ---------- overlays and drawers ----------
    await fresh();
    await page.evaluate(() => { openPro(0); }); await snap("overlay-profile");
    await fresh();
    await page.evaluate(() => { openGuide("welcome", 0); }); await snap("overlay-guide");
    await fresh();
    await page.evaluate(() => { MNU = 1; PRO = null; HLP = 0; render(); }); await snap("overlay-saveload");
    await fresh();
    await page.evaluate(() => { mnGo("set"); }); await snap("overlay-settings");
    await fresh();
    await page.evaluate(() => { mnGo("main"); }); await snap("overlay-mainmenu");
    await fresh();
    await page.evaluate(() => { Preview.open(); }); await sleep(250); await snap("overlay-designs");
    await fresh();
    await page.evaluate(() => { msg = "Saved to slot A. Your career is safe."; ST.toast = 1; render(); }); await snap("overlay-toast");
    // ---------- expanded details per tab ----------
    for (const t of TABS) {
      await fresh();
      const n = await page.evaluate(t => {
        tab = t; PRO = null; render();
        const ds = [...document.querySelectorAll("main details")];
        ds.forEach(d => d.open = true);
        return ds.length;
      }, t);
      await sleep(500);
      await snap("expanded-" + t, { tab: t, details: n });
    }
    // ---------- keyboard focus on the first 8 stops per tab ----------
    for (const t of TABS) {
      await fresh();
      await page.evaluate(t => { tab = t; PRO = null; render(); }, t);
      await page.waitForTimeout(250);
      const bad = [];
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press("Tab"); await page.waitForTimeout(30);
        const info = await page.evaluate(() => {
          const e = document.activeElement; if (!e || e === document.body) return null;
          const cs = getComputedStyle(e);
          const ok = (parseFloat(cs.outlineWidth) > 0 && cs.outlineStyle !== "none") || (cs.boxShadow && cs.boxShadow !== "none");
          return { ok, tag: e.tagName, cls: (e.className || "").toString().slice(0, 30), text: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 24) };
        });
        if (info && !info.ok) bad.push(info);
      }
      states.push({ name: "keyboard-focus-" + t, bad });
    }
    // ---------- hover feedback samples ----------
    await fresh();
    await page.evaluate(() => { tab = "Office"; PRO = null; render(); }); await sleep(300);
    const hoverChecks = [
      ["rail nav (inactive)", ".rail button.nv:not(.on)"],
      ["Office button", "main button"],
    ];
    const hoverResults = [];
    for (const [name, sel] of hoverChecks) {
      const loc = page.locator(sel).first();
      if (!(await loc.count())) { hoverResults.push({ name, missing: true }); continue; }
      const before = await loc.evaluate(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.borderColor, c.textDecorationLine, c.filter]; });
      await loc.hover(); await page.waitForTimeout(120);
      const after = await loc.evaluate(e => { const c = getComputedStyle(e); return [c.backgroundColor, c.color, c.borderColor, c.textDecorationLine, c.filter]; });
      hoverResults.push({ name, changed: before.some((v, i) => v !== after[i]), before, after });
      await page.mouse.move(0, 0);
    }
    states.push({ name: "hover", hoverResults, errors: errs });
  } finally { await browser.close(); await new Promise(r => srv.server.close(r)); }
  const doc = { url: srv.url, receipt: srv.receipt, scale: SCALE, viewport: vp, states, findings, summary: C.summarize(findings) };
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + "\n");
  console.log(`${states.length} states, ${findings.length} findings -> ${OUT}`);
  console.log(JSON.stringify(doc.summary));
})().catch(e => { console.error(e); process.exit(1); });
