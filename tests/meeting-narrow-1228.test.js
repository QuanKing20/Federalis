const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, f);
const URL = require("url").pathToFileURL(path.resolve(__dirname, "../desktop-preview/index.html")).href;
async function open(browser, w, h) {
  const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(URL); await p.waitForTimeout(700);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; tab = "Legislature"; render(); const m = members("SH").find(x => !x.P); talk(m.id, G.bills.find(b => b.ch === "SH").id); /* a member only meets about a bill in their own chamber */ render(); });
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

test("Chamber meeting in a Texas safe seat after three quarters, even inside a row-direction page, keeps its full width and a clickable End meeting button", async () => {
  const b = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await p.goto(URL); await p.waitForTimeout(700);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "TX", pt: "D", sd: 2, ix: -40, se: "safe", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); render(); for (let i = 0; i < 3; i++) nq(1); tab = "Legislature"; render(); const ch = pch(), m = members(ch).find(x => !x.P); talk(m.id, (G.bills.find(x => x.ch == ch) || G.bills[0]).id); render(); const par = document.querySelector(".lgx-meeting").parentElement; par.style.display = "flex"; par.style.flexDirection = "row"; par.style.alignItems = "flex-start"; });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const room = document.querySelector(".meeting-room").getBoundingClientRect(), bt = document.querySelector(".meeting-heading button").getBoundingClientRect(); return { w: room.width, h: room.height, right: room.right, bl: bt.left, br: bt.right, bw: bt.width }; });
    assert.ok(r.w >= 700, "room width " + r.w); assert.ok(r.h < 1400, "room height " + r.h);
    assert.ok(r.bl >= 0 && r.br <= r.right + 1 && r.bw >= 60, "button inside the room " + JSON.stringify(r));
  } finally { await b.close(); }
});
