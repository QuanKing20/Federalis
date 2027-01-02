"use strict";
// A President is asked about a second term in the spring of the year before the vote (docs/research/presidential-reelection.md), and a disaster letter names one cost.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const pres = () => { const g = newGame("PA", "D", 11); g.run('render=function(){};MN.on=0;for(let i=0;i<12;i++){G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)}G.off=2;syncSeat();setExec("pres",G.me)'); return g; };
const step = g => g.run("G.mm=[];if(G.en)enClose();G.cap=4;tick(1)");
test("the question comes once, in the second quarter of the year before, and says how things stand", () => {
  const g = pres(), at = []; let card = null;
  for (let i = 0; i < 8 && J(g, "G.off") === 2; i++) { step(g); const c = J(g, `G.inbox.filter(i=>i.sub==="season"&&/second term/.test(i.t)&&!i.seen0).map(i=>{i.seen0=1;return{t:i.t,b:i.body,o:i.opts.map(o=>o.id),q:G.n.q,yr:G.camp.yr,now:seasonNowH(i)}})`); if (c.length) { at.push(c[0].q); card = card || c[0]; } }
  assert.equal(at.length, 1, "asked once: " + at); assert.equal(at[0] % 4, 1, "in spring"); assert.equal(card.yr, 2027 + Math.floor(at[0] / 4) + 1, "the year before");
  assert.match(card.t, /will you seek a second term\?/); assert.deepEqual(card.o, ["hq", "norun", "later"]); assert.doesNotMatch(card.b, /is an election year/); assert.match(card.now, /in the spring of the year before/); assert.doesNotMatch(card.now, /undefined|NaN/);
});
test("a President who says no in the spring leaves office after the election", () => {
  const g = pres(); let said = false; for (let i = 0; i < 13 && J(g, "G.off") === 2; i++) { step(g); if (!said) said = J(g, '(()=>{const it=G.inbox.find(i=>i.sub==="season"&&/second term/.test(i.t)&&i.st==="open");if(!it)return false;inboxAct(it.id,"norun");cdFile("none");return G.run==="none"})()'); }
  assert.ok(said, "asked"); assert.notEqual(J(g, "G.off"), 2); assert.ok(J(g, "G.prs&&!G.prs.P"));
});
test("the aid letter, the answers and the bill name the same cost, whatever happens to the state's income meanwhile", () => {
  const g = pres(); const r = J(g, `(()=>{G.inbox=[];exDisaster("CT","Flood",3.2);const it=G.inbox.find(i=>i.sub==="fda"),d=G.ex.dis.find(x=>x.id===it.did),a=moneyM(drfCost(d,1));G.S.CT.pop*=1.03;return{a,b:moneyM(drfCost(d,1)),body:it.body}})()`);
  assert.equal(r.a, r.b); assert.ok(r.body.includes(r.a), r.body);
});
test("the notes give the source", () => { const t = fs.readFileSync("docs/research/presidential-reelection.md", "utf8"); for (const u of ["April 4, 2011", "May 16, 2003", "ca.news.yahoo.com", "2026-12-30"]) assert.ok(t.includes(u), u); });
test("the review of a law is written in words a voter would use, and a housing bill's text says building rules", () => {
  const g = newGame("OH", "D", 8);
  const r = J(g, `(()=>{globalThis.aud={id:77,t:"School Act",q:G.n.q-6,vy:[],lg:{6:{du:-.2,dp:.1,dh:0,ev:{n:1,why:["4 other laws took effect in the same period"]}}}};G.snap.push(aud);const s=STY.audit.mk(aud),c=STY.audit.ask(s);return{t:c.t,b:c.body,o:c.opts.map(o=>o.l)}})()`);
  assert.equal(r.t, "A year and a half on: has “School Act” worked?");
  assert.equal(r.b, "Supporters of the law want to know what it has done. Since it took effect in Ohio, unemployment fell 0.2 points compared with the rest of the country, poverty rose 0.1 points compared with the rest of the country, and home prices moved as it did elsewhere.\nLimited evidence that the law is the reason: 4 other laws took effect in the same period.".replace("prices moved as it did", "prices moved as they did"));
  assert.match(J(g, `Dleg(BL.find(b=>b[0]==="Housing Supply Reform Act")[3](h0())[0],h0())`), /^loosen building and business rules by 2\.0 points$/);
  assert.match(J(g, `Dleg({t:"reg",d:-1},h0())`), /^loosen business regulation by 1\.0 point$/);
});
