"use strict";
// Courts: the bold line on a judge's card names the view that moves that judge's votes most, and says it the right way round.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const start = st => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:21,nm:"Dana Whitfield",start:"office",age:40});G.intro=0;MN.on=0`); return run; };
test("each line means what the judge's vote does: more or less likely to strike a law down", () => {
  const run = start("OH");
  const v = (t, cl) => JSON.parse(run(`(()=>{const c={id:1,lv:"S",src:"law",side:"df",provs:[],claim:"${cl}",jus:50,arg:"text"},pv={i:0,cl:"${cl}",m:.42,ln:0},base={id:7,ph:0,me:"purp",rs:.42,pr:.5,fd:.5,ed:.5};
    return JSON.stringify([.05,.95].map(x=>{const j={...base,${t}:x};return[jusMark(j),score(j,c,pv).s]}))})()`));
  let [lo, hi] = v("rs", "commerce"); assert.equal(lo[0], "Quick to strike down laws"); assert.equal(hi[0], "Slow to strike down laws"); assert.ok(lo[1] > hi[1] + .5);
  [lo, hi] = v("pr", "taking"); assert.equal(lo[0], "Lets laws limit property"); assert.equal(hi[0], "Guards property rights"); assert.ok(hi[1] > lo[1] + .5);
  [lo, hi] = v("ed", "ultra"); assert.equal(lo[0], "Checks executive power"); assert.equal(hi[0], "Trusts executive power"); assert.ok(lo[1] > hi[1] + .5);
  assert.equal(run(`jusMark({rs:.42,pr:.5,ed:.5})`), "No strong lean on power");
});
test("a bench does not read as one judge printed many times", () => {
  for (const st of ["OH", "CA", "TX", "VT"]) { const run = start(st); for (const lv of ["S", "F"]) { const m = JSON.parse(run(`JSON.stringify(benchOf("${lv}").filter(Boolean).map(m=>jusMark(m)+"|"+m.me))`)), n = new Set(m).size;
    assert.ok(m.length >= 5); assert.ok(n >= Math.ceil(m.length / 2), `${st} ${lv}: ${n} different of ${m.length}`); assert.ok(run(`benchH("${lv}")`).includes('class="jus-mark"')); } }
});
test("a letter about the player's own bill never calls the sponsor's vote open", () => {
  const run = start("OH"), l = JSON.parse(run(`(()=>{TTL="";TXT="Raise the minimum wage by $4.";an();if(!fileBill)throw 1;const n=G.bills.length;intro();const b=G.bills.find(x=>x.sp.id===0);if(!b)return JSON.stringify(["no bill",G.bills.length,n]);for(let i=0;i<60;i++){G.inbox=G.inbox.filter(x=>x.k!=="grp");G.gpq={};genGrp();const x=G.inbox.find(x=>x.k==="grp"&&x.bill===b.id);if(x)return JSON.stringify([x.why,x.body])}return JSON.stringify(["no letter"])})()`));
  assert.match(l[0], /promises no change to your bill/); assert.match(l[1], /It is your bill/); assert.doesNotMatch(l.join(" "), /vote open/);
});
test("two legislators with one last name are told apart in the Office head", () => {
  const run = start("OH"), h = run(`(()=>{const M=members("SH").filter(m=>!m.P);M.forEach((m,i)=>{m.rel=0;m.nm="Pat Name"+i});for(const c of ["SS","USH","USS"])members(c).forEach(m=>{m.rel=0});M[0].rel=60;M[0].nm="Jo Jablonski";M[1].nm="Victor Jablonski";M[2].rel=-60;M[2].nm="Ana Ruiz";return officeFigsH()})()`);
  assert.match(h, /<dd>J\. Jablonski<\/dd>/); assert.match(h, /<dd>Ruiz<\/dd>/);
});
test("no card says a judge is quick to strike laws down and leaves choices to lawmakers", () => {
  const run = start("OH");
  for (let rs = 0; rs <= 1; rs += .05) for (const pr of [.1, .5, .9]) for (const ed of [.1, .5, .9]) { const s = run(`jusMark({me:"def",rs:${rs},pr:${pr},ed:${ed}})`); assert.doesNotMatch(s, /strike down/, `rs ${rs}: ${s}`); }
  assert.doesNotMatch(run(`(()=>{benchOf("S").forEach(m=>{m.me="def";m.rs=.1});return benchH("S")})()`), /activist/, "nor does the background say so");
  assert.equal(run(`jusMark({me:"text",rs:.05,pr:.5,ed:.5})`), "Quick to strike down laws", "the other judges keep that line");
});
test("Courts in a narrow window: the note is clear of its heading and a lone judge keeps a card's size", { skip: (() => { try { require.resolve("playwright"); return false; } catch (e) { return "playwright is not installed"; } })(), timeout: 60000 }, async () => {
  const { chromium } = require("playwright"), { openLauncher } = require("./helpers/launcher"), L = require("../tools/qa/screens/lib.js");
  const g = await openLauncher(), b = await chromium.launch(); try { const p = await (await b.newContext({ viewport: { width: 778, height: 745 } })).newPage(); await p.goto(g.url); await p.waitForTimeout(1200); await L.career(p, "legislator");
    const r = await p.evaluate(async () => { benchOf("S").forEach((m, i) => { m.ph = i == 0 ? -.5 : i < 5 ? .5 : 0; }); tab = "Courts"; G.mm = []; render(); await new Promise(f => setTimeout(f, 400)); const R = s => document.querySelector(s).getBoundingClientRect(); return { h: R(".judicial-bench>h3").bottom, n: R(".judicial-alignment").top, w: [...document.querySelectorAll(".bench .jus")].map(e => e.getBoundingClientRect().width) }; });
    assert.ok(r.n >= r.h - 1, JSON.stringify(r)); assert.ok(Math.max(...r.w) < 200 && Math.max(...r.w) - Math.min(...r.w) < 2, JSON.stringify(r.w));
    for (const w of [1024, 1100]) { await p.setViewportSize({ width: w, height: 640 }); await p.waitForTimeout(300); const x = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.bench .jus')].map(e => e.getBoundingClientRect().width))); assert.ok(x < 230, `${w}: a card is ${x} wide`); }
  } finally { await b.close(); await g.close(); }
});
