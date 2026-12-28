const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, f);
const URL = require("url").pathToFileURL(path.resolve(__dirname, "../desktop-preview/index.html")).href;
async function open(browser, w = 1440, h = 900) {
  const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(URL); await p.waitForTimeout(900); return p;
}
test("Character creation: numbered stepper sits above the form, current step marked, form has no frame", async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(b);
    await p.evaluate(() => { MN.v = "new"; render(); ngPid(pfList()[0].i); document.getElementById("wnext").click(); });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const rt = document.querySelector(".op-route").getBoundingClientRect(), f = document.querySelector("#stp").getBoundingClientRect(), cur = document.querySelector(".op-route [aria-current=step]"); return { rt: rt.top, f: f.top, n: document.querySelectorAll(".op-route button span").length, cur: cur && cur.textContent, border: getComputedStyle(document.querySelector("#stp")).borderTopWidth, sz: cur && cur.querySelector("span").getBoundingClientRect().width }; });
    assert.ok(r.rt < r.f, "stepper above form " + JSON.stringify(r));
    assert.equal(r.n, 6); assert.match(r.cur, /Identity/); assert.equal(r.border, "0px"); assert.ok(r.sz >= 24);
  } finally { await b.close(); }
});
