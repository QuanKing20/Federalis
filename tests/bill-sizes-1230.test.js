"use strict";
// What other politicians file in a state is as large as real state laws are (docs/research/bill-sizes.md; NASBO, Fiscal Survey of the States, Fall 2025).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const BIG = "(s,P)=>Math.max(0,...P.filter(p=>p.t=='sp'||p.t=='tax').map(p=>Math.abs(stat(s,[p]))/rev(s)*100))";

test("a state bill moves 0.4 to 4.2% of revenue, about 1.3% in the middle; its parts shrink together and nothing is drawn", () => {
  const g = newGame("WI", "D", 47), r0 = g.run("R");
  const v = J(g, `(()=>{const big=${BIG},o=[];for(const s of Object.values(G.S))for(const c of BL.slice(0,13).concat(BL.filter(c=>["Rural Broadband Act","Community Schools Act","Child Care Access Act"].includes(c[0])))){const P=liveCut(s,c[3](s));if(big(s,P)<4.2)continue;const Q=realSize(s,P);o.push([big(s,P),big(s,Q),Q.every((q,i)=>q.d*P[i].d>0&&Math.abs(q.d)<=Math.abs(P[i].d)),JSON.stringify(Q)===JSON.stringify(realSize(s,P))])}return o})()`);
  assert.ok(v.length > 100, v.length + " bills were too big"); assert.ok(v.every(x => x[2] && x[3]));
  const z = v.map(x => x[1]).sort((a, b) => a - b), at = f => z[Math.floor(f * (z.length - 1))];
  assert.ok(at(1) < 4.7 /* a rate moves in steps */ && at(0) > .3, `${at(0)} to ${at(1)}`); assert.ok(at(.5) > .9 && at(.5) < 1.8, "the middle is " + at(.5)); assert.equal(g.run("R"), r0);
});
test("bills members and leaders file at home are that size; Congress and the player's own bills are not resized", () => {
  let n = 0; for (const [st, sd] of [["WI", 47], ["OH", 3], ["GA", 5]]) { const g = newGame(st, "D", sd); g.run("render=function(){}"); const seen = new Set();
    for (let q = 0; q < 8; q++) { g.run("G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)"); for (const x of J(g, `G.bills.filter(b=>b.lvl!="F"&&b.sp.id>0&&b.st!="exec").map(b=>[b.t,(${BIG})(h0(),b.p),b.id])`)) { if (seen.has(x[2])) continue; seen.add(x[2]); n++; assert.ok(x[1] < 4.9, x.join(": ")); } } 
    assert.equal(J(g, `parse("Raise sales tax by 2 points.",h0()).P[0].d`), 2); }
  assert.ok(n >= 6, "bills read: " + n);
  const g = newGame("OH", "D", 3); assert.ok(J(g, `(()=>{for(let i=0;i<40;i++){const b=genBill(h0(),-.5,{id:-1,p:"D"},null,null,"F");if(b&&b.p.some(p=>p.t=="sp"&&p.d>=60))return true}return false})()`), "a federal bill keeps its size");
});
test("after ten years no state has rebuilt its taxes: general sales and income rates stay within a point of where they began", () => {
  const g = newGame("GA", "D", 5); g.run("render=function(){}"); const a = J(g, "Object.fromEntries(Object.values(G.S).map(s=>[s.id,s.tx]))");
  for (let q = 0; q < 40; q++) g.run("G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)");
  const b = J(g, "Object.fromEntries(Object.values(G.S).map(s=>[s.id,s.tx]))"), far = Object.keys(a).filter(k => Math.abs(b[k].sal - a[k].sal) > 1 || Math.abs(b[k].inc - a[k].inc) > 1); assert.deepEqual(far, []);
});
test("the note gives its source", () => { const t = fs.readFileSync("docs/research/bill-sizes.md", "utf8"); for (const u of ["NASBO_Fall_2025_Fiscal_Survey_Full_Report_S.pdf", "2026-12-30", "1.3%"]) assert.ok(t.includes(u), u); });
