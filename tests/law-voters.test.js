// What voters make of a law the player passes follows published polls and who the voters are, not a flat bonus. Sources: docs/research/law-effects.md.
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const g = newGame("OH", "D", 42), run = g.run;
const mood = (text, lean, fed) => JSON.parse(run(`(()=>{const f=${!!fed},s=f?natView(h0()):h0(),r=parse(__qaData,h0(),f);if(!r.P.length)return JSON.stringify({bad:r.bad});return JSON.stringify(voterMood(r.P,p=>stat(s,[p]),${lean}))})()`, text));
const pass = (text, off = 0, lean = 0) => JSON.parse(run(`(()=>{G.off=${off};G.me.dl=${lean};G.pub=[];G.mm=[];const r=parse(__qaData,h0()),b={id:G.bid++,t:"Test Act",lvl:"S",ch:"SH",org:"SH",p:r.P,fin:r.P,sp:{id:0,p:"D"},ver:{SH:r.P},cmt:{},rc:[],hist:[],pass:{},st:"exec",i:bi(r.P)};lawOf(b,false);const o=JSON.stringify({pub:G.pub,mm:G.mm[0]});G.off=0;return o})()`, text));

test("the poll shares in the game are the published ones", () => {
  const T = JSON.parse(run("JSON.stringify(VPOLL)"));
  // [Democrats for, against, Republicans for, against]
  assert.deepEqual(T.mw, [87, 13, 28, 72], "Pew, April 2021"); assert.deepEqual([T.inf[0], T.inf[2], T.hlt[0], T.hlt[2], T.edu[0]], [64, 57, 73, 27, 72], "Pew, April 2019");
  assert.deepEqual(T.defense, [26, 31, 56, 10], "Pew, April 2019"); assert.deepEqual(T.police, [34, 25, 61, 5], "Pew, October 2021");
  assert.deepEqual([T.corp[0], T.corp[2], T.high[0], T.high[2]], [81, 43, 74, 43], "Pew, March 2025"); assert.deepEqual([T.tax[1], T.tax[3]], [49, 60], "Gallup, March 2026");
  assert.deepEqual([T.rentcap[0], T.rentcap[2]], [86, 79], "Ipsos for Redfin, September 2024"); assert.deepEqual([T.decrim[0], T.decrim[2]], [85, 40], "Gallup, 2025");
  assert.deepEqual(T.tariff, [7, 93, 71, 28], "Pew, January 2026"); assert.deepEqual([T.reg[1], T.reg[0], T.reg[3]], [20, 40, 68], "Gallup, 2017");
});
test("raising school money is liked and cutting it is not, in every kind of district", () => {
  for (const l of [-30, 0, 30]) { const a = mood("Increase education spending by 10 percent", l), b = mood("Cut education spending by 10 percent", l); assert.ok(a.w >= 3, JSON.stringify(a)); assert.ok(b.w < 0, JSON.stringify(b)); }
});
test("the same law lands differently with different voters", () => {
  for (const [t, dem] of [["Raise the minimum wage by $3", 1], ["Increase healthcare spending by 10 percent", 1], ["Loosen business regulation", -1]]) {
    const d = mood(t, 40), r = mood(t, -40); assert.ok((d.w - r.w) * dem > .8, t + JSON.stringify([d, r]));
  }
  const d = mood("Raise tariffs by 10 points", 40, true), r = mood("Raise tariffs by 10 points", -40, true); assert.ok(r.w > d.w + 1, JSON.stringify([d, r]));
});
test("a small change moves voters less than a big one, and one liked part does not hide a disliked one", () => {
  assert.ok(mood("Raise the minimum wage by $0.25", 20).w < mood("Raise the minimum wage by $3", 20).w);
  const m = mood("Raise the minimum wage by $3. Cut education spending by 10 percent.", 10); assert.match(m.like, /minimum wage/); assert.match(m.dis, /schools/);
});
test("a law no poll covers leaves voters neutral and says nothing false", () => {
  const m = mood("Build 20,000 homes at $200,000 each", 0); assert.equal(m.net, 0); assert.equal(m.w, 2); assert.equal(m.like + m.dis, "");
});
test("the real passage of a bill records the reaction and tells the player", () => {
  const a = pass("Cut education spending by 10 percent"), e = a.pub.find(x => x.k === "law"); assert.ok(e.w < 0, JSON.stringify(e)); assert.match(e.t, /did not want the cuts to schools/);
  assert.match(JSON.stringify(a.mm), /What voters think:/);
  const c = pass("Raise the corporate tax by 2 points"); assert.ok(!c.pub.some(x => x.k === "tax"), "most voters want corporations to pay more");
  const s = pass("Raise the sales tax by 2 points"); assert.ok(s.pub.some(x => x.k === "tax" && x.w < 0));
  assert.ok(s.pub.find(x => x.k === "law").w < c.pub.find(x => x.k === "law").w);
});
test("a governor is judged by the state, a President by the nation", () => {
  assert.equal(run("(()=>{G.off=1;G.me.dl=33;const a=voterLean()===h0().lean;G.off=2;const b=voterLean()===0;G.off=0;return a&&b&&voterLean()===33})()"), true);
});
