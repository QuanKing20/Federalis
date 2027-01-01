"use strict";
// Drafting: the bill is a printed page with a masthead; at 1440 the analysis sits beside it, below 1400 it stacks under it. The editor still works by keyboard and old drafts still load.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
const test = (n, f) => nodeTest(n, { skip: SKIP, timeout: 240000 }, f);
const URL_ = pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href;
async function open(browser, w) {
  const p = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.goto(URL_); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana <b>Whitfield</b>", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; TXT = DFEX; tab = "Draft"; render(); });
  await p.waitForTimeout(400); return p;
}
const geo = p => p.evaluate(() => { const st = document.querySelector(".draft-columns>.stack"), sr = st && st.getBoundingClientRect(); const r = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; }; const a = document.querySelector(".draft-analysis-title"); const e = r(".draft-editor"), n = a ? a.getBoundingClientRect() : null; return { e: e && { l: e.left, r: e.right, t: e.top, b: e.bottom }, a: n && { l: n.left, r: n.right, t: n.top }, bg: (c => c.backgroundColor !== "rgba(0, 0, 0, 0)" ? c.backgroundColor : c.backgroundImage)(getComputedStyle(document.querySelector(".draft-editor"))), ink: getComputedStyle(document.querySelector("#tx")).color, stack: sr && { l: sr.left, t: sr.top, text: st.textContent }, status: (document.querySelector("#dst") || {}).textContent, mast: (document.querySelector(".bill-mast") || {}).textContent }; });
test("1440: the page has a masthead and the analysis sits to its right", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser, 1440);
    await p.evaluate(() => { an(); }); await p.waitForTimeout(500);
    const g = await geo(p);
    assert.ok(g.a, "analysis is shown after Analyze");
    assert.ok(g.a.l >= g.e.r - 2, `analysis (left ${g.a.l}) is beside the bill (right ${g.e.r})`);
    assert.ok(Math.abs(g.a.t - g.e.t) < 400, "and starts near the top of the page");
    const [r, gr, b] = g.bg.match(/rgb\((\d+), (\d+), (\d+)/).slice(1).map(Number); assert.ok(r > 220 && gr > 210 && b > 190, "the page is paper-coloured, " + g.bg);
    const ink = g.ink.match(/\d+/g).map(Number); assert.ok(ink[0] < 80, "ink is dark on the page, " + g.ink);
    assert.ok(g.stack && Math.abs(g.stack.l - g.e.l) < 4 && g.stack.t >= g.e.b - 2, "the committee gate and history sit under the bill, in the same column");
    assert.match(g.stack.text, /committee gate/i); assert.match(g.stack.text, /Legislative history/i);
    assert.match(g.status, /analysis matches this draft/i); assert.ok(!/below/.test(g.status), "status wording works in both layouts");
    assert.match(g.mast, /A Bill/i); assert.ok(!/<b>/.test(g.mast) || /&lt;|Dana/.test(g.mast), "name is shown as text");
    const html = await p.evaluate(() => document.querySelector(".bill-mast").innerHTML);
    assert.ok(!html.includes("<b>Whitfield</b>"), "player-typed name is escaped in the masthead");
  } finally { await browser.close(); }
});
test("buttons on the bill page show hover and a keyboard focus ring", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser, 1440);
    const btn = await p.$(".draft-editor button.s[data-tpl]"); const b0 = await btn.evaluate(e => getComputedStyle(e).backgroundColor);
    await btn.hover(); await p.waitForTimeout(500); assert.notEqual(await btn.evaluate(e => getComputedStyle(e).backgroundColor), b0, "hover changes the button");
    await p.focus("#ttl"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab");
    const f = await p.evaluate(() => { const e = document.activeElement, x = getComputedStyle(e); return { w: parseFloat(x.outlineWidth), st: x.outlineStyle, id: e.id || e.tagName }; });
    assert.ok(f.st !== "none" && f.w >= 2, "focus ring on " + JSON.stringify(f));
  } finally { await browser.close(); }
});
// It used to stack below the bill at this width. Since the every-screen rework the two stand side by side here too, so the answer is on screen when Analyze is pressed.
test("1280: the analysis sits beside the bill", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser, 1280);
    await p.evaluate(() => { an(); }); await p.waitForTimeout(500);
    const g = await geo(p);
    assert.ok(g.a.l >= g.e.r - 2 && g.a.t >= 0 && g.a.t < 400, `analysis (left ${g.a.l}, top ${g.a.t}) is beside the bill (right ${g.e.r}) and in view`);
  } finally { await browser.close(); }
});
test("keyboard still edits the bill and a saved draft still loads", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser, 1440);
    await p.focus("#tx"); await p.keyboard.press("Control+A"); await p.keyboard.type("Raise the minimum wage by $1.");
    assert.equal(await p.evaluate(() => TXT), "Raise the minimum wage by $1.");
    await p.focus("#ttl"); await p.keyboard.type("Wage Act");
    await p.evaluate(() => { dfSave(); });
    const id = await p.evaluate(() => (G.drafts || [])[0] && G.drafts[0].id);
    assert.ok(id != null, "a draft was saved");
    // "New draft" clears the desk and puts the keyboard in the bill, so the button always shows it did something.
    await p.focus("#tx"); await p.evaluate(() => { dfNew(); });
    assert.deepEqual(await p.evaluate(() => [TXT, document.querySelector("#tx").value, document.activeElement.id]), ["", "", "tx"]);
    await p.evaluate(i => { dfOpen(i); }, id); await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => TXT), "Raise the minimum wage by $1.");
    assert.equal(await p.evaluate(() => document.querySelector("#tx").value), "Raise the minimum wage by $1.");
  } finally { await browser.close(); }
});
