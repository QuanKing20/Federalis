"use strict";
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
const test = (n, f) => nodeTest(n, { skip: SKIP, timeout: 240000 }, f);
async function open(browser) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 8; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); });
  return p;
}

async function go(tab){const browser=await chromium.launch({args:["--allow-file-access-from-files"]});const p=await open(browser);await p.evaluate(t=>{tab=t;render();},tab);await p.waitForTimeout(500);return [browser,p];}
test("every main screen uses the same banner: about 200px tall, title 40px or larger", async () => {
  const [b, p] = await go("People");
  try {
    const bad = [];
    for (const t of ["People", "Draft", "Laws", "State", "News", "Courts", "Justice", "Economy", "Energy", "History", "Legislature"]) {
      await p.evaluate(x => { tab = x; render(); }, t); await p.waitForTimeout(350);
      const r = await p.evaluate(() => { const v = document.querySelector("main.view"), h = v.querySelector("header.scene,header.economic-mast,header.cir-mast"); if (!h) return null; const T = h.querySelector("h1,h2"); return { h: h.getBoundingClientRect().height, fs: parseFloat(getComputedStyle(T).fontSize) }; });
      if (!r || r.h < 195 || r.h > 230 || r.fs < 40) bad.push(t + ":" + JSON.stringify(r));
    }
    assert.deepEqual(bad, [], "banners differ: " + bad.join("; "));
  } finally { await b.close(); }
});
test("Office: the room fills the header and three figures sit inside it; figures count up and land on the real value", async () => {
  const [b, p] = await go("Office");
  try {
    const r = await p.evaluate(() => { const h = document.querySelector(".office-head"), img = h.querySelector(".scene-paint"), f = [...h.querySelectorAll(".office-head-figs dd")]; const hb = h.getBoundingClientRect(), ib = img.getBoundingClientRect(); return { h: hb.height, cover: ib.width / hb.width, n: f.length, fs: f.length ? parseFloat(getComputedStyle(f[0]).fontSize) : 0, vals: f.map(e => e.dataset.count) }; });
    assert.ok(r.h >= 290, "hero is tall, got " + r.h);
    assert.ok(r.cover >= 0.98, "painting fills the header, got " + r.cover);
    assert.equal(r.n, 3, "three figures");
    assert.ok(r.fs >= 36, "figures are large, got " + r.fs);
    await p.waitForTimeout(1200);
    const after = await p.evaluate(() => [...document.querySelectorAll(".office-head-figs dd")].map(e => e.textContent.replace(/\D/g, "")));
    assert.deepEqual(after, r.vals, "figures settle on the stored values");
    const ctx = await p.context().browser().newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const q = await ctx.newPage(); await q.goto(p.url()); await q.waitForTimeout(500);
    await q.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; tab = "Office"; render(); });
    const first = await q.evaluate(() => [...document.querySelectorAll(".office-head-figs dd")].map(e => [e.textContent.replace(/\D/g, ""), e.dataset.count]));
    assert.ok(first.length === 3 && first.every(x => x[0] === x[1]), "with reduced motion the final values show at once: " + JSON.stringify(first));
  } finally { await b.close(); }
});
