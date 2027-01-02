// First three screens of docs/SCREEN-CHECKLIST.md, through the real launcher: text must be readable where it stands,
// buttons must be in sight, and nothing may run off its page.
const { test: nodeTest } = require("node:test"), assert = require("node:assert/strict");
const { openLauncher } = require("./helpers/launcher");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed" }, f);

// Contrast of every line of text inside sel against the nearest solid or gradient background behind it.
const weak = (p, sel) => p.evaluate(sel => {
  const rgb = c => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
  const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const back = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e), c = rgb(s.backgroundColor), g = s.backgroundImage.match(/gradient.*?(rgba?\([^)]*\))/); if (g && (rgb(g[1])[3] ?? 1) > .5) return rgb(g[1]); if ((c[3] ?? 1) > .5) return c; } return [0, 0, 0]; };
  const bad = [], w = document.createTreeWalker(document.querySelector(sel), 4); let n = 0;
  while (w.nextNode()) { const t = w.currentNode.textContent.trim(), e = w.currentNode.parentElement; if (!/[\p{L}\d]/u.test(t) || !e.getClientRects().length || e.closest("svg,option,style")) continue; n++;
    const s = getComputedStyle(e), a = lum(rgb(s.color)), b = lum(back(e)), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (r < 4.5 || parseFloat(s.fontSize) < 12) bad.push(t.slice(0, 40) + " " + r.toFixed(1) + " " + s.fontSize); }
  return { n, bad };
}, sel);

async function game(run) {
  const g = await openLauncher(), b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined");
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 21, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; tab = "News"; render(); });
    await run(p);
  } finally { await b.close(); g.close(); }
}

test("Press: a search with no result says what was searched, readably, and one button undoes it", () => game(async p => {
  await p.locator("main.view button", { hasText: /^All stories$/ }).first().click();
  await p.fill(".c105-search input[name=query]", "<i>zz</i>"); await p.click(".c105-search button[type=submit]");
  const e = p.locator(".mp-empty"); assert.match(await e.innerText(), /No story mentions “<i>zz<\/i>”/, "the search is named and printed as text");
  assert.equal(await e.locator("i").count(), 0);
  const r = await weak(p, ".mp-empty"); assert.ok(r.n >= 3); assert.deepEqual(r.bad, []);
  assert.equal(await p.locator(".mp-index").count(), 0, "no empty column of stories");
  await e.locator("button").click();
  assert.ok(await p.locator(".mp-index button[data-mp=story]").count() > 0, "the stories are back"); assert.equal(await p.inputValue(".c105-search input[name=query]"), "");
}));

test("Chamber on the printed calendar: all ink is readable and nothing runs off the paper", () => game(async p => {
  await p.evaluate(() => { SETADV = 1; mnGo("set"); }); await p.selectOption("#leg-layout", "2");
  await p.evaluate(() => { MN.on = 0; tab = "Legislature"; render(); }); await p.waitForSelector(".lg2-sheet");
  for (const w of [1138, 1280, 1440]) {
    await p.setViewportSize({ width: w, height: 720 });
    const r = await weak(p, ".lg2-sheet"); assert.ok(r.n > 60, "the page has its text"); assert.deepEqual(r.bad, [], "at " + w);
    const off = await p.evaluate(() => { const R = document.querySelector(".lg2-sheet").getBoundingClientRect(); return [...document.querySelectorAll(".lg2-sheet :is(button,select,h3,td)")].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > R.right + 1).map(e => e.outerHTML.slice(0, 60)); });
    assert.deepEqual(off, [], "at " + w);
  }
  assert.equal(await p.locator(".lg2-sheet button", { hasText: "Draft a" }).count(), 1, "one way to start a bill");
}));

