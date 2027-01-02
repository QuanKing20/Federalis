"use strict";
// What crime and housing laws do, against published estimates (docs/research/law-effects.md, "Crime, courts and prisons" and "Homes and rents").
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("OH", "D", 42);
// The same state stepped twice, with and without the law; everything else is identical. P is a list of provisions, J the state's justice record.
const law = (st, P, years = 10, pre = "") => g.run(`(()=>{const f=x=>{const s=JSON.parse(JSON.stringify(G.S["${st}"])),J=s.jx||jxInit(s);${pre};if(x)enact(s,{t:"X",p:${P}},"X",G.n.q);let mid;for(let q=1;q<=${years * 4};q++){sched(s,G.n.q+q);stepS(s,{});if(q==8)mid=JSON.parse(JSON.stringify(s))}
  const o=s=>({v:s.jx.O.v,p:s.jx.O.p,d:s.jx.O.d,inm:jsum(s.jx.inm),rr:s.jx.rr,rt:s.ec.hs.rt,st:s.ec.hs.st,bd:s.ec.hs.bd,h:s.h,u:s.u});return{mid:o(mid),end:o(s),s}},a=f(0),b=f(1),d=k=>{const r={};for(const c in a[k])r[c]=b[k][c]/a[k][c]-1;r.du=b[k].u-a[k].u;return r};return{mid:d("mid"),end:d("end"),rr:b.end.rr-a.end.rr,cap:rentGap(b.s)}})()`);
