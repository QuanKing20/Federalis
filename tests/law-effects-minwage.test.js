"use strict";
// What a higher minimum wage does to jobs, pay at the bottom and poverty, against published estimates (docs/research/law-effects.md).
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("OH", "D", 42);
// The same state stepped twice, with and without the raise; everything else is identical.
const raise = (st, d, q = 12) => g.run(`(()=>{const f=x=>{const s=JSON.parse(JSON.stringify(G.S[__qaData.st]));if(x)enact(s,{t:"X",p:[{t:"mw",d:x,dl:0}]},"X",G.n.q);for(let q=1;q<=__qaData.q;q++){sched(s,G.n.q+q);stepS(s,{})}return s},a=f(0),b=f(__qaData.d);
 return{mw:a.mw,bite:b.mw/(b.w*1000/2080*.8),u:b.u-a.u,pov:b.pov-a.pov,pov0:a.pov,low:100*(b.ec.hh[0].disp/a.ec.hh[0].disp-1),top:100*(b.ec.hh[4].disp/a.ec.hh[4].disp-1),hos:100*(b.ec.ind[7].e/a.ec.ind[7].e-1)}})()`, { st, d, q });
test("an ordinary raise lifts the poorest fifth and lowers poverty, inside the published range", () => {
  for (const [st, d] of [["OH", 3], ["PA", 3], ["AL", 3], ["TX", 5], ["NY", 3], ["CA", 3]]) {
    const r = raise(st, d), el = (r.pov / r.pov0) / (d / r.mw), t = `${st} +$${d}: ${JSON.stringify(r)}`;
    assert.ok(r.low > .3, "the lowest fifth gains: " + t); assert.ok(r.top < r.low, "the top fifth gains less: " + t);
    // Dube (2019): long-run elasticity of the poverty rate -0.22 to -0.46; CBO's $15 option implies about -0.02. The game stays between them.
    assert.ok(el < -.015 && el > -.46, `poverty elasticity ${el.toFixed(3)}: ` + t);
  }
});
test("job losses are small for an ordinary raise and grow once the floor nears typical pay", () => {
  const pa = raise("PA", 7.75); // CBO, $15 from $7.25: about 0.9% of jobs, with a two-thirds chance between none and about 1.7%
  assert.ok(pa.u > .15 && pa.u < 1.1, "a $15 floor from $7.25: " + JSON.stringify(pa));
  const small = raise("FL", 1), big = raise("FL", 8); // Cengiz and others (2019): ordinary raises leave the number of low-wage jobs about unchanged
  assert.ok(raise("AL", 1).u < .1 && raise("TX", 1).u < .1, "a floor few people are paid costs almost no jobs");
  assert.ok(big.u / 8 > 1.25 * small.u, "each further dollar costs more jobs than the first: " + JSON.stringify([small, big]));
  assert.ok(big.u > 1.2, "a floor close to the typical wage costs many jobs: " + big.u); assert.ok(big.hos < -4, "restaurants and hotels shrink first: " + big.hos);
});
test("a floor close to the typical wage stops helping the poor as a group", () => {
  const a = raise("FL", 3), b = raise("FL", 12); assert.ok(b.pov / 12 > a.pov / 3, "poverty relief per dollar fades: " + JSON.stringify([a, b]));
});
test("a state that never touches its floor gains and loses nothing, and an older save starts counting from the floor it has", () => {
  const r = g.run(`(()=>{const s=JSON.parse(JSON.stringify(G.S.FL));for(let i=0;i<20;i++)stepS(s,{});const idle=mwGain(s);s.mw+=2;const up=mwGain(s);delete s.ec.mw0;const c=JSON.parse(JSON.stringify(s));stepS(c,{});return{idle,up,mw0:c.ec.mw0,mw:s.mw,after:mwGain(c)}})()`);
  assert.equal(r.idle, 0); assert.ok(r.up > .03, "a $2 raise registers: " + r.up); assert.equal(r.mw0, r.mw); assert.equal(r.after, 0);
});
