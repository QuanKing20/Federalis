"use strict";
// A career opens in January 2027, so every state must open on the law in force on January 1, 2027. Sources: docs/research/state-economy-2026.md.
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness");
const WAGE = { AZ: 15.65, CA: 17.4, CO: 15.71, CT: 17.48, ME: 15.7, MI: 15, MN: 11.87, MT: 11.2, NE: 15.26, NJ: 16.48, OH: 11.4, RI: 17, SD: 12.3, VT: 14.91, VA: 13.75, WA: 17.73, NY: 16, AK: 14, TX: 7.25, FL: 15 };
const INC = { AR: 3.7, CO: 8.4, HI: 13, IN: 2.9, ME: 9.15, MS: 3.75, MT: 5.4, NE: 3.99, NC: 3.49, RI: 6.99, SC: 5.21, UT: 4.45, WV: 4.58, GA: 4.99, OH: 2.75, TX: 0 };
const CORP = { AR: 4.1, CO: 8.4, KS: 6.5, NE: 3.99, UT: 4.45, PA: 6.99, NC: 2, GA: 4.99, NJ: 11.5 };
const g = newGame("MI", "D", 77);

test("a career opens on the minimum wages and tax rates of January 1, 2027", () => {
  const s = JSON.parse(g.run("JSON.stringify(Object.fromEntries(Object.entries(G.S).map(([k,s])=>[k,[s.mw,s.tx.inc,s.tx.corp]])))"));
  [WAGE, INC, CORP].forEach((T, i) => { for (const k in T) assert.equal(s[k][i], T[k], `${k} ${["minimum wage", "income tax", "corporate tax"][i]}`); });
});

test("the drafting desk counts a raise from the real wage", () => {
  assert.match(g.run('(()=>{const P=parse("Raise the minimum wage by $1.",h0()).P;return P.map(q=>PROV[q.t].desc(q,h0())).join(" ")})()'), /\$16\.00/);
});

test("once a bill is filed, every card gives the chair's one answer", () => {
  let yes = 0, no = 0;
  for (const g of [newGame("MI", "D", 77), newGame("GA", "D", 5)]) for (const text of ["Increase school funding by 5 percent.", "Raise the minimum wage by $2.", "Raise the income tax by 2 points.", "Cut corporate tax by 2 points."]) {
    const r = JSON.parse(g.run(`(()=>{const P=parse(${JSON.stringify(text)},h0()).P,out=[];for(let i=0;i<6;i++){const b=mkB("T"+i,P,{id:0,p:G.me.p},h0(),G.bid+i);Object.assign(b,{lvl:"S",ch:"SH",org:"SH",st:"committee",age:0,hn:0,pass:{},ver:{},cmt:{},rc:[],hist:[],cos:[]});b.cm=commOf(b);const c=who(cmte("SH",b.cm).chair);if(c.P)continue;out.push([!!chairOK(c,b,0),chairFiled(b)])}return JSON.stringify(out)})()`));
    for (const [ok, f] of r) { assert.equal(f.ok, ok); assert.match(f.head, ok ? /is willing/ : /will not hear it yet/); assert.doesNotMatch(f.line, /either way|chances/); ok ? yes++ : no++; }
  }
  assert.ok(yes && no, `both answers were seen (${yes} yes, ${no} no)`);
});

test("the hearing is told as it happened, and no one is reminded of deals they never made", () => {
  const w = newGame("MI", "D", 77), b = `G.bills.find(b=>b.t=="T"&&b.sp.id===0)`;
  const told = wit => { w.run(`G.inbox=[{id:9001,k:"hear",st:"open",bill:${b}.id,due:G.n.q-1,t:"x"}];${b}.wit=${wit};expireInbox()`); return w.run("G.inbox.find(i=>i.id===9001).res"); };
  w.run(`fileBill(mkB("T",parse("Increase school funding by 5 percent.",h0()).P,{id:0,p:G.me.p},h0(),G.bid++),"SH",false)`);
  assert.match(told('["lbo"]'), /you chose/); assert.match(told("[]"), /staff chose/);
  w.run(`{const b=${b};b.hn=1;b.hd=0}`); const path = () => w.run(`JSON.stringify(pathOf(${b}))`);
  assert.match(path(), /votes to leave the committee|undecided members come along/); assert.doesNotMatch(path(), /deals/);
  w.run(`mkDeal({k:"vote",by:"them",mid:members("SH").find(m=>!m.P).id,bill:${b}.id,t:"T"})`); assert.match(path(), /Keep the deals you made/);
  assert.equal(w.run('advQ({t:"The view on “X Act”"})'), "“The view on ‘X Act’”");
});
