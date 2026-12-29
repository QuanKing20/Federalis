"use strict";
// Somebody new who takes a seat keeps two dates: when they first won any office, and when they took this seat. A term limit counts from the second.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const J = (run, c) => JSON.parse(run("JSON.stringify(" + c + ")")), next = run => run("G.inbox=[];if(G.en)enClose();tick(1);G.mm=[]");
const start = (st, sd) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"R",sd:${sd},ix:40,se:"comp",nm:"Dana Whitfield",age:40,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0`); return run; };
test("over ten years in Ohio, everybody who joined a chamber has both dates, and nobody is term-limited out before eight years there", () => {
  let joined = 0, limited = 0;
  for (const sd of [2, 3]) {
    const run = start("OH", sd), first = new Set(J(run, "CHALL.flatMap(members).map(m=>m.id)")), took = new Map();
    for (let i = 0; i < 40; i++) {
      next(run);
      const year = 2027 + Math.floor(run("G.n.q") / 4);
      for (const m of J(run, "CHALL.flatMap(c=>members(c).filter(m=>!m.P).map(m=>({id:m.id,c,fw:m.fw??null,mv:m.mv??null})))")) {
        if (first.has(m.id)) continue; // in office before the career began: their earlier terms here count too
        assert.ok(m.fw !== null && m.mv !== null, `${m.id} in ${m.c} has fw ${m.fw}, mv ${m.mv}`); assert.ok(m.fw <= m.mv);
        if (!took.has(m.id + m.c)) { took.set(m.id + m.c, year); joined++; }
      }
      for (const m of J(run, `Object.values(G.pool).filter(m=>m.out&&m.out.q===G.n.q&&(m.car||[]).some(e=>/^Term-limited/.test(e.t))).map(m=>({id:m.id,c:m.lv}))`)) {
        const y = took.get(m.id + m.c); if (y === undefined) continue;
        limited++; assert.ok(year - y >= 8, `${m.id} left the ${m.c} at a limit after ${year - y} years`);
      }
    }
  }
  assert.ok(joined > 200, joined + " joined"); assert.ok(limited > 0, limited + " newcomers reached the limit");
});
test("the record opens with local office for somebody who had one, and the years printed for a seat are the years in that seat", () => {
  const run = start("OH", 2);
  const r = J(run, `(()=>{G.n.q=15;const L=members("SH"),i=L.findIndex(m=>!m.P),old=L[i],n=heir(old,"SH");n.yrs=5;n.fw=careerYear()-5;L[i]=n;IX=null;G.n.q=23;n.yrs=7;return{car:careerOf(n).map(x=>x[1]),here:servedHere(n),all:servedYrs(n,1),say:servedMem(n),limit:tlYears(n,"SH"),old:old.nm}})()`);
  assert.ok(r.car.includes("First won local office"), r.car.join(" | ")); assert.ok(r.car.includes(`Took the State House seat ${r.old} left`), r.car.join(" | "));
  assert.ok(!r.car.some(x => /^First elected/.test(x))); assert.equal(r.here, 2); assert.equal(r.all, 7); assert.equal(r.say, "a 2-year member"); assert.equal(r.limit, 2);
});
test("a career saved without the dates gets them back when it is opened, and one that has them is left alone", () => {
  const run = start("OH", 2); for (let i = 0; i < 34; i++) next(run);
  // older saves lack the date only for members still in the seat they were put into: any later move or comeback wrote one
  const want = J(run, "CHALL.flatMap(c=>members(c).filter(m=>!m.P).map(m=>({id:m.id,c,mv:m.mv??null,took:(m.car||[]).length===1&&/^(Took the|Elected to a new)/.test(m.car[0].t)})))");
  run("globalThis.T0=saveText();loadText(T0)"); assert.deepEqual(J(run, "CHALL.flatMap(c=>members(c).filter(m=>!m.P).map(m=>m.mv??null))"), want.map(m => m.mv), "nothing changes in a career that has the dates");
  run(`for(const m of CHALL.flatMap(members))if((m.car||[]).length===1&&/^(Took the|Elected to a new)/.test(m.car[0].t)){delete m.mv;delete m.fw;m.car.shift()}globalThis.T1=saveText();globalThis.OKL=loadText(T1)`); assert.equal(run("OKL"), true);
  const got = new Map(J(run, "CHALL.flatMap(members).filter(m=>!m.P).map(m=>[m.id,m.mv??null])")), lost = want.filter(m => m.took), kept = want.filter(m => m.mv === null);
  assert.ok(lost.length > 10, lost.length + " lost their date"); assert.ok(kept.length > 100); for (const m of kept) assert.equal(got.get(m.id), null, "in office before the career began");
  const right = lost.filter(m => got.get(m.id) === m.mv).length, near = lost.filter(m => got.get(m.id) !== null && Math.abs(got.get(m.id) - m.mv) <= 2).length;
  assert.equal(near, lost.length); assert.ok(right / lost.length > .8, right + " of " + lost.length + " exact");
});
test("every career starts below the line that newcomers are counted from, in small and large legislatures, one house or two", () => {
  for (const [st, how] of [["OH", "office"], ["NE", "office"], ["NH", "citizen"], ["GA", "citizen"], ["MN", "organizer"], ["AK", "office"]]) {
    const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:4,ix:0,se:"comp",nm:"Dana Whitfield",age:40,bg:"teacher",pri:["edu","hlt"],start:"${how}"});G.intro=0`);
    const [pid, lo] = J(run, "[G.pid,firstNew()]"); assert.ok(pid <= lo && pid >= lo - 12, `${st} ${how}: first new id ${pid}, line ${lo}`);
  }
});
test("a member from the start who later won another seat does not make the rest look like newcomers", () => {
  const run = start("OH", 2), first = J(run, "CHALL.flatMap(members).filter(m=>!m.P).map(m=>m.id)"); for (let i = 0; i < 20; i++) next(run);
  run(`{const m=members("USH").find(m=>m.id===${first.find(i => i >= 1000 && i < 1020)})||members("USH").find(m=>m.id>=1000&&m.id<1100);m.mv=2028;m.car=[{q:7,t:"Elected to the U.S. House"}]}`);
  const c = "CHALL.flatMap(members).filter(m=>!m.P).map(m=>[m.id,m.mv??null,m.fw??null,tlYears(m,chOf(m))])", before = J(run, c);
  run("loadText(saveText())"); const now = new Map(J(run, c).map(x => [x[0], x])), old = before.filter(x => first.includes(x[0]));
  assert.ok(old.length > 200, old.length + " members from the start"); for (const x of old) assert.deepEqual(now.get(x[0]), x);
});
