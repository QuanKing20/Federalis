"use strict";
// CH161 Energy profile + deterministic output/save/RNG parity capture.
const fs = require("node:fs"), path = require("node:path"), crypto = require("node:crypto"), { chromium } = require("playwright-core");
const root = fs.realpathSync(path.resolve(__dirname, "../desktop-preview"));
const server = require(path.join(root, "tools/runtime-profile/launch.cjs")).start(root, { desktop: true, testPort: 48162 });
const CFG = { st: "OH", pt: "D", sd: 45123, ix: -40, se: "comp", nm: "Energy QA", start: "office", pri: ["edu", "hlt"], age: 35 };
const mode = process.argv[2] || "profile";
const parityFile = path.resolve(__dirname, "ch161-evidence/parity-before.json");
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const settle = p => p.evaluate(async () => { await document.fonts.ready; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
async function openGame(browser, vp) {
  const ctx = await browser.newContext({ viewport: vp }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", e => errors.push("pageerror: " + e.message));
  p.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
  await p.goto(server.url, { waitUntil: "load" });
  await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready && !SB.busy && !SB.pending);
  await p.evaluate(cfg => { newGame(cfg); G.intro = 0; MN.on = 0; render(); }, CFG);
  await p.waitForFunction(() => SB.ready && !SB.busy && !SB.pending);
  await p.evaluate(() => {
    const r0 = render; render = () => { };
    try { G.mm = []; if (G.en) enClose(); G.inbox = []; tick(1); if (G.en) enClose(); } finally { render = r0; }
    render();
  });
  await p.waitForFunction(() => SB.ready && !SB.busy && !SB.pending);
  await p.evaluate(() => {
    const b = [...document.querySelectorAll("aside.rail nav button.nv")].find(x => x.getAttribute("aria-label") === "Energy");
    if (!b) throw Error("Energy sidebar route missing"); b.click();
  });
  await p.waitForFunction(() => document.querySelector('main.view[data-screen="Energy"]'));
  await p.evaluate(() => {
    const b = [...document.querySelectorAll('main.view[data-screen="Energy"] .subnav button')].find(x => x.textContent.trim() === "The nation");
    if (!b) throw Error("The nation tab missing"); b.click();
  });
  await settle(p);
  return { ctx, p, errors };
}
async function metricSwitch(p, key) {
  return p.evaluate(async key => {
    const b = document.querySelector('[data-en107-metric="' + key + '"]'); if (!b) throw Error("metric missing " + key);
    const v = document.querySelector('main.view[data-screen="Energy"]');
    const t0 = performance.now(); b.click(); void v.offsetHeight; const t1 = performance.now();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const t2 = performance.now();
    return { key, script: t1 - t0, frame: t2 - t0, active: document.activeElement?.getAttribute("data-en107-metric") || document.activeElement?.tagName };
  }, key);
}
async function routeHash(p, label, action) {
  if (action) await action();
  await settle(p);
  const html = await p.evaluate(() => document.querySelector('main.view[data-screen="Energy"]').innerHTML);
  return [label, sha(html), html.length];
}
async function parity(browser) {
  const { ctx, p, errors } = await openGame(browser, { width: 1440, height: 900 });
  const views = [];
  for (const k of ["clean", "coal", "price", "rm", "co2", "price"]) views.push(await routeHash(p, "metric-" + k, () => p.evaluate(k => document.querySelector('[data-en107-metric="' + k + '"]').click(), k)));
  views.push(await routeHash(p, "state-NV", () => p.evaluate(() => { const s = document.querySelector("#en107-state"); s.value = "NV"; s.dispatchEvent(new Event("change", { bubbles: true })); })));
  for (const label of ["Your grid", "The nation", "Policy", "The nation"]) {
    views.push(await routeHash(p, "tab-" + label.replace(/\W+/g, "-"), () => p.evaluate(label => {
      const b = [...document.querySelectorAll('main.view[data-screen="Energy"] > .economic-report > .subnav button, main.view[data-screen="Energy"] .economic-report > .subnav button')].find(x => x.textContent.trim() === label);
      if (!b) throw Error("tab missing " + label); b.click();
    }, label)));
  }
  const state = await p.evaluate(() => ({ save: saveText(), R: String(R), q: G.n.q, en: JSON.stringify(G.S.OH.en) }));
  const out = { views, saveSha: sha(state.save), save: state.save, R: state.R, q: state.q, enSha: sha(state.en), errors };
  await ctx.close();
  return out;
}
async function profile(browser, vp) {
  const { ctx, p, errors } = await openGame(browser, vp);
  const keys = ["clean", "coal", "price", "rm", "co2"];
  // Warm the report and selector updates before sampling.
  for (let i = 0; i < 5; i++) await metricSwitch(p, keys[i % keys.length]);
  const samples = [];
  for (let i = 0; i < 7; i++) samples.push(await metricSwitch(p, keys[(i + 2) % keys.length]));
  const summary = { vp, samples: samples.map(s => +s.script.toFixed(2)), avgScript: +(samples.reduce((a, s) => a + s.script, 0) / samples.length).toFixed(2), avgFrame: +(samples.reduce((a, s) => a + s.frame, 0) / samples.length).toFixed(2), maxScript: +Math.max(...samples.map(s => s.script)).toFixed(2), errors };
  console.log(JSON.stringify(summary));
  await ctx.close();
  return summary;
}
(async () => {
  await server.listen();
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--no-sandbox"] });
  try {
    if (mode === "capture") {
      const out = await parity(browser);
      fs.mkdirSync(path.dirname(parityFile), { recursive: true });
      fs.writeFileSync(parityFile, JSON.stringify(out, null, 2));
      console.log("CAPTURED", out.views.length, "views", "save", out.saveSha, "R", out.R, "errors", out.errors.length);
    } else if (mode === "verify") {
      const out = await parity(browser), before = JSON.parse(fs.readFileSync(parityFile, "utf8"));
      const ok = JSON.stringify(out.views) === JSON.stringify(before.views) && out.saveSha === before.saveSha && out.R === before.R && out.q === before.q && out.enSha === before.enSha && out.save === before.save && out.errors.length === 0;
      console.log(JSON.stringify({ ok, views: out.views.length, saveSha: out.saveSha, beforeSaveSha: before.saveSha, R: out.R, beforeR: before.R, errors: out.errors }));
      if (!ok) process.exitCode = 1;
    } else {
      await profile(browser, { width: 1440, height: 900 });
      await profile(browser, { width: 1024, height: 576 });
    }
  } finally { await browser.close(); await new Promise(r => server.server.close(r)); }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
