"use strict";
// The President's budget is a proposal that Congress bargains over and votes on (docs/research/federal-budget.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
function desk(off = 2, sd = 5) {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};for(let i=0;i<6;i++){G.en=null;tick(1)}G.inbox=[];G.mm=[];G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me);G.ex.bud={};G.ex.bd={};G.n.q=10;bOpen()`); return g;
}
const all = p => `members("USS").concat(members("USH")).forEach(m=>{if(!m.P){m.p="${p}";m.rel="${p}"==="D"?60:-60}});if(G.ex.bud.st)bTally();`;
test("the Senate needs 60 for a federal budget, the House a majority; a state's chambers a majority", () => {
  const t = J(desk(), "bTally().ch"); assert.equal(t.USS.need, 60); assert.equal(t.USH.need, 218);
  const g = desk(); g.run('members("USS").forEach((m,i)=>{m.p=i<55?"D":"R";m.rel=i<55?90:-90;m.loy=1;m.cat=null})'); const s = J(g, "bTally()"); assert.ok(s.ch.USS.y >= 51 && s.ch.USS.y < 60, String(s.ch.USS.y)); assert.equal(s.ch.USS.ok, false); assert.equal(s.ok, false);
  const x = J(desk(1), "Object.values(bTally().ch).map(c=>[c.need,c.tot])"); for (const [need, tot] of x) assert.equal(need, Math.floor(tot / 2) + 1);
});
test("opening the desk keeps the reminder; settling the budget clears it", () => {
  for (const off of [2, 1]) { const g = desk(off), n = () => g.run('G.inbox.filter(i=>i.sub==="bud"&&i.st==="open").length'); assert.equal(n(), 1); g.run('inboxAct(G.inbox.find(i=>i.sub==="bud").id,"go")'); assert.equal(n(), 1); assert.equal(g.run("tab"), "Executive"); g.run("bEnact(0,1)"); assert.equal(n(), 0); }
});
test("Congress names a price before any vote, even with the votes there, and then votes", () => {
  const g = desk(); g.run(all("D")); g.run("bSubmit()"); assert.equal(g.run("G.ex.bud.st"), "talks"); assert.equal(g.run("G.ex.bud.vq==null"), true); const d = J(g, "G.ex.bud.dem"); assert.equal(d.length, 1); assert.match(d[0].t, /runs the U\.S\. Senate and wants/);
  g.run("bAccept(0)"); assert.equal(g.run("G.ex.bud.st"), "talks", "accepting is not a vote"); g.run("bSubmit()"); assert.equal(g.run("G.ex.bud.st"), "done"); assert.match(g.run("G.news.find(n=>/budget/.test(n.h)).h"), /passes after negotiation/);
});
test("a losing vote says how short it fell, and Congress votes only once a quarter", () => {
  const g = desk(); g.run(all("R")); g.run("bSubmit();bSubmit()"); assert.equal(g.run("G.ex.bud.st"), "talks"); assert.match(g.run("msg"), /The Senate voted \d+ to \d+ to end debate, \d+ short of the 60/);
  const v = g.run("JSON.stringify(G.ex.bud.votes)"), n = g.run('G.news.filter(n=>/falls short/.test(n.h)).length'); g.run(all("D")); g.run("bSubmit()"); assert.equal(g.run("JSON.stringify(G.ex.bud.votes)"), v); assert.equal(g.run('G.news.filter(n=>/falls short/.test(n.h)).length'), n); assert.match(g.run("msg"), /already voted this quarter/);
  g.run("G.n.q++;bSubmit()"); assert.equal(g.run("G.ex.bud.st"), "done");
});
test("a budget that was never sent does not pass by itself", () => {
  const g = desk(); g.run(all("D")); g.run("G.n.q=12;bAuto()"); assert.equal(g.run("G.ex.bud.st"), "done"); assert.equal(g.run('G.news.some(n=>/budget passes/.test(n.h))'), false); assert.match(g.run('G.inbox.find(i=>i.sub==="bud").res'), /No budget passed/);
});
test("the desk never says a federal budget will pass", () => {
  const g = desk(); g.run(all("D")); const h = g.run("budH()"); assert.doesNotMatch(h, /will pass|would pass/); assert.match(h, /needs 60: likely passes/); assert.match(h, /Send it to Congress/);
});
test("a price is real: whoever names it votes for the budget once it is met, and it adds votes", () => {
  let n = 0;
  for (const sd of [5, 6, 7]) { const g = desk(2, sd); g.run("bSubmit()"); const dem = J(g, "G.ex.bud.dem"); assert.equal(g.run("bTally().ok"), false);
    dem.forEach((d, i) => { n++; assert.match(d.t, /will vote for it with/); assert.ok(J(g, `bDemandFx(${i})`).fx.some(f => f.d > 0), d.t); assert.equal(g.run(`(()=>{const B=G.ex.bud,q=B.req[${JSON.stringify(d.k)}];B.req[${JSON.stringify(d.k)}]=q+${d.d};const x=bsup(who(${d.id}),B.req,"F").x;B.req[${JSON.stringify(d.k)}]=q;return x>0})()`), true, d.t); }); }
  assert.ok(n >= 3, String(n));
});
test("the budget needs 60 of all Senators, 218 in the House and a majority in a state senate, and the note records its sources", () => {
  const g = desk(); assert.equal(g.run('bNeed("USS","F",99)'), 60); assert.equal(g.run('bNeed("USH","F",435)'), 218); assert.equal(g.run('bNeed("SS","S",56)'), 29);
  const d = require("node:fs").readFileSync(require("node:path").join(__dirname, "../docs/research/federal-budget.md"), "utf8");
  for (const id of ["R47106", "RL30862", "RL31980", "R42388"]) assert.ok(d.includes(`everycrsreport.com/reports/${id}.html`), id);
  assert.match(d, /Ending debate on the bill itself \| Three fifths of all Senators, 60/);
});
