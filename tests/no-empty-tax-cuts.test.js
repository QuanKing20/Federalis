"use strict";
// No generated bill or law cuts or raises a tax the state does not levy, and none cuts one below zero. Found 2026-12-30: 36 of 212 state bills in eight states did, such as a cut to Ohio's corporate income tax, which Ohio does not have.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const STATES = ["OH", "TX", "NV", "WA", "SD", "WY", "FL", "NH", "AK", "OR", "TN", "MI"];
test("members file no empty tax cut in any chamber of the state, over three years", () => {
  let n = 0, cuts = 0; const bad = [];
  STATES.forEach((st, i) => { const g = newGame(st, i % 2 ? "R" : "D", 70 + i);
    const r = JSON.parse(g.run(`(()=>{const B=[],m0=mkB;const seen=new Set();for(let q=0;q<12;q++){const tx={...G.S[G.home].tx};G.mm=[];if(G.en)enClose();tick(1);for(const b of G.bills)if(!seen.has(b.id)){seen.add(b.id);if(b.lvl!=="F"&&b.sp.id!==0)B.push({t:b.t,q:b.q,tx,now:{...G.S[G.home].tx},c:b.p.filter(p=>p.t==="tax").map(p=>[p.k,p.d])})}}return JSON.stringify(B)})()`));
    for (const b of r) { n++; for (const [k, d] of b.c) { cuts++; if (!(Math.max(b.tx[k], b.now[k]) > 0) || -d > Math.max(b.tx[k], b.now[k]) + 1e-9) bad.push([st, b.t, k, d, b.now[k]]); } } });
  assert.deepEqual(bad, []); assert.ok(n > 100, n + " state bills read"); assert.ok(cuts >= 8, cuts + " tax changes, all to a tax that exists");
});
test("a bill is written to do something in every state, whoever sponsors it", () => {
  const g = newGame("OH", "D", 7);
  const r = JSON.parse(g.run(`(()=>{const o=[];for(const st in G.S){const s=G.S[st];for(const i of [-1.5,0,1.5]){for(let n=0;n<6;n++){const b=genBill(s,i,{id:-1,p:i>0?"R":"D"},null,null,"S");o.push(b?[st,b.t,b.p.length,b.p.some(p=>p.t==="tax"&&(s.tx[p.k]<=0||s.tx[p.k]+p.d<-1e-9))]:[st,null,0,false])}}}return JSON.stringify(o)})()`));
  assert.equal(r.length, 50 * 18); assert.deepEqual(r.filter(x => !x[1] || !x[2] || x[3]), []); assert.ok(r.some(x => /Tax|Jobs Comp/.test(x[1])));
});
test("other states' laws change a tax they levy, and the lawbook names that tax", () => {
  const g = newGame("OH", "D", 7);
  const r = JSON.parse(g.run(`JSON.stringify(Object.keys(G.S).flatMap(st=>Object.values(ALT).flatMap(L=>L.map(T=>alLawful(T,G.S[st]))).map(T=>({st,t:T.t,x:T.x,p:T.p(G.S[st]).filter(p=>p.t==="tax").map(p=>[p.k,p.d,G.S[st].tx[p.k]])}))))`));
  for (const x of r) for (const [k, d, rate] of x.p) assert.ok(rate > 0 && rate + d >= -1e-9, JSON.stringify(x));
  const T = st => r.find(x => x.st === st && x.t === "Taxpayer Relief Act"); assert.equal(T("TX").x, "cuts the sales tax"); assert.equal(T("NH").x, "cuts the property tax"); assert.equal(T("OH").x, "cuts the income tax");
  const F = (st, t) => r.find(x => x.st === st && x.t === t).x; assert.equal(F("NH", "Fair Share Revenue Act"), "raises the property tax"); assert.equal(F("OR", "Public Investment Act"), "funds roads and transit with a small income-tax increase"); assert.equal(F("OH", "Public Investment Act"), "funds roads and transit with a small sales-tax increase");
  // a change that moves to another tax raises or gives up about the same money, to the nearest 0.05 point
  const c = JSON.parse(g.run(`JSON.stringify(["NH","TX","OR","OH"].flatMap(st=>["inc","sal","corp"].flatMap(k=>[-.5,-1,.25,.4].map(d=>{const [q]=liveCut(G.S[st],lawfulTax(G.S[st],[{t:"tax",k,d}]));return[st,k,d,q.k,q.d,d*RF[k],q.d*RF[q.k],RF[q.k]]}))))`));
  for (const [st, k, d, k2, d2, m, m2, per] of c) assert.ok(k === k2 ? d === d2 : Math.sign(m) === Math.sign(m2) && Math.abs(m - m2) <= per * 0.05 + 1e-9, JSON.stringify([st, k, d, k2, d2]));
  assert.ok(c.some(x => x[1] !== x[3]));
  assert.equal(r.filter(x => x.t === "Taxpayer Relief Act").length, 50); assert.ok(r.filter(x => x.t === "Taxpayer Relief Act").every(x => x.p.length === 1));
});