test("Page designs: plain words, every choice explained, both buttons in sight, and every option kept", () => game(async p => {
  await p.keyboard.press("Alt+g"); await p.waitForSelector("#designs[open]");
  const r = await weak(p, "#designs"); assert.ok(r.n > 30); assert.deepEqual(r.bad, []);
  assert.doesNotMatch(await p.locator("#designs").innerText(), /\bPR\b|#\d|commit|namespace|compare\d|token|V8/, "no developer words");
  const d = await p.evaluate(() => ({ opts: Object.fromEntries([...document.querySelectorAll("#designs select")].map(s => [s.name, s.options.length])), notes: [...document.querySelectorAll("#designs select")].every(s => document.getElementById(s.getAttribute("aria-describedby")).textContent.length > 5), foot: document.querySelector("#designs [value=apply]").getBoundingClientRect().bottom <= innerHeight }));
  assert.deepEqual(d.opts, { opening: 4, shell: 5, theme: 4, refine: 2, elections: 6, night: 3, people: 3, stories: 3, press: 5, legislature: 5, executive: 3, courts: 3, laws: 3, national: 3 });
  assert.ok(d.notes && d.foot);
  const note = await p.locator("#ds-press-note").innerText(); await p.selectOption("#ds-press", "B"); assert.notEqual(await p.locator("#ds-press-note").innerText(), note, "the note follows the choice");
  await p.click("#designs [value=apply]"); assert.equal(await p.evaluate(() => Preview.press), "B"); assert.equal(await p.locator(".mp-B").count(), 1);
}));

test("Load career: a broken file is named at the top with the next step, in a low window too", () => game(async p => {
  await p.evaluate(() => mnGo("load")); await p.waitForSelector("#imp", { state: "attached" });
  await p.setInputFiles("#imp", { name: "<b>old</b>.json", mimeType: "application/json", buffer: Buffer.from("{broken") });
  await p.locator("button", { hasText: /without saving/ }).first().click();
  const n = p.locator(".load-note[role=alert]"); await n.waitFor();
  assert.match(await n.innerText(), /“<b>old<\/b>\.json” could not be opened/); assert.equal(await n.locator("b b").count(), 0);
  assert.deepEqual((await weak(p, ".load-note")).bad, []);
  const r = await n.boundingBox(); assert.ok(r.y > 0 && r.y + r.height < 720, "in view without scrolling");
  assert.equal(await n.locator("button").count(), 1); assert.ok(await p.evaluate(() => G.me.nm === "Dana Whitfield"), "the career that was open is still open");
}));

test("Older Office layouts: one matter open on readable paper, the others one line each, and answering shows what came of it", () => game(async p => {
  for (const v of [2, 3]) {
    await p.evaluate(v => { stSet("ofx", v); QREP = null; G.mm = []; tab = "Office"; render(); }, v);
    for (let i = 0; v === 2 && i < 3; i++) { await p.waitForFunction(() => !(SB.enabled && saveBrowserQueueFull())); await p.evaluate(() => { nq(1); if (ADV) advGo(); QREP = null; G.mm = []; tab = "Office"; render(); }); }
    const n = await p.locator(".dk-line").count(); assert.ok(n >= 2, "several matters wait"); assert.equal(await p.locator(".dk-stack .dk-read").count(), 1);
    await p.waitForFunction(() => !/Reading who this touches/.test(document.querySelector(".dk-stack").innerText));
    const r = await weak(p, ".dk-stack"); assert.ok(r.n > 10); assert.deepEqual(r.bad, [], "layout " + v);
    const t = await p.locator(".dk-line b").nth(1).innerText(); await p.locator(".dk-line").nth(1).click();
    assert.ok((await p.locator(".dk-stack .dk-read").innerText()).includes(t), "the chosen matter opens"); assert.equal(await p.locator(".dk-line").count(), n);
    const seen = await p.evaluate(() => { const b = document.querySelector(".dk-stack .dk-read").getBoundingClientRect(); return b.top < innerHeight - 100 && b.bottom > 100; }); assert.ok(seen, "and is on screen");
  }
}));
