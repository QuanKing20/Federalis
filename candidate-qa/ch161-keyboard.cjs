"use strict";
// CH161 keyboard focus and activation audit on the real Energy sidebar route.
const fs = require("node:fs"), path = require("node:path"), { chromium } = require("playwright-core");
const root = fs.realpathSync(path.resolve(__dirname, "../desktop-preview"));
const server = require(path.join(root, "tools/runtime-profile/launch.cjs")).start(root, { desktop: true, testPort: 48163 });
const CFG = { st: "OH", pt: "D", sd: 45123, ix: -40, se: "comp", nm: "Energy QA", start: "office", pri: ["edu", "hlt"], age: 35 };
(async () => {
  await server.listen();
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE || "C:/Program Files/Google/Chrome/Application/chrome.exe", args: ["--no-sandbox"] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), p = await ctx.newPage(), errors = [];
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
      const b = [...document.querySelectorAll("aside.rail nav button.nv")].find(x => x.getAttribute("aria-label") === "Energy");
      b.click();
    });
    await p.waitForFunction(() => document.querySelector('main.view[data-screen="Energy"]'));
    const result = {};
    result.route = await p.evaluate(() => ({
      main: document.querySelector("main.view[data-screen='Energy']")?.dataset.screen,
      sidebarOn: document.querySelector("aside.rail button.nv[aria-label='Energy']")?.classList.contains("on"),
      group: document.querySelector("main.view[data-screen='Energy'] .subnav")?.getAttribute("aria-label"),
      tabs: [...document.querySelectorAll("main.view[data-screen='Energy'] .subnav button")].map(b => ({ text: b.textContent.trim(), aria: b.getAttribute("aria-label") }))
    }));
    // Keyboard: focus Your grid, Tab to The nation, activate with Enter.
    await p.locator("main.view[data-screen='Energy'] > .economic-report > .subnav button").first().focus();
    await p.keyboard.press("Tab");
    result.tabToNation = await p.evaluate(() => {
      const a = document.activeElement, cs = getComputedStyle(a);
      return { text: a.textContent.trim(), outline: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor };
    });
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => document.querySelector("main.view[data-screen='Energy'] .c107-energy"));
    result.enterNation = await p.evaluate(() => ({
      sub: document.querySelector("main.view[data-screen='Energy'] .c107-energy") ? "map" : "other",
      active: document.activeElement.textContent.trim()
    }));
    // Keyboard Tab through metric buttons; Enter switches the metric and keeps focus.
    await p.locator("[data-en107-metric='clean']").focus();
    await p.keyboard.press("Tab");
    result.tabToMetric = await p.evaluate(() => {
      const a = document.activeElement, cs = getComputedStyle(a);
      return { key: a.getAttribute("data-en107-metric"), outline: cs.outlineStyle, outlineWidth: cs.outlineWidth };
    });
    await p.keyboard.press("Enter");
    result.enterMetric = await p.evaluate(() => {
      const a = document.activeElement, cs = getComputedStyle(a);
      return { key: a.getAttribute("data-en107-metric"), pressed: a.getAttribute("aria-pressed"), heading: document.querySelector(".c107-map h3")?.textContent.trim(), outline: cs.outlineStyle, outlineWidth: cs.outlineWidth, bad: /NaN|undefined|Infinity/.test(document.querySelector("main.view[data-screen='Energy']").innerText) };
    });
    // Select focus ring and map path focus ring.
    await p.locator("#en107-state").focus();
    result.selectFocus = await p.evaluate(() => { const cs = getComputedStyle(document.activeElement); return { id: document.activeElement.id, outline: cs.outlineStyle, outlineWidth: cs.outlineWidth }; });
    await p.evaluate(() => document.querySelector(".c107-map path[data-id]")?.focus());
    result.mapFocus = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { tag: a.tagName, id: a.getAttribute("data-id"), outline: cs.outlineStyle, stroke: cs.stroke }; });
    // Policy: Tab between template buttons, open a draft with Enter.
    await p.evaluate(() => { const b = [...document.querySelectorAll("main.view[data-screen='Energy'] > .economic-report > .subnav button")].find(x => x.textContent.trim() === "Policy"); b.click(); });
    await p.waitForFunction(() => document.querySelector(".energy-policy-card"));
    await p.locator(".energy-policy-card button").first().focus();
    await p.keyboard.press("Tab");
    result.policyTab = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return { tag: a.tagName, text: a.textContent.trim(), outline: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor }; });
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => tab === "Draft");
    result.policyEnter = await p.evaluate(() => ({ tab, title: TTL, text: String(TXT).slice(0, 80), hasDraft: !!document.querySelector("main.view[data-screen='Draft']") }));
    result.errors = errors;
    console.log(JSON.stringify(result, null, 2));
    const ok = result.route.main === "Energy" && result.route.sidebarOn && result.route.tabs.length === 3 && result.route.tabs.every(t => t.aria === t.text)
      && result.tabToNation.text === "The nation" && result.tabToNation.outline !== "none" && result.enterNation.sub === "map"
      && result.tabToMetric.key === "coal" && result.tabToMetric.outline !== "none"
      && result.enterMetric.key === "coal" && result.enterMetric.pressed === "true" && /Coal share by state/.test(result.enterMetric.heading) && result.enterMetric.outline !== "none" && !result.enterMetric.bad
      && result.selectFocus.outline !== "none" && result.mapFocus.outline !== "none" && result.mapFocus.stroke !== "none"
      && result.policyTab.text === "Open draft" && result.policyTab.outline !== "none" && result.policyEnter.tab === "Draft" && result.policyEnter.hasDraft && result.errors.length === 0;
    if (!ok) { console.error("KEYBOARD AUDIT FAILED"); process.exitCode = 1; }
    await ctx.close();
  } finally { await browser.close(); await new Promise(r => server.server.close(r)); }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
