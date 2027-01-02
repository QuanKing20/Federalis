"use strict";
// The years in office printed for a member are full years since they were sworn in, and printing them changes nothing the game ranks people by.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const start = sd => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:${sd},ix:-40,se:"comp",nm:"Dana Whitfield",age:40,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0`); return run; };
const J = (run, c) => JSON.parse(run("JSON.stringify(" + c + ")")), next = run => run("G.inbox=[];if(G.en)enClose();tick(1);G.mm=[]");
test("a member first elected in November 2020 has six full years behind them all through 2027, and seven from January 2028", () => {
  const run = start(5), pick = `CHALL.flatMap(members).find(m=>!m.P&&m.fw===2020&&chOf(m)==="SH")`, id = run(pick + ".id"), seen = [];
  for (let i = 0; i < 5; i++) { seen.push(run(`dt()+" "+servedYrs(who(${id}))`)); next(run); }
  assert.deepEqual(seen, ["Q1 2027 6", "Q2 2027 6", "Q3 2027 6", "Q4 2027 6", "Q1 2028 7"]);
});
test("nobody is ever shown more years than the calendar allows, over ten years with people coming and going", () => {
  const run = start(7); let sat = 0, gone = 0;
  for (let i = 0; i < 40; i++) {
    const r = J(run, `(()=>{const Y=careerYear(),a=CHALL.flatMap(members).filter(m=>!m.P),o=Object.values(G.pool).filter(m=>m.out&&m.fw!=null&&!m.jlv&&!m.ent);return{n:a.length,o:o.length,bad:a.filter(m=>servedYrs(m)<0||m.fw!=null&&servedYrs(m)>Math.max(0,Y-m.fw-1)).concat(o.filter(m=>servedYrs(m)>Math.max(0,2027+Math.floor(m.out.q/4)-m.fw))).map(m=>[m.nm,m.fw,m.yrs,servedYrs(m)])}})()`);
    assert.deepEqual(r.bad, []); sat += r.n; gone += r.o; next(run);
  }
  assert.ok(sat > 10000 && gone > 100, sat + " sitting, " + gone + " former");
});
test("the first year is said in words, and the stored count is left alone", () => {
  const run = start(5), before = run("JSON.stringify(G)");
  const r = J(run, `(()=>{const m=CHALL.flatMap(members).find(m=>!m.P&&m.fw===2026);return[servedYrs(m),servedSay(m),m.yrs,pickRole(m)]})()`);
  assert.equal(r[0], 0); assert.equal(r[1], "first year"); assert.equal(r[2], 1); assert.doesNotMatch(r[3], /year/);
  assert.equal(run("JSON.stringify(G)"), before);
});
test("the newspapers can still read how long a beaten member served", () => {
  const run = start(5), says = J(run, `[1,7,8,11,18,19].map(n=>servedMem({yrs:n+1,fw:careerYear()-n}))`);
  assert.deepEqual(says, ["a 1-year member", "a 7-year member", "an 8-year member", "an 11-year member", "an 18-year member", "a 19-year member"]);
  for (const s of says) assert.match(s, /^an? (\d+)-year member$/);
});
test("an appointed official's first year in government stays the same as time passes", () => {
  const run = start(7), ids = J(run, `ags("F").filter(a=>who(a.head)).map(a=>a.head)`), yr = () => ids.map(id => run(`(()=>{const m=who(${id});return m?(/first entered government service in (\\d+)/.exec(apptBio(m))||[])[1]||"":"gone"})()`));
  const a = yr(); for (let i = 0; i < 8; i++) next(run); const b = yr(), both = a.map((x, i) => [x, b[i]]).filter(p => p[0] && p[1] && p[1] !== "gone");
  assert.ok(both.length >= 3, both.length + " still known"); for (const p of both) assert.equal(p[1], p[0]);
});
