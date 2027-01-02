"use strict";
// Leaders bring bills that can pass (docs/research/leaders-bills.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const START = (st, sd) => { const g = newGame(st, "D", sd); g.run(`render=function(){};for(let i=0;i<2;i++){if(G.en)enClose();G.mm=[];tick(1)}`); return g; };
test("a leader's bill has the votes in both chambers, the leader's own vote, and most of each majority", () => {
  let n = 0, small = 0;
  for (const [st, sd] of [["OH", 32], ["TX", 35], ["PA", 33], ["GA", 34], ["MI", 31]]) { const g = START(st, sd);
    for (let q = 0; q < 6; q++) { g.run("if(G.en)enClose();G.mm=[];tick(1)");
      for (const ch of ["SH", "SS"]) { const r = J(g, `(()=>{const b=leadBill("${ch}");if(!b)return null;const bb=bv(b,b.p),o=oth("${ch}"),y=X=>X.length?X.filter(m=>!m.P&&V(m,bb)>0).length/X.length:1,mj=c=>members(c).filter(m=>!m.P&&m.p==G.ld[c].maj),full=realSize(h0(),liveCut(h0(),lawfulTax(h0(),(BL.find(c=>c[0]===b.t)||[])[3](h0()))));return{t:b.t,a:y(members("${ch}")),b:y(members(o)),ma:y(mj("${ch}")),mb:y(mj(o)),tiny:b.p.some(p=>p.t=="tax"&&Math.abs(p.d)<(p.k=="prop"?.009:.049)),lead:V(who(G.ld["${ch}"].lead),bb),party:b.sp.p===G.ld["${ch}"].maj,small:JSON.stringify(full)!==JSON.stringify(b.p)}})()`);
        if (!r) continue; n++; small += r.small; assert.ok(r.a > .5 && r.b > .5 && r.ma >= .5 && r.mb >= .5 && r.lead > 0 && r.party && !r.tiny, st + JSON.stringify(r)); } } }
  assert.ok(n >= 6, "leaders found a bill " + n + " times"); assert.ok(small >= 1, "at least one was cut down to the size that passes");
});
test("looking for a leader's bill changes nothing and draws no random number", () => {
  const g = START("PA", 33), a = g.run("JSON.stringify(G)"); g.run('leadBill("SH");leadBill("SS")'); assert.equal(g.run("JSON.stringify(G)"), a);
});
test("a governor in a divided state has bills to sign", () => {
  let n = 0; for (const sd of [8, 35]) { const g = newGame("TX", "D", sd); g.run('render=function(){};setExec("gov",G.me,"defeated");G.me.tm=1;G.off=1;syncSeat()');
    for (let q = 0; q < 24; q++) { g.run("if(G.en)enClose();G.mm=[];tick(1);G.off=1"); n += J(g, 'G.bills.filter(b=>b.st=="exec"&&b.lvl!="F").length'); } }
  assert.ok(n >= 5, "Texas, two careers of six years: " + n + " (3 before leaders brought bills)");
});
