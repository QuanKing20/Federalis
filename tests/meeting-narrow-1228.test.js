const test = require("node:test"), assert = require("node:assert/strict"), path = require("path"), { chromium } = require("playwright");
const URL = require("url").pathToFileURL(path.resolve(__dirname, "../desktop-preview/index.html")).href;
async function open(browser, w, h) {
  const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(URL); await p.waitForTimeout(700);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; tab = "Legislature"; render(); const m = members("SH").find(x => !x.P); talk(m.id, G.bills[0] && G.bills[0].id); render(); });
  await p.waitForTimeout(400); return p;
}
const probe = () => ({ person: document.querySelector(".meeting-person").getBoundingClientRect().width, grid: document.querySelector(".meeting-grid").getBoundingClientRect().width, room: document.querySelector(".meeting-room").getBoundingClientRect().height, h2: document.querySelector(".meeting-heading h2").getBoundingClientRect().height, view: innerHeight });
for (const [w, h] of [[1440, 900], [1280, 720]]) test("Chamber meeting panel stays readable at " + w, async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try { const p = await open(b, w, h); const r = await p.evaluate(probe);
    assert.ok(r.person >= 260, "person column " + r.person); assert.ok(r.room < 1400, "room height " + r.room); assert.ok(r.h2 < 140, "title height " + r.h2);
  } finally { await b.close(); }
});
test("Chamber meeting panel squeezed to 300px stacks instead of wrapping letter by letter", async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try { const p = await open(b, 1440, 900);
    await p.evaluate(() => { document.querySelector(".lgx-meeting, .meeting-room").parentElement.style.cssText = "width:300px;max-width:300px"; document.querySelector(".meeting-room").style.width = "300px"; });
    await p.waitForTimeout(200); const r = await p.evaluate(probe);
    assert.ok(r.h2 < 180, "title height " + r.h2); assert.ok(r.person >= 250 || r.person >= r.grid - 2, "person column " + r.person + " of " + r.grid); assert.ok(r.room < 3000, "room height " + r.room);
  } finally { await b.close(); }
});
