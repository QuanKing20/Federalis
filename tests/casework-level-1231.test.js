"use strict";
// People ask an office about what it can press: a member of Congress about federal agencies, a state legislator about state ones (docs/research/casework.md). And a card about a bill closes when the bill leaves the player's chamber.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const cases = (run, l) => J(run, `(()=>{const o=[];for(let n=0;n<6;n++)for(const a of G.ex.ag["${l}"].filter(a=>CON_ISS[a.iss]&&a.id!="com"&&a.id!="jus")){a.bk=n%2?0:9;const s=STY.con.mk("${l}",a),c=who(s.cast.c.id);o.push({ag:a.iss,job:c.job,t:STY.con.title(s),y:s.why||"",b:STY.con.ask(s).body})}return o})()`);
const STATE = /driveway|road-access|rent-assistance|student-aid hearing|coverage renewal|workers’ compensation|State Department/, FED = /Medicare|HealthCare\.gov|airline|fair-housing|student-loan|unpaid-wage/;
test("a federal office hears of federal matters, a state office of state ones", () => {
  const { run } = newGame("OH", "D", 20);
  const F = cases(run, "F"), S = cases(run, "S"); assert.ok(F.length >= 30 && S.length >= 30);
  for (const c of F) { assert.match(c.b, FED); assert.doesNotMatch(c.b + c.t, STATE); assert.doesNotMatch(c.b, /undefined/); if (c.ag == "edu") assert.doesNotMatch(c.job, /farmer|grower|machinist/) }
  for (const c of S) { assert.doesNotMatch(c.b + c.t, FED); assert.match(c.b, STATE) }
  assert.ok(new Set(S.map(c => c.b.replace(/.*? on [^.]*\. /, "").replace(/State Department of \w+( and Human Services)?/, "").slice(0, 40))).size >= 4, "cases without a backlog are not all told in the same words");
});
test("a letter an office took up is about its own government too", () => {
  for (const fed of [0, 1]) { const { run } = newGame("OH", "D", 21);
    const W = J(run, `(()=>{${fed ? 'G.leg=G.leg.filter(m=>!m.P);G.USH[0]=G.me;G.off=4;IX=null;' : ""}const o=[];for(const iss of ["hou","wel","edu","hlt","inf"])for(let k=0;k<4;k++){const c={id:90000+k*7+o.length,nm:"Test Person",job:"farmer",town:"Testville",iss,mood:0,cs:{q:G.n.q-1}};G.con=[c];caseTick();o.push(c.cs?c.cs.w:G.inbox.filter(i=>i.k=="con"&&i.sub=="res").slice(-1)[0].body)}return o})()`).join(" | ");
    fed ? assert.doesNotMatch(W, /pothole|bridge-closure|school transfer|landlord dispute|food-assistance|clinic/) : assert.doesNotMatch(W, /Medicare|airline|pilot|Social Security/) }
});
test("a request about a bill closes when the bill has left your chamber", () => {
  let n = 0; for (const [st, sd] of [["MI", 31], ["CA", 23], ["NY", 24], ["AZ", 32]]) { const { run } = newGame(st, "D", sd);
    const R = J(run, `(()=>{const o=[];for(let q=0;q<8;q++){if(G.en)enClose();G.mm=[];for(const i of G.inbox.filter(i=>i.st=="open"&&(i.k=="grp"||i.k=="vote"||i.k=="ask"&&i.sub=="trade"))){const b=G.bills.find(b=>b.id==i.bill);o.push(!!b&&["committee","calendar","conference"].includes(b.st)&&pch()==b.ch)}tick(1)}return o})()`);
    n += R.length; assert.ok(R.every(Boolean), `${st}: a card with dead answers is still open`) }
  assert.ok(n >= 10, "the careers met such cards: " + n);
});
