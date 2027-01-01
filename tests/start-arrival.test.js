"use strict";
// The first picture of a career (startart.js) and the pages before it: true in every state, closed by every usual key, and without effect on the career.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const J = (run, c) => JSON.parse(run("JSON.stringify(" + c + ")"));
nodeTest("the arrival says the true size of every state's chamber and never uses a seeded draw", () => {
  assert.doesNotMatch(fs.readFileSync(path.join(ROOT, "src/startart.js"), "utf8"), /\brnd\(|Math\.random/);
  const run = runtime(ROOT, "?pid75=1&ch102=1&ch57cat=1"); run("render=()=>{};startFresh();MN.on=1;ngPid('pilot3009');NG.nm='Dana Reyes';NG.age=40");
  const all = J(run, "Object.keys(LEGSPLIT)"); assert.equal(all.length, 50);
  for (const st of all) for (const k of ["office", "organizer", "citizen"]) {
    run(`NG.st="${st}";NG.start="${k}"`); const t = J(run, "stArriveText()"); assert.equal(t[2], run(`sn("${st}")`)); assert.ok(t.every(x => typeof x === "string" && x && !/undefined|NaN/.test(x)), st + k + t);
    if (k === "office") assert.ok(t[4].startsWith(run(`""+(SIZES.${st}.find(Boolean))`) + " "), st + ": " + t[4]); else assert.doesNotMatch(t[4], /\d/);
  }
});
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
nodeTest("launcher: the arrival closes by button, click, Enter, Space and Escape, keeps the focus, and changes nothing in the career", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const { openLauncher } = require("./helpers/launcher"), g = await openLauncher(), b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await b.newPage({ viewport: { width: 1138, height: 613 } }), errs = []; p.on("pageerror", e => errs.push(String(e))); await p.goto(g.url); await p.waitForSelector(".pr-pp");
    for (const how of ["button", "picture", "Enter", " ", "Escape"]) {
      await p.evaluate(() => { const o = document.querySelector("#st-arr"); if (o) o.remove(); G = null; prStart("nora"); wzBegin(); }); await p.waitForFunction(() => !!G);
      const was = await p.evaluate(() => { if (document.querySelector("#st-arr")) document.querySelector("#st-arr").remove(); const s = JSON.stringify(G); stArrive(); return s; });
      await p.waitForFunction(() => document.querySelector("#st-arr .st-fig.cut")); assert.equal(await p.evaluate(() => document.activeElement.id), "st-go", "Enter works at once");
      const fit = await p.evaluate(() => { const r = document.querySelector("#st-go").getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight && document.querySelectorAll("#st-arr .st-fig canvas").length === 1; }); assert.equal(fit, true, "the button is on screen and the figure stands there once");
      await p.keyboard.press("Tab"); assert.equal(await p.evaluate(() => !!document.activeElement.closest("#st-arr")), true, "the page behind is out of reach");
      if (how === "button") await p.locator("#st-go").click(); else if (how === "picture") await p.mouse.click(700, 200); else await p.keyboard.press(how);
      await p.locator("#st-arr").waitFor({ state: "detached", timeout: 3000 }); assert.equal(await p.evaluate(() => JSON.stringify(G)), was, how + ": the career is as it was");
    }
    assert.deepEqual(errs, []);
  } finally { await b.close(); await g.close(); }
});
nodeTest("the newest save stands first on the load page, and a first visit shows three open slots", () => {
  const run = runtime(ROOT, "?pid75=1&ch102=1&ch57cat=1"); run("render=()=>{}");
  assert.match(run("loadH()"), /No saved careers yet[^]*Slot 1<\/i>Empty[^]*Slot 3<\/i>Empty/);
  run("var M={1:{nm:'Old One',ts:1000,off:'Delegate',home:'VA',when:'Q1 2027'},2:{nm:'New One',ts:9000,off:'Delegate',home:'VA',when:'Q2 2027'}};slotMeta=k=>M[k]||null;bestSlot=()=>['2',M[2]]");
  const h = run("loadH()"); assert.equal((h.match(/class="slotc lead"/g) || []).length, 1); assert.match(h, /class="slotc lead" data-lab="Slot 2 · newest">(?:(?!class="slotc)[^])*New One/);
});
