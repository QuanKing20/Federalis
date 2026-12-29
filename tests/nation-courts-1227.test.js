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
test("Nation comparison is six scorecards in two columns beside the map, with large values",async()=>{
 const [b,p]=await go("State");
 const r=await p.evaluate(()=>{const li=[...document.querySelectorAll(".cp-nation li")];
  return {n:li.length,x:new Set(li.map(e=>Math.round(e.getBoundingClientRect().left))).size,fs:parseFloat(getComputedStyle(li[0].querySelector("b")).fontSize),h:li[0].getBoundingClientRect().height,c:getComputedStyle(li[0].querySelector("b")).color};});
 await b.close();
 assert.equal(r.n,6);assert.equal(r.x,2);assert.ok(r.fs>=28,"value size "+r.fs);assert.ok(r.h>=100);assert.ok(Math.max(...r.c.match(/\d+/g).slice(0,3).map(Number))<=60,"dark value on the cream card: "+r.c);});
test("Courts bench: one row of cards, a column for every judge, each with a poster painting",async()=>{
 const [b,p]=await go("Courts");
 const r=await p.evaluate(()=>{const j=[...document.querySelectorAll(".judicial-bench .jus")];
  return {n:j.length,x:new Set(j.map(e=>Math.round(e.getBoundingClientRect().left))).size,w:j[0].querySelector(".pf").getBoundingClientRect().width};});
 await b.close();
 assert.equal(r.x,r.n,"every judge has a column");assert.ok(r.n>=5);assert.ok(r.w>=78&&r.w<=172,"portrait width "+r.w);});