test("a tenth more police cuts violent crime about 3.4% and property crime about 1.7% (Chalfin and McCrary)", () => {
  for (const st of ["OH", "CA", "TX"]) { const r = law(st, "[{t:'jus',k:'police',d:.1*J.b0.p}]").end, t = st + JSON.stringify(r);
    assert.ok(r.v < -.025 && r.v > -.045, t); assert.ok(r.p < -.01 && r.p > -.027, t); }
});
test("each point of unemployment adds about 2% to property crime and about half a percent to violent crime (Raphael and Winter-Ebmer)", () => {
  const r = g.run(`(()=>{const f=x=>{const s=JSON.parse(JSON.stringify(G.S.OH)),J=s.jx||jxInit(s);s.jx.off=6;const u=s.jx.u0+x;for(let q=0;q<24;q++){s.u=u;jxStep(s,{})}return[s.jx.O.v,s.jx.O.p]},a=f(0),b=f(1);return[b[0]/a[0]-1,b[1]/a[1]-1]})()`);
  assert.ok(r[0] > .002 && r[0] < .012, "violent: " + r[0]); assert.ok(r[1] > .01 && r[1] < .05, "property: " + r[1]);
});
test("longer sentences fill prisons and barely move crime; the certainty of a hearing matters more (National Institute of Justice)", () => {
  const r = law("OH", "[{t:'sent',cat:'v',m:1.5}]").end; assert.ok(r.inm > .08, "more prisoners: " + r.inm); assert.ok(Math.abs(r.v) < .01, "violent crime: " + r.v);
});
test("money for the courts shortens the wait for trial, and a cut leaves lesser cases unheard instead of emptying the prisons", () => {
  const up = law("OH", "[{t:'jus',k:'courts',d:.2*J.b0.c}]"), dn = law("OH", "[{t:'jus',k:'courts',d:-.2*J.b0.c}]");
  assert.ok(up.end.inm < -.02 && up.end.inm > -.08, "fewer people waiting in jail: " + up.end.inm); assert.ok(Math.abs(dn.end.inm) < .1, "prisons do not empty: " + dn.end.inm);
  const w = g.run(`(()=>{const s=JSON.parse(JSON.stringify(G.S.OH)),J=s.jx||jxInit(s);enact(s,{t:"X",p:[{t:'jus',k:'courts',d:-.2*J.b0.c}]},"X",G.n.q);for(let q=1;q<=12;q++){sched(s,G.n.q+q);stepS(s,{})}return s.jx.hd})()`);
  assert.equal(w.v, 1, "violent cases are heard first"); assert.ok(w.d < .7, "drug cases wait: " + w.d);
});
test("ending arrests for marijuana removes about a fifth of drug cases and few prisoners; for all drugs, dealers stay in prison", () => {
  const m = law("OH", "[{t:'decrim',sub:'m'}]").end, a = law("OH", "[{t:'decrim',sub:'all'}]").end;
  assert.equal(g.run("JDM"), .22); assert.ok(m.d < -.1 && m.d > -.22, "drug cases: " + m.d); assert.ok(m.inm < 0 && m.inm > -.05, "prisoners: " + m.inm); assert.ok(a.inm > -.16, "prisoners, all drugs: " + a.inm); assert.ok(Math.abs(a.v) < .01, "no change in violent crime (Oregon): " + a.v);
});
test("a prison record starts from the measured 62% re-arrest rate, and doubled programs cut it by about 13 to 18 points", () => {
  assert.equal(g.run("jxInit(JSON.parse(JSON.stringify(G.S.OH))).rr0"), .62); const r = law("OH", "[{t:'jus',k:'rehab',d:J.b0.r}]"); assert.ok(r.rr < -.12 && r.rr > -.19, "points: " + r.rr);
});
const HOMES = "[{t:'housing',units:50000,cost:250000,len:16}]", RICH = "s.res=4000";
test("homes the state builds reach the market, displace some private building, and employ builders", () => {
  const r = law("OH", HOMES, 6, RICH); assert.ok(r.end.st > .002 && r.end.st < .0105, "1.1% more homes, less what private builders skip: " + r.end.st); assert.ok(r.end.rt < 0, "rents ease: " + r.end.rt);
  assert.ok(r.mid.du < -.1, "building work lowers unemployment while it lasts when the state has the money: " + r.mid.du);
});
test("a rent cap holds rents, not home prices alone; building falls and repeal gives most of the rent back", () => {
  const f = law("OH", "[{t:'rentcap',cap:0}]", 5).end; assert.ok(f.rt < -.08 && f.rt > -.2, "rents: " + f.rt); assert.ok(f.bd < -.2, "building: " + f.bd); assert.ok(f.h < -.02 && f.h > -.13, "home values fall less than rents: " + f.h);
  const loose = law("OH", "[{t:'rentcap',cap:10}]", 5).end; assert.ok(Math.abs(loose.rt) < .001 && Math.abs(loose.bd) < .01, "a cap above what the market charges does nothing: " + JSON.stringify(loose));
  const r = g.run(`(()=>{const s=JSON.parse(JSON.stringify(G.S.OH));enact(s,{t:"X",p:[{t:'rentcap',cap:0}]},"X",G.n.q);const L=s.laws[s.laws.length-1];for(let q=1;q<=12;q++){sched(s,G.n.q+q);stepS(s,{})}const a=s.ec.hs.rt,g0=s.rcg;repealLaw(s,L.id);return{up:s.ec.hs.rt-a,g0,left:s.rcg}})()`);
  assert.ok(r.g0 > .03 && Math.abs(r.up - .7 * r.g0) < 1e-6 && r.left === 0, JSON.stringify(r));
});
test("a career saved with a cap under the older rule still releases what it held back", () => {
  const r = g.run(`(()=>{const s=JSON.parse(JSON.stringify(G.S.OH));enact(s,{t:"X",p:[{t:'rentcap',cap:3}]},"X",G.n.q);sched(s,G.n.q+1);const L=s.laws[s.laws.length-1];stepS(s,{});s.rcp=.5;const h=s.h;repealLaw(s,L.id);return[s.h-h,s.rcp]})()`);
  assert.ok(r[0] >= .35 - 1e-9 && r[0] < .4, "price gap: " + r[0]); assert.equal(r[1], 0);
});
test("cases the courts cannot hear wait in a backlog, which grows, lowers convictions, survives a save and clears when money returns", () => {
  const r = JSON.parse(g.run(`JSON.stringify((()=>{const run=(m,n,s0)=>{const s=s0||JSON.parse(JSON.stringify(G.S.OH));s.jx||jxInit(s);if(m!=null)enact(s,{t:"X",p:[{t:'jus',k:'courts',d:m*s.jx.b0.c}]},"X",G.n.q);for(let q=1;q<=n;q++){sched(s,G.n.q+q);stepS(s,{})}return s},o=s=>{const J=s.jx;return[J.pend,J.bl,J.cr,J.pc.v,J.pc.p+J.pc.d]};
    const full=run(null,8),cut=run(-.3,8),more=run(.3,8);const kept=JSON.parse(JSON.stringify(cut));const a=run(null,4,JSON.parse(JSON.stringify(cut))),b=run(null,4,kept),back=run(.6,12,JSON.parse(JSON.stringify(cut)));return{full:o(full),cut:o(cut),more:o(more),a:o(a),b:o(b),back:o(back),J0:JCR}})())`));
  assert.ok(r.cut[0] > r.full[0] && r.cut[1] > .3, "a cut builds a backlog: " + JSON.stringify(r)); assert.ok(r.cut[2] < r.J0 - .02, "and lowers convictions");
  assert.equal(r.cut[3], 0, "no violent case waits"); assert.ok(Math.abs(r.cut[0] - r.cut[4]) < 1e-6, "the backlog is the cases that wait");
  assert.equal(r.more[1], 0, "with room to spare there is no backlog"); assert.equal(r.more[2], r.J0);
  assert.deepEqual(r.a, r.b); assert.ok(r.back[1] < r.cut[1], "money clears it");
});
