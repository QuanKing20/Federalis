const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, f);
const URL = require("url").pathToFileURL(path.resolve(__dirname, "../desktop-preview/index.html")).href;
async function open(browser, w = 1440, h = 900) {
  const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(URL); await p.waitForTimeout(900); return p;
}
test("Character creation: the six steps sit in one row above the form, current step marked, form has no frame", async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(b);
    await p.evaluate(() => { MN.v = "new"; render(); ngPid(pfList()[0].i); document.getElementById("wnext").click(); });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const box = e => e.getBoundingClientRect(), B = [...document.querySelectorAll(".op-route button[data-k^=op-step]")], cur = document.querySelector(".op-route [aria-current=step]"), mark = b => getComputedStyle(b.querySelector("i")).backgroundColor; return { rt: box(document.querySelector(".op-route")).bottom, f: box(document.querySelector("#stp")).top, names: B.map(b => b.textContent), row: new Set(B.map(b => Math.round(box(b).top))).size, cur: cur && cur.textContent, border: getComputedStyle(document.querySelector("#stp")).borderTopWidth, now: cur && mark(cur), later: mark(B[4]), wide: cur && box(cur.querySelector("i")).width }; });
    assert.ok(r.rt <= r.f + 1, "steps above form " + JSON.stringify(r));
    assert.deepEqual(r.names, ["Portrait", "Identity", "Politics", "Background", "Home state", "Review"]); assert.equal(r.row, 1, "the six steps stand in one row");
    assert.equal(r.cur, "Identity"); assert.equal(r.border, "0px"); assert.ok(r.wide >= 24); assert.notEqual(r.now, r.later, "the current step is marked in its own color");
  } finally { await b.close(); }
});
