"use strict";
// A bill that dies closes the cards that ask about it. Found 2026-12-30: a vote card stayed open after the leaders set its bill aside for an identical one, and any answer said it was no longer available.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
test("a set-aside bill closes its vote card with the reason, and nobody minds", () => {
  const g = newGame("OH", "R", 8);
  const r = JSON.parse(g.run(`(()=>{G.mm=[];tick(1);const b=G.bills.find(b=>b.sp.id&&b.ch==="SH"),m=who(b.sp.id),rel=m.rel;post("vote",{key:"vT",bill:b.id,ch:"SH",t:"T",body:"x",dl:3,opts:[{id:"y",l:"Vote Yea"},{id:"n",l:"Vote Nay"}]});post("ask",{key:"aT",sub:"trade",mid:m.id,bill:b.id,t:"T",body:"x",dl:3,opts:[{id:"y",l:"Yes"}]});
    const other=G.bills.find(x=>x!==b&&x.sp.id);post("vote",{key:"vO",bill:other.id,ch:"SH",t:"O",body:"x",dl:3,opts:[{id:"y",l:"Vote Yea"}]});
    kill(b,"SH","Set aside: an identical bill took its place.");G.bills=G.bills.filter(x=>x!==b);G.done.unshift(b);deadCards();const f=k=>{const i=G.inbox.find(i=>i.key===k);return[i.st,i.res||""]};return JSON.stringify({v:f("vT"),a:f("aT"),o:f("vO"),same:rel===m.rel,t:b.t})})()`));
  assert.equal(r.v[0], "done"); assert.ok(r.v[1].includes(r.t) && /vote will not be held\. Set aside: an identical bill took its place\./.test(r.v[1]), r.v[1]);
  assert.equal(r.a[0], "done"); assert.match(r.a[1], /nothing left to answer/); assert.equal(r.o[0], "open", "a live bill keeps its card"); assert.ok(r.same);
});
test("no open card asks about a dead bill, in eight careers of three years", () => {
  let n = 0; const bad = [];
  for (const sd of [3, 4, 5, 8, 11, 12, 13, 14]) { const g = newGame("OH", "R", sd); for (let q = 0; q < 14; q++) { g.run("G.mm=[];if(G.en)enClose();tick(1)");
    for (const [k, live] of JSON.parse(g.run(`JSON.stringify(G.inbox.filter(i=>i.st==="open"&&i.bill&&BILLASK(i)).map(i=>[i.k,G.bills.some(b=>b.id==i.bill)]))`))) { n++; if (!live) bad.push([sd, q, k]); } } }
  assert.deepEqual(bad, []); assert.ok(n >= 20, n + " cards read");
});
