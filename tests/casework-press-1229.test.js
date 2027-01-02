"use strict";
// Telling a reporter about a constituent's case: the card warns that it can cost public trust, and only a player who
// never asked the agency pays that price.
const test = require("node:test"), assert = require("node:assert/strict"), { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const play = (first, priv = false, perf = 80) => {
  const g = load(); g.run(`MN.on=0;newGame({st:"OH",pt:"D",sd:7,nm:"QA",start:"office",age:44});G.intro=0`);
  return JSON.parse(g.run(`(()=>{const a=G.ex.ag.S.find(x=>CON_ISS[x.iss]&&x.id!="com"&&x.id!="jus");a.perf=${perf};a.bk=2;
    const s=STY.con.mk("S",a);G.cap=4;const n0=G.S[G.home];const pubs=[];const real=pub;pub=(k,v,t)=>{pubs.push([k,v,t]);return real(k,v,t)};
    const p=who(s.cast.c.id);let i=60000;while((hn(i,83)<.55)!==${priv})i++;p.id=i;G.pool[i]=p;s.cast.c.id=i;
    if(${first}){STY.con.act(s,"call");s.d.res=0}
    const line=CXL["con/0:press"](s),said=STY.con.act(s,"press");pub=real;
    return JSON.stringify({line,said,lost:pubs.filter(x=>x[0]=="integrity").map(x=>x[1])})})()`));
};
test("the card says why the press can cost trust, and it does", () => {
  const r = play(false);
  assert.match(r.line, /have not asked the agency yet.*lose public trust/);
  assert.match(r.line, /through [A-Z].*, a reporter\. The department takes/);
  assert.match(r.said, /had not asked the agency first, so you look hasty/);
  assert.deepEqual(r.lost, [-.5]);
});
test("a player who asked the agency first pays nothing and is not told they rushed", () => {
  const r = play(true);
  assert.doesNotMatch(r.line, /have not asked/);
  assert.match(r.said, /asked the agency first, so nobody blames you/);
  assert.deepEqual(r.lost, []);
});
test("a resident who asked for privacy: the card and the answer both name what it costs, asked first or not, and whether the agency was failing or not", () => {
  for (const [first, perf] of [[true, 80], [false, 80], [true, 30], [false, 30]]) {
    const r = play(first, true, perf);
    assert.match(r.line, /^Break a confidence .*: you lose .+’s trust and some of the public’s\./);
    assert.match(r.said, /had asked you to keep it private\. They trust you less now, and so does the public, a little/);
    assert.doesNotMatch(r.said, /nobody blames you/);
    assert.ok(r.lost.includes(-.6), JSON.stringify(r)); assert.equal(r.lost.includes(-.5), !first && perf === 80);
  }
  assert.doesNotMatch(play(true, false, 30).said, /private/);
});
test("a contracting story describes the agency in words, not as an error rate and a morale figure", () => {
  const g = load(); g.run(`MN.on=0;newGame({st:"OH",pt:"D",sd:7,nm:"QA",start:"office",age:44});G.intro=0`);
  const why = (err, mor) => g.run(`(()=>{const a=G.ex.ag.S.find(x=>headOf(x));a.err=${err};a.mor=${mor};const n=G.sx.st.length;STY.cor.mk("S",a,headOf(a));return G.sx.st[n].why})()`);
  assert.match(why(.22, 65), /the agency makes mistakes in about 2 in 10 of its cases, and its staff are in good spirits\.$/);
  assert.match(why(.02, 45), /mistakes in few of its cases, and its staff are uneasy\.$/); assert.match(why(.98, 20), /mistakes in nearly all of its cases, and its staff are worn down\.$/);
});
