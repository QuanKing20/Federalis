"use strict";
// Money helps a department while it is new (docs/research/department-performance.md: real scores stayed between 63 and 72 of 100 for 27 years while spending grew).
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const runs = (g, bud, q) => JSON.parse(g.run(`(()=>{const a={...ags("F")[0],stf:60,mor:65,perf:67,bk:0,hx:0,ov:0,bud:1},keep=agBud,P=[];delete a.ub;agBud=()=>${bud};for(let i=0;i<${q};i++){agStep("F",a);P.push(a.perf)}agBud=keep;return JSON.stringify(P)})()`));
test("a bigger budget lifts a department for a few years, then it is ordinary again; a cut hurts the same way", () => {
  const g = newGame("OH", "D", 12), same = runs(g, 1, 60), more = runs(g, 1.6, 60), less = runs(g, .6, 60);
  const top = Math.max(...more.map((x, i) => x - same[i])), low = Math.min(...less.map((x, i) => x - same[i]));
  assert.ok(top > 8 && top < 25, "lift " + top); assert.ok(low < -8 && low > -40, "loss " + low);
  assert.ok(Math.abs(more[59] - same[59]) < 5, "after 15 years " + (more[59] - same[59]));
});
test("one step of a budget still counts", () => { const g = newGame("OH", "D", 12), a = runs(g, 1, 6), b = runs(g, 1.04, 6); assert.ok(b[5] - a[5] > 1, String(b[5] - a[5])); });
test("departments do not all climb to a near-perfect score", { timeout: 300000 }, () => {
  const g = newGame("TX", "D", 4); g.run("render=function(){}"); let n = 0, sum = 0, hi = 0;
  for (let y = 0; y < 14; y++) { g.run("for(let i=0;i<4;i++){G.mm=[];G.inbox=[];if(G.en)enClose();tick(1)}"); if (y >= 9) for (const p of JSON.parse(g.run('JSON.stringify(["F","S"].flatMap(l=>ags(l).map(a=>a.perf)))'))) { n++; sum += p; if (p >= 90) hi++; } }
  assert.ok(sum / n > 55 && sum / n < 82, "average " + sum / n); assert.ok(hi / n < .15, hi + " of " + n + " at 90 or more");
});
test("the budget desk says whose votes are missing and names the step that wins the most, and changes nothing", () => {
  let named = 0; for (const [st, pt, sd] of [["OH", "D", 12], ["PA", "D", 12], ["GA", "R", 5], ["TX", "D", 4], ["MI", "R", 9]]) {
    const g = newGame(st, pt, sd); g.run('render=function(){};G.off=2;syncSeat();setExec("pres",G.me);G.cap=9;for(let i=0;i<4&&!(G.ex.bud&&G.ex.bud.l==="F");i++){G.mm=[];if(G.en)enClose();tick(1)}');
    const r = JSON.parse(g.run('(()=>{bTally();const k=JSON.stringify(G.ex.bud);const w=["USH","USS"].map(c=>({c,p:bParty(c,members(c).filter(m=>!m.P)),b:bBest(c,members(c).filter(m=>!m.P)),own:members(c).filter(m=>m.p===G.me.p).length}));return JSON.stringify({same:k===JSON.stringify(G.ex.bud),w,CATS})})()'));
    assert.equal(r.same, true);
    for (const x of r.w) { assert.ok(x.p.includes(`has ${x.own} seats`), x.p); const m = x.b.match(/now: (more|less) for (.+) \((\d+) vote/); assert.ok(m || /No single step wins a vote there now/.test(x.b), x.b); if (!m) continue; named++;
      const k = Object.keys(r.CATS).find(k => r.CATS[k] === m[2]), d = m[1] === "more" ? 1 : -1; assert.equal(g.run(`(()=>{const M=members("${x.c}").filter(m=>!m.P),y=()=>M.filter(m=>bsup(m,G.ex.bud.req,"F").x>0).length,a=y();G.ex.bud.req.${k}+=${d};const b=y();G.ex.bud.req.${k}-=${d};return b-a})()`), +m[3]); }
  }
  assert.ok(named >= 3, "a step was named and checked in several chambers: " + named);
});
