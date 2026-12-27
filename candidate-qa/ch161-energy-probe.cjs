"use strict";
// CH161 Energy audit probe: actual launcher, actual sidebar route, subviews, three career points.
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict"), { chromium } = require("playwright-core");
const root = fs.realpathSync(path.resolve(__dirname, "../desktop-preview"));
const out = path.resolve(process.env.ENERGY_SHOTS || path.join(__dirname, "ch161-evidence/after"));
const server = require(path.join(root, "tools/runtime-profile/launch.cjs")).start(root, { desktop: true, testPort: 48161 });
const CFG = { st: "OH", pt: "D", sd: 45123, ix: -40, se: "comp", nm: "Energy QA", start: "office", pri: ["edu", "hlt"], age: 35 };
const points = [
  { name: "before-q1", quarters: 0 },
  { name: "after-q1", quarters: 1 },
  { name: "midcareer", quarters: 24 },
];
async function settle(p) {
  await p.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}
async function clickEnergy(p) {
  await p.evaluate(() => {
    const b = [...document.querySelectorAll("aside.rail nav button.nv")].find(x => x.getAttribute("aria-label") === "Energy");
    if (!b) throw Error("Energy sidebar route missing");
    b.click();
  });
  await p.waitForFunction(() => document.querySelector('main.view[data-screen="Energy"]'));
  await settle(p);
}
async function clickSub(p, label) {
  await p.evaluate(label => {
    const v = document.querySelector('main.view[data-screen="Energy"]');
    const b = [...v.querySelectorAll(".subnav button")].find(x => (x.textContent || "").trim() === label);
    if (!b) throw Error("Subnav missing " + label);
    b.click();
  }, label);
  await settle(p);
}
(async () => {
  await server.listen();
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--no-sandbox"] });
  try {
    for (const vp of [{ width: 1440, height: 900 }, { width: 1024, height: 576 }]) {
      const ctx = await browser.newContext({ viewport: vp });
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", e => errors.push("pageerror: " + e.message));
      p.on("console", m => { if (m.type() === "error") errors.push("console: " + m.text()); });
      p.on("response", r => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
      await p.goto(server.url, { waitUntil: "load" });
      await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready && !SB.busy && !SB.pending);
      await p.evaluate(cfg => { newGame(cfg); G.intro = 0; MN.on = 0; render(); }, CFG);
      await p.waitForFunction(() => SB.ready && !SB.busy && !SB.pending);
      let done = 0;
      for (const pt of points) {
        const steps = pt.quarters - done;
        if (steps > 0) {
          await p.evaluate(steps => {
            const r0 = render; render = () => { };
            try {
              for (let i = 0; i < steps; i++) {
                G.mm = []; if (G.en) enClose(); G.inbox = [];
                tick(1);
                if (G.en) enClose();
              }
            } finally { render = r0; }
            render();
          }, steps);
          done = pt.quarters;
          await p.waitForFunction(() => SB.ready && !SB.busy && !SB.pending);
        }
        await clickEnergy(p);
        for (const sub of ["Your grid", "The nation", "Policy"]) {
          await clickSub(p, sub);
          const info = await p.evaluate(() => {
            const v = document.querySelector('main.view[data-screen="Energy"]');
            const main = document.querySelector(".shell > .main") || document.querySelector(".main");
            const text = v.textContent.replace(/\s+/g, " ").trim();
            return {
              active: [...v.querySelectorAll(".subnav button")].filter(b => b.classList.contains("on")).map(b => b.textContent.trim()),
              buttons: [...v.querySelectorAll("button")].map(b => ({ t: b.textContent.trim().slice(0, 80), disabled: b.disabled, aria: b.getAttribute("aria-label"), onclick: (b.getAttribute("onclick") || "").slice(0, 120) })),
              selects: [...v.querySelectorAll("select")].map(s => ({ id: s.id, value: s.value, options: s.options.length })),
              tables: [...v.querySelectorAll("table")].map(t => t.innerText.replace(/\s+/g, " ").trim().slice(0, 600)),
              text: text.slice(0, 3500),
              overflow: v.scrollWidth - v.clientWidth,
              mainOverflow: main ? main.scrollWidth - main.clientWidth : null,
              height: v.scrollHeight,
              hasNaN: /NaN|undefined|Infinity/.test(v.innerText),
              hasMap: !!v.querySelector("svg.usmap, svg.c107-map, .c107-map svg"),
              bad: text.match(/NaN|undefined|Infinity/g) || [],
            };
          });
          const file = path.join(out, `${vp.width}x${vp.height}-${pt.name}-${sub.replace(/\W+/g, "").toLowerCase()}.png`);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          await p.screenshot({ path: file, fullPage: false });
          console.log(JSON.stringify({ vp, point: pt.name, sub, file, ...info }));
        }
      }
      console.log("ERRORS", vp, errors);
      await ctx.close();
    }
  } finally { await browser.close(); await new Promise(r => server.server.close(r)); }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
