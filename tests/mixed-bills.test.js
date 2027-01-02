"use strict";
// A bill whose provisions pull against each other is judged by its parts, not by their sum (docs/research/mixed-bills.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load"), load = previewLoader();
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const start = (st, pt, sd) => { const g = load(); g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"Mx QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){};
  globalThis.MXP=t=>{const r=parse(t,h0(),false);if(!r.P.length||r.bad.length)throw Error(t);return r.P};
  globalThis.MXV=P=>{const x=bv(mkB("Mx",P,{id:0,p:G.me.p},h0(),900001),P);return members(pch()).filter(m=>!m.P).map(m=>{const out=[],v=V(m,x,out);return{p:m.p,v,s:out.filter(o=>o[0]=="split").map(o=>o[1])[0]||0}})};
  globalThis.MXN=t=>{const L=MXV(MXP(t));return{D:L.filter(m=>m.p=="D"&&m.v>0).length,R:L.filter(m=>m.p=="R"&&m.v>0).length,n:L.length,split:L.filter(m=>m.s).length,up:L.filter(m=>m.s>0).length}}`); return g; };
const CUT = "Cut the corporate tax by 1 point.", RISE = "Raise the income tax by 0.5 points.";

test("bills whose provisions pull the same way carry no split term at all", () => {
  const g = start("FL", "D", 3);
  for (const t of ["Raise the minimum wage by $1.", "Spend $20 million on public schools.", CUT, "Cut the corporate tax by 1 point. Cut the sales tax by 0.1 points.", "Spend $20 million on public schools. Raise the minimum wage by $1."])
    assert.equal(J(g, `MXN(${JSON.stringify(t)})`).split, 0, t);
  assert.ok(J(g, `starterIdeas().length`) >= 3); assert.equal(J(g, `starterIdeas().filter(x=>MXV(MXP(x.text)).some(m=>m.s)).length`), 0, "suggested first bills are untouched");
});
test("the split term only ever costs support, and more of it when the opposed parts are bigger", () => {
  const g = start("PA", "D", 3);
  const r = J(g, `[.1,1].map(d=>MXV(MXP("Cut the corporate tax by 1 point. Raise the income tax by "+d+" points.")).map(m=>m.s))`);
  assert.ok(r[0].every(x => x <= 0) && r[1].every(x => x <= 0)); assert.ok(r[1].some(x => x < -.1));
  const sum = a => a.reduce((x, y) => x + y, 0); assert.ok(sum(r[1]) < sum(r[0]) * 1.5, "a bigger opposing part costs more: " + sum(r[0]) + " " + sum(r[1]));
});
test("adding an income tax rise to a corporate tax cut no longer wins votes (Florida, seed 8: 71 Yeas became 96)", () => {
  const g = start("FL", "D", 8), cut = J(g, `MXN(${JSON.stringify(CUT)})`), both = J(g, `MXV(MXP(${JSON.stringify(CUT)}).concat([{t:"tax",k:"inc",d:.5,dl:0,sup:"full"}]))`);
  const y = both.filter(m => m.v > 0).length; assert.ok(cut.D + cut.R > cut.n / 2, "the cut passes on its own"); assert.ok(y <= cut.D + cut.R, `alone ${cut.D + cut.R}, with the tax ${y}`);
});
test("a real compromise still passes, with votes from both parties, where each half alone is a one-party bill", () => {
  for (const [st, pt, sd] of [["OH", "D", 3], ["PA", "R", 11], ["CA", "D", 3]]) {
    const g = start(st, pt, sd), wage = "Raise the minimum wage by $1.", cut = "Cut the corporate tax by 0.5 points.", tax = st === "OH" ? "Cut the sales tax by 0.1 points." : cut, left = st === "OH" ? "Spend $20 million on public schools." : wage;
    const a = J(g, `MXN(${JSON.stringify(left)})`), b = J(g, `MXN(${JSON.stringify(tax)})`), c = J(g, `MXN(${JSON.stringify(left + " " + tax)})`);
    assert.ok(c.D + c.R > c.n / 2, `${st}: the compromise has a majority ${JSON.stringify(c)}`);
    assert.ok(c.R > a.R, `${st}: Republicans who oppose the first half alone come over: ${a.R} to ${c.R}`); assert.ok(c.D > b.D, `${st}: and Democrats who oppose the second: ${b.D} to ${c.D}`);
  }
});
test("a member who objects to the pairing says so, and names the part they dislike", () => {
  const g = start("FL", "D", 8);
  const r = J(g, `(()=>{const P=MXP(${JSON.stringify(CUT)}).concat([{t:"tax",k:"inc",d:.5,dl:0,sup:"full"}]),b=mkB("Mx",P,{id:0,p:G.me.p},h0(),900001);b.ver={};b.ch=pch();
    const L=members(pch()).filter(m=>!m.P).map(m=>({p:m.p,i:m.ideo,o:objOf(m,b,P)})).filter(x=>x.o.key=="split");return{n:L.length,R:(L.find(x=>x.i>.5)||{o:{}}).o.txt,D:(L.find(x=>x.i<-.5)||{o:{}}).o.txt}})()`);
  assert.ok(r.n > 5, "many object to the pairing: " + r.n); assert.match(r.R, /something in this bill for me, but .*raise income tax/i); assert.match(r.D, /something in this bill for me, but .*cut corporate tax/i);
});

test("the count says in plain words which part loses votes, and the number is what taking it out would do", () => {
  const g = start("FL", "D", 8);
  const r = J(g, `(()=>{const P=MXP(${JSON.stringify(CUT)}).concat([{t:"tax",k:"inc",d:.5,dl:0,sup:"full"}]),b=mkB("Mx",P,{id:0,p:G.me.p},h0(),900001);b.ver={};const ch=pch(),before=saveText(),L=splitNote(b,ch,P),h=splitNoteH(b,ch,P),same=saveText()===before;
    const y=Q=>new Set(members(ch).filter(m=>!m.P&&V(m,bv(b,Q))>0).map(m=>m.id)),a=y(P),c=y([P[0]]);return{L,h,same,lost:[...c].filter(i=>!a.has(i)).length,net:c.size-a.size,clean:splitNoteH(b,ch,[P[0]]),pair:splitNoteH(b,ch,MXP("Spend $20 million on public schools. Raise the minimum wage by $1."))}})()`);
  const tax = r.L.find(x => /raise income tax/i.test(x.d)); assert.ok(tax, JSON.stringify(r.L)); assert.equal(tax.lost, r.lost); assert.equal(tax.lost - tax.kept, r.net); assert.ok(tax.lost > 5);
  assert.ok(r.net > 0); assert.match(r.h, /<b>One part of this bill is costing it votes: raise income tax by 0.5 points\.<\/b>/); assert.match(r.h, new RegExp("Raise income tax by 0.5 points:</b> " + tax.lost + " members would switch to Yea without it, and " + tax.kept + " member"));
  assert.equal(r.same, true, "reading it changes nothing"); assert.equal(r.clean, ""); assert.equal(r.pair, "", "nothing to explain when the parts agree");
});
test("the drafting desk shows the explanation before the bill is filed", () => {
  const g = start("PA", "D", 3);
  g.run(`TTL="";TXT=${JSON.stringify(CUT + " " + RISE)};DR=null;an()`); assert.equal((g.run("rD()+rDside()").match(/splitnote/g) || []).length, 1, "said once, with the vote count");
  g.run(`TXT=${JSON.stringify(CUT)};DR=null;an()`); assert.doesNotMatch(g.run("rD()+rDside()"), /splitnote/);
});

// Brookings, Vital Statistics on Congress, Table 8-4 (party unity, 1993 to 2022, by party and chamber), opened 2026-12-28: 81 to 99 percent.
test("party unity on votes that split the parties stays inside the real range", () => {
  const g = start("OH", "D", 7); g.run(`globalThis.MXU=[0,0];const cv0=chamberVote;chamberVote=function(b,ch,P,k,n){const r=cv0(b,ch,P,k,n);if(k==="passage"||k==="suspension"){const c={D:[0,0],R:[0,0]};for(const m of r.M)if(c[m.p]&&(m.v===0||m.v===1))c[m.p][m.v]++;
    if((c.D[1]>c.D[0])!==(c.R[1]>c.R[0]))for(const p of ["D","R"]){MXU[0]+=Math.max(...c[p]);MXU[1]+=c[p][0]+c[p][1]}}return r}`);
  for (let q = 0; q < 10; q++) g.run("tick();G.en&&(G.en.seen=1);G.mm=[]");
  const [w, n] = J(g, "MXU"); assert.ok(n > 2000, "votes seen: " + n); assert.ok(w / n >= .81 && w / n <= .99, (100 * w / n).toFixed(1));
});

test("the heading over the count matches the numbers under it, in every kind of trade", () => {
  const seen = {}, T = ["Cut the sales tax by 0.1 points. Spend $20 million on public schools.", "Raise the minimum wage by $1. Cut the sales tax by 0.5 points.", "Cut the sales tax by 1 point. Raise the minimum wage by $3.", "Cut the sales tax by 0.5 points. Raise the property tax by 0.2 points.", CUT + " " + RISE, "Cut the corporate tax by 0.5 points. Raise the sales tax by 0.5 points."];
  for (const [st, pt, sd] of [["OH", "D", 3], ["OH", "D", 12], ["PA", "D", 3], ["CA", "D", 3], ["FL", "D", 8]]) { const g = start(st, pt, sd);
    for (const r of J(g, `${JSON.stringify(T)}.map(t=>{let P;try{P=MXP(t)}catch(e){return null}const b=mkB("Mx",P,{id:0,p:G.me.p},h0(),900001);b.ver={};const n=Q=>members(pch()).filter(m=>!m.P&&V(m,bv(b,Q))>0).length,all=n(P);return{t,h:splitNoteH(b,pch(),P),net:P.map((_,i)=>n(P.filter((q,j)=>j!=i))-all)}}).filter(x=>x&&x.h)`)) {
      const up = r.net.filter(x => x > 0).length, k = up === 1 ? "one" : up ? "both" : r.net.every(x => x < 0) ? "holds" : "even"; seen[k] = (seen[k] || 0) + 1;
      assert.match(r.h, { one: /<b>One part of this bill is costing it votes: /, both: /and each costs it votes\.<\/b>/, holds: /<b>This trade is holding the bill together/, even: /would not gain votes\.<\/b>/ }[k], st + " " + r.t + " " + r.net);
      if (k === "holds" || k === "even") assert.doesNotMatch(r.h, /cost(s|ing)? it votes|costs votes|Taking it out gains/); } }
  assert.ok(seen.holds && seen.one, "a winning trade and a losing part were both seen: " + JSON.stringify(seen));
});
