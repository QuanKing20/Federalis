// Pictures and checks through the real launcher with its default flags (the build players get), not index.html alone.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let GAME = null;
async function withGame(w, h, fn) {
  if (!GAME) { GAME = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 47862, desktop: true }); await GAME.listen(); }
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.goto(GAME.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(800);
    await fn(p, GAME);
  } finally { await browser.close(); }
}
nodeTest.after(() => { if (GAME) { GAME.server.close(); if (GAME.server.closeAllConnections) GAME.server.closeAllConnections(); } });
const fresh = (st, sd, se) => (a) => a;
const newCareer = p => p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "TX", pt: "D", sd: 2, ix: -40, se: "safe", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 3; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = []; });
test("launcher Office: portrait hero first, first decision above the fold, scene painting served", async () => {
  await withGame(1440, 900, async (p, game) => {
    await newCareer(p); await p.evaluate(() => { tab = "Office"; render(); }); await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const f = document.querySelector(".dk-hero .dk-face"), h = document.querySelector(".dk-hero"), b = document.querySelector(".dk-main button"); return { face: f && f.getBoundingClientRect().width, hero: h && h.getBoundingClientRect().height, btn: b && b.getBoundingClientRect().top, figs: !!document.querySelector(".dk-hero .office-head-figs"), flags: location.search }; });
    assert.ok(r.flags.includes("ofx=1"), "running with the launcher's flags " + r.flags);
    assert.ok(r.face >= 140 && r.hero <= 300, JSON.stringify(r)); assert.ok(r.figs); assert.ok(r.btn !== null && r.btn < 700, "first decision button at " + r.btn);
  });
});
test("launcher: every screen's painting is actually served", async () => {
  await withGame(1440, 900, async (p, game) => {
    await newCareer(p);
    for (const t of ["Office", "People", "Elections", "Legislature", "Draft", "Stories"]) {
      await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(700);
      const url = await p.evaluate(() => { const m = (document.querySelector("main.view").style.getPropertyValue("--office-bg").match(/url\("([^"]+)"\)/) || [])[1]; return m || ""; });
      assert.ok(url, t + " has a painted page"); const res = await fetch(url); assert.equal(res.status, 200, t + " painting " + url);
    }
  });
});
for (const [w, h] of [[1440, 900], [1280, 720]]) test("launcher Chamber meeting room at " + w + " keeps its width and End meeting inside it", async () => {
  await withGame(w, h, async p => {
    await newCareer(p); await p.evaluate(() => { tab = "Legislature"; render(); const ch = pch(), m = members(ch).find(x => !x.P); talk(m.id, (G.bills.find(x => x.ch == ch) || G.bills[0]).id); render(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const room = document.querySelector(".meeting-room").getBoundingClientRect(), bt = document.querySelector(".meeting-heading button").getBoundingClientRect(); return { w: room.width, h: room.height, right: room.right, bl: bt.left, br: bt.right }; });
    assert.ok(r.w >= 700 && r.h < 1400, JSON.stringify(r)); assert.ok(r.br <= r.right + 1 && r.bl >= 0, "button inside the room " + JSON.stringify(r));
  });
});
test("launcher: layout pickers are not on the page, Stories counts and Chamber columns sit on glass", async () => {
  await withGame(1440, 900, async p => {
    await newCareer(p);
    const vis = async (t, sel) => { await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(600); return p.evaluate(sel => { const e = document.querySelector(sel); return e ? getComputedStyle(e).display : "missing"; }, sel); };
    assert.equal(await vis("Office", ".dk-switch"), "none"); assert.equal(await vis("Elections", ".rk-switch"), "none");
    await p.evaluate(() => { tab = "Stories"; render(); }); await p.waitForTimeout(600);
    const c = await p.evaluate(() => { const e = document.querySelector(".ch67-counts"); return e ? getComputedStyle(e).backgroundColor : "missing"; });
    assert.notEqual(c, "missing", "Stories counts exist"); assert.notEqual(c, "rgba(0, 0, 0, 0)", "counts have a glass background " + c);
    await p.evaluate(() => { tab = "Legislature"; render(); }); await p.waitForTimeout(600);
    const g = await p.evaluate(() => [...document.querySelectorAll(".ch70-col > .lgx-biz, .ch70-col > .lgx-own, .ch70-col > section")].map(e => getComputedStyle(e).backgroundImage));
    assert.ok(g.length >= 2 && g.every(x => /gradient/.test(x)), "Chamber columns have glass " + JSON.stringify(g));
  });
});
test("launcher Elections: campaign headquarters hero with portrait, name recognition and funds", async () => {
  await withGame(1440, 900, async p => {
    await newCareer(p); await p.evaluate(() => { tab = "Elections"; render(); }); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const h = document.querySelector(".el-hero"), f = h && h.querySelector(".elh-face"); return { has: !!h, face: f && f.getBoundingClientRect().width, top: h && h.getBoundingClientRect().top, figs: h ? [...h.querySelectorAll(".elh-fig small")].map(x => x.textContent) : [], nid: h && /\d+%/.test(h.textContent) }; });
    assert.ok(r.has && r.face >= 140 && r.top < 200, JSON.stringify(r)); assert.ok(r.figs.includes("name recognition") && r.figs.includes("campaign funds"), JSON.stringify(r.figs)); assert.ok(r.nid);
  });
});
