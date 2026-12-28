"use strict";
// State supreme court retirement and term rules, verified against official state sources on 2026-12-27.
// Source links and exact provisions are recorded in docs/research/state-supreme-courts.md.
// Retirement codes: a number is the mandatory retirement age; [age, 1] lets a justice finish the term in which
// the age is reached; "life" is Rhode Island's good-behavior tenure; 0 means no mandatory retirement age.
// Term lengths are the fixed terms in CTSEL; term 0 means no fixed term (MA, NH, RI).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");
function load() { const run=runtime(ROOT); run("render=()=>{};startFresh()"); return {run}; }
const mk = (st, pt, sd) => {
  const g = load();
  g.run(`newGame(${JSON.stringify({ st, pt, sd, nm: "QA", start: "office", age: 50 })});G.intro=0;MN.on=0;`);
  g.run(`lbills=function(){};scandal=function(){};G.bills=[];render=function(){};`);
  g.run(`(()=>{const w={nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1};setExec('gov',w,"defeated");G.off=1})()`);
  return g;
};
const setAge = (g, age) => g.run(`(()=>{const m=who(G.ct.sc.S[0]);m.birthYear=2027-${age};G.ct.vac=[];G.ex.nom=[];})()`);
const bench = g => g.run(`(()=>{const _r=rnd;rnd=()=>0.5;try{ctBench()}finally{rnd=_r}})()`);
const EXPECTED = {
  AL: { r: [70, 1], t: 6 }, AK: { r: 70, t: 10 }, AZ: { r: 70, t: 6 }, AR: { r: 0, t: 8 },
  CA: { r: 0, t: 12 }, CO: { r: 72, t: 10 }, CT: { r: 70, t: 8 }, DE: { r: 0, t: 12 },
  FL: { r: 75, t: 6 }, GA: { r: 75, t: 6 }, HI: { r: 70, t: 10 }, ID: { r: 0, t: 6 },
  IL: { r: 0, t: 10 }, IN: { r: 75, t: 10 }, IA: { r: 78, t: 8 }, KS: { r: [75, 1], t: 6 },
  KY: { r: 0, t: 8 }, LA: { r: [70, 1], t: 10 }, ME: { r: 0, t: 7 }, MD: { r: 70, t: 10 },
  MA: { r: 70, t: 0 }, MI: { r: [70, 1], t: 8 }, MN: { r: 70, t: 6 }, MS: { r: 0, t: 8 },
  MO: { r: 70, t: 12 }, MT: { r: 0, t: 8 }, NE: { r: 0, t: 6 }, NV: { r: 0, t: 6 },
  NH: { r: 70, t: 0 }, NJ: { r: 70, t: 7 }, NM: { r: 0, t: 8 }, NY: { r: 70, t: 14 },
  NC: { r: 76, t: 8 }, ND: { r: 0, t: 10 }, OH: { r: [70, 1], t: 6 }, OK: { r: 0, t: 6 },
  OR: { r: 75, t: 6 }, PA: { r: 75, t: 10 }, RI: { r: "life", t: 0 }, SC: { r: 74, t: 10 },
  SD: { r: 70, t: 8 }, TN: { r: 0, t: 8 }, TX: { r: [75, 1], t: 6 }, UT: { r: 75, t: 10 },
  VT: { r: 90, t: 6 }, VA: { r: 73, t: 12 }, WA: { r: 75, t: 6 }, WV: { r: 0, t: 12 },
  WI: { r: 0, t: 10 }, WY: { r: 70, t: 8 }
};
test("CTRET and CTSEL cover all 50 states with the verified retirement and term rules", () => {
  const g = mk("OH", "D", 24);
  const ret = JSON.parse(g.run("JSON.stringify(CTRET)"));
  const sel = JSON.parse(g.run("JSON.stringify(CTSEL)"));
  assert.deepEqual(Object.keys(ret).sort(), Object.keys(EXPECTED).sort(), "retirement table covers exactly 50 states");
  assert.deepEqual(Object.keys(sel).sort(), Object.keys(EXPECTED).sort(), "selection table covers exactly 50 states");
  for (const [st, want] of Object.entries(EXPECTED)) {
    assert.deepEqual(ret[st], want.r, `${st}: retirement rule`);
    assert.equal(sel[st][2], want.t, `${st}: term length`);
  }
  assert.match(g.run("ctSelText()"), /Justices must retire at 70, though they may finish the term/);
  const nj = mk("NJ", "D", 24).run("ctSelText()");
  assert.match(nj, /governor nominates and the .* confirms/);
  assert.match(nj, /initial 7-year term/, "NJ: initial term is seven years");
  assert.match(nj, /upon reappointment.*during good behavior/, "NJ: reappointed justices have tenure");
  assert.match(nj, /must retire at 70/, "NJ: retirement age 70");
  assert.match(mk("CA", "D", 24).run("ctSelText()"), /There is no mandatory retirement age/, "CA: no mandatory retirement age");
  assert.match(mk("NC", "D", 24).run("ctSelText()"), /must retire at 76/, "NC: current statutory age is 76");
  assert.match(mk("IA", "D", 24).run("ctSelText()"), /must retire at 78/, "IA: current age is 78");
  assert.match(mk("SC", "D", 24).run("ctSelText()"), /must retire at 74/, "SC: current age is 74");
});
for (const [st, want] of Object.entries(EXPECTED)) {
  const r = want.r;
  const label = r === "life" ? "has life tenure and no mandatory retirement age" : Array.isArray(r) ? `may finish the term at ${r[0]}, then retires` : typeof r === "number" && r > 0 ? `retires at ${r}` : "has no mandatory retirement age";
  test(`${st}: ${label}`, () => {
    const g = mk(st, "D", 24);
    const id0 = g.run("G.ct.sc.S[0]");
    const txt = g.run("ctSelText()");
    if (st === "RI") { assert.match(txt, /hold the seat for life/); assert.ok(!/mandatory retirement/.test(txt), "RI: text does not claim mandatory retirement"); }
    else if (Array.isArray(r)) {
      assert.match(txt, new RegExp(`retire at ${r[0]}`), `${st}: selection text states retirement age ${r[0]}`);
      assert.match(txt, /finish the term/, `${st}: selection text states the finish-term rule`);
    } else if (typeof r === "number" && r > 0) {
      assert.match(txt, new RegExp(`(?:must retire at|mandatory retirement age of) ${r}`), `${st}: selection text states retirement age ${r}`);
    } else assert.match(txt, /There is no mandatory retirement age/, `${st}: selection text states no mandatory age`);
    if (r === "life") {
      setAge(g, 95); bench(g);
      assert.equal(g.run("G.ct.sc.S[0]"), id0, `${st}: a 95-year-old justice keeps the seat`);
      assert.ok(!g.run("G.news.some(n=>/retires/.test(n.h))"), `${st}: no forced retirement news`);
      return;
    }
    if (r === 0) {
      setAge(g, 72); bench(g);
      assert.equal(g.run("G.ct.sc.S[0]"), id0, `${st}: age 72 is not a mandatory retirement age`);
      setAge(g, 85); bench(g);
      assert.equal(g.run("G.ct.sc.S[0]"), id0, `${st}: an 85-year-old justice keeps the seat`);
      assert.ok(!g.run("G.news.some(n=>/retires/.test(n.h))"), `${st}: no forced retirement news`);
      return;
    }
    const age = Array.isArray(r) ? r[0] : r;
    setAge(g, age - 1); bench(g);
    assert.equal(g.run("G.ct.sc.S[0]"), id0, `${st}: a ${age - 1}-year-old justice keeps the seat`);
    setAge(g, age);
    if (Array.isArray(r)) {
      g.run("who(G.ct.sc.S[0]).te=G.n.q+4"); bench(g);
      assert.equal(g.run("G.ct.sc.S[0]"), id0, `${st}: a ${age}-year-old justice may finish the current term`);
      assert.ok(!g.run("G.news.some(n=>/retires/.test(n.h))"), `${st}: no retirement news while the term runs`);
      g.run("who(G.ct.sc.S[0]).te=G.n.q");
    }
    bench(g);
    assert.equal(g.run("G.ct.sc.S[0]"), null, `${st}: seat is vacant at ${age}`);
    assert.ok(g.run(`G.news.some(n=>/retires/.test(n.h)&&/at ${age}/.test(n.b))`), `${st}: news says the justice retires at ${age}`);
  });
}

test("Arkansas's text says what the age-70 rule does: benefits can be lost, nobody is forced out", () => {
  const g = load();
  g.run(`newGame(${JSON.stringify({ st: "AR", pt: "D", sd: 5, nm: "QA", start: "office", age: 50 })});G.intro=0;MN.on=0;`);
  const t = g.run("ctSelText()");
  assert.match(t, /no mandatory retirement age/);
  assert.match(t, /lose their judicial retirement benefits/);
  assert.match(t, /service credit can finish the term/);
  const k = load();
  k.run(`newGame(${JSON.stringify({ st: "CA", pt: "D", sd: 5, nm: "QA", start: "office", age: 50 })});G.intro=0;MN.on=0;`);
  assert.doesNotMatch(k.run("ctSelText()"), /lose their judicial retirement benefits/);
});
