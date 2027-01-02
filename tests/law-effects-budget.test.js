// State taxes, payments, public jobs, business rules and clean power: size and direction against published findings (docs/research/law-effects.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("OH", "D", 42), run = g.run;
// The same state twice, with and without the law: the difference at each quarter asked for.
const diff = (st, P, qs) => JSON.parse(run(`(()=>{const T=__qaData,f=P=>{const s=JSON.parse(JSON.stringify(G.S[T.st])),o=[];if(P)enact(s,{t:"X",p:P},"X",G.n.q);for(let q=1;q<=Math.max(...T.qs);q++){sched(s,G.n.q+q);stepS(s,{});if(T.qs.includes(q))o.push({u:s.u,pov:s.pov,low:s.ec.hh[0].disp,top:s.ec.hh[4].disp})}return o},a=f(null),b=f(T.P);return JSON.stringify(b.map((x,i)=>({u:x.u-a[i].u,pov:x.pov-a[i].pov,low:100*(x.low/a[i].low-1),top:100*(x.top/a[i].top-1)})))})()`, { st, P, qs }));
const tax = d => [{ t: "tax", k: "inc", d, dl: 0 }];

test("a tax increase squeezes jobs a little at first and leaves no lasting mark", () => {
  // Gale, Krupkin and Rueben (2015): no stable link between state taxes and growth; the short squeeze follows ordinary spending multipliers
  for (const st of ["OH", "PA", "GA"]) { const [a, z] = diff(st, tax(1), [4, 32]); assert.ok(a.u > .03 && a.u < .3, st + JSON.stringify(a)); assert.ok(Math.abs(z.u) < .05, st + JSON.stringify(z)); const [c] = diff(st, tax(-1), [4]); assert.ok(c.u < -.03, st + JSON.stringify(c)); }
});
test("public jobs bought by a tax fade instead of lowering unemployment forever", () => {
  for (const st of ["OH", "GA"]) { const [a, z] = diff(st, [...tax(1), { t: "sp", k: "edu", d: 150, dl: 0 }], [8, 32]); assert.ok(a.u < -.05, st + JSON.stringify(a)); assert.ok(z.u > .6 * a.u, "most of it is gone after eight years: " + st + JSON.stringify([a, z])); }
});
test("changing the rules on business barely moves total jobs, and lighter rules cost the lowest paid something", () => {
  // Goldschlag and Tabarrok (2018); Levine, Toffel and Johnson (2012)
  for (const st of ["OH", "TX"]) { const [a] = diff(st, [{ t: "reg", d: -2, dl: 0 }], [16]); assert.ok(a.u < 0 && a.u > -.3, st + JSON.stringify(a)); }
  const r = run("(()=>{const s=JSON.parse(JSON.stringify(G.S.OH)),a=regHarm(s);s.reg-=2;const b=regHarm(s);delete s.ec.rg0;const c=JSON.parse(JSON.stringify(s));stepS(c,{});return[a,b,regHarm(c),c.ec.rg0===c.reg]})()");
  assert.equal(r[0], 0); assert.ok(r[1] > 0); assert.equal(r[2], 0, "an older career starts counting from the rules it has"); assert.equal(r[3], true);
});
test("a clean power law is mostly met by its date and costs customers a few percent, never lowers bills", () => {
  // Berkeley Lab (2024): states have generally met their targets; compliance costs average about 4% of bills and reach 11 to 12%
  const play = (law, sd) => { const w = newGame("OH", "D", sd).run; w("lbills=function(){};alAgenda=function(){}"); if (law) w("(()=>{const h=h0(),r=parse(__qaData,h);enact(h,{t:'X',p:r.P},'X',G.n.q)})()", law); w("for(let i=0;i<36;i++){G.mm=[];if(G.en)enClose();G.bills=[];tick(1)}"); return JSON.parse(w("JSON.stringify({cl:rpsShare(h0().en,{clean:1}),p:h0().en.p,co2:h0().en.co2,left:h0().en.rcc==null})")); };
  // One career swings from about 3% to 15% with fuel prices and plant dates, so the cost is judged over eight careers.
  // Four were too few (2026-12-31): seeds 42 to 57 average 4.7%, but 42, 43, 45 and 47 alone gave 1.9%. The limits are the same.
  const cut = [], ups = [42, 43, 44, 45, 46, 47, 48, 49].map(sd => { const a = play(undefined, sd), b = play("Require 40 percent clean electricity by 2035", sd);
    assert.ok(b.cl > 34, JSON.stringify(b)); assert.ok(b.cl > a.cl + 10, JSON.stringify([a, b])); assert.ok(b.co2 < a.co2, "less carbon in every career"); cut.push(b.co2 / a.co2); assert.equal(a.left, true); return b.p / a.p - 1; });
  // Carbon swings as much (6% to 44% less in 12 careers), so it is judged over the same careers.
  assert.ok(cut.reduce((x, y) => x + y) / cut.length < .9, "carbon left " + cut);
  const up = ups.reduce((x, y) => x + y) / ups.length; assert.ok(up > .02 && up < .12, "average price change " + ups);
});
