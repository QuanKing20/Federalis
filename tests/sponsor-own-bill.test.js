"use strict";
// A sponsor supports the bill they filed; only a changed text can turn them against it.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load"), load = previewLoader();
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const start = (st, pt, sd) => { const g = load(); g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"Own QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}`); return g; };
test("every member votes for the bill they filed, as filed (Ohio 12, Pennsylvania 7, Texas 3)", () => {
  let n = 0;
  for (const [st, pt, sd] of [["OH", "D", 12], ["PA", "R", 7], ["TX", "R", 3]]) {
    const g = start(st, pt, sd);
    for (let q = 0; q < 4; q++) { g.run("tick();G.en&&(G.en.seen=1);G.mm=[]");
      const r = J(g, `G.bills.filter(b=>b.sp.id&&!b.am&&!b.cdeal).map(b=>{const m=who(b.sp.id);return m&&!m.P?[b.t,m.p,V(m,bv(b,b.ver[b.ch]||b.p)),V(m,b)]:null}).filter(Boolean)`);
      n += r.length; assert.deepEqual(r.filter(x => x[2] <= 0 || x[3] <= 0), [], `${st} quarter ${q + 1}`); } }
  assert.ok(n > 60, "bills looked at: " + n);
});
test("a changed text can turn the sponsor, and the player and other members are untouched", () => {
  const g = start("OH", "D", 12);
  const r = J(g, `(()=>{const m=members(pch()).filter(x=>!x.P&&x.p=="R").sort((a,b)=>b.ideo-a.ideo)[0],P=parse("Raise the income tax by 0.5 points. Raise the minimum wage to $15 an hour.",h0(),false).P,b=mkB("Odd Act",P,{id:m.id,p:"R"},h0(),G.bid++);fileBill(b,pch(),false);
    const o=[],filed=V(m,bv(b,b.p),o),tried=V(m,bv({...b,ver:{[b.ch]:b.p}},P.concat([{t:"tax",k:"sal",d:.5,dl:0,sup:"full"}])));b.am=1;const amended=V(m,bv(b,b.p));b.am=0;
    const other=members(pch()).find(x=>!x.P&&x.id!==m.id),oo=[];V(other,bv(b,b.p),oo);return{filed,tried,amended,why:(o.find(x=>x[0]=="own")||[])[2],other:oo.some(x=>x[0]=="own")}})()`);
  assert.ok(r.filed > .499); /* the floor is .5, reached by a sum */ assert.match(r.why, /still the bill they filed/); assert.ok(r.amended < 0, "amended: " + r.amended); assert.ok(r.tried < 0, "tried out: " + r.tried); assert.equal(r.other, false);
});
