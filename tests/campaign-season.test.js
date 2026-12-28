"use strict";
// Re-election does not arrive silently, and advancing with decisions open says what the ordinary rule will do.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function game(st = "OH", pt = "D", sd = 5) {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  return g;
}
const toElectionYear = g => { for (let q = 0; q < 8 && !J(g, `G.inbox.some(i=>i.sub=="season")`); q++) g.run("tick()"); };
test("campaign season opens once, in the election year, with the poll, the stakes and a way to headquarters", () => {
  const g = game(); toElectionYear(g);
  const it = J(g, `G.inbox.filter(i=>i.sub=="season").map(i=>({t:i.t,body:i.body,opts:i.opts.map(o=>o.id),st:i.st,pri:i.pri}))`);
  assert.equal(it.length, 1);
  assert.match(it[0].t, /^Campaign season: \d{4} /);
  assert.match(it[0].body, /election year and your seat is on the ballot/);
  assert.match(it[0].body, /Latest published poll|No public poll has been published yet/);
  assert.match(it[0].body, /At stake: another term/);
  assert.match(it[0].body, /schedule slots? this quarter and .* in the campaign fund/);
  assert.deepEqual(it[0].opts, ["hq", "later"]);
  const id = J(g, `G.inbox.find(i=>i.sub=="season").id`);
  assert.equal(g.run(`(()=>{tab="Office";inboxAct(${id},"hq");return tab})()`), "Elections");
  assert.equal(J(g, `G.inbox.find(i=>i.id==${id}).st`), "done");
  for (let q = 0; q < 3; q++) g.run("tick()");
  assert.equal(J(g, `G.inbox.filter(i=>i.sub=="season").length`), 1, "never posted twice in the same year");
});
test("a trailing poll warns once with the quarters left, and nothing is posted when ahead", () => {
  const g = game("TX", "R", 3); toElectionYear(g);
  const w = (you, opp) => J(g, `(()=>{G.inbox=G.inbox.filter(i=>i.sub!="behind");const r=pwHere(pwRace());const p=r[r.length-1]||(G.pw.push({q:G.n.q,you:50,opp:40,und:10,moe:4,n:400,k:G.camp.k,rk:pwRace().rk}),G.pw[G.pw.length-1]);p.you=${you};p.opp=${opp};p.und=100-${you}-${opp};seasonTick();return G.inbox.filter(i=>i.sub=="behind").map(i=>i.t+"|"+i.body)})()`);
  const none = w(48, 40); assert.deepEqual(none, []);
  const bh = w(38, 44); assert.equal(bh.length, 1);
  assert.match(bh[0], /You trail .*: 38% to 44%/); assert.match(bh[0], /quarter/);
  g.run("seasonTick()");
  assert.equal(J(g, `G.inbox.filter(i=>i.sub=="behind").length`), 1, "one open warning at a time");
});
test("advancing with votes and requests open says what will happen and waits; small items do not", () => {
  const g = game();
  g.run(`G.inbox=[];const b=G.bills[0]||null;post("con",{key:"zz",cid:G.con[0].id,t:"L",body:"b",opts:[{id:"ign",l:"Don’t reply"}]})`);
  assert.equal(J(g, "advBrief()"), null, "a letter alone does not stop the advance");
  const q0 = g.run("G.n.q");
  g.run(`post("vote",{key:"vv",t:"Close vote next quarter: X",body:"b",dl:1,opts:[{id:"yea",l:"Vote Yea"}]});post("ask",{key:"aa",mid:members(pch())[1].id,sub:"trade",t:"Asks",body:"b",dl:1,opts:[{id:"no",l:"Decline"}]})`);
  const br = J(g, "advBrief()");
  assert.match(br.txt, /1 vote will be cast as you would vote yourself/);
  assert.match(br.txt, /1 request will lapse and the person who asked will remember/);
  g.run("nq(1)");
  assert.equal(g.run("G.n.q"), q0, "first press waits");
  assert.match(g.run("advBar()"), /Advance anyway/);
  const before = g.run("saveText()"); g.run("advBar()"); assert.equal(g.run("saveText()"), before, "drawing the bar changes nothing");
  g.run("advReview()");
  assert.equal(g.run("advBar()"), "");
  g.run("nq(1)"); g.run("advGo()");
  assert.equal(g.run("G.n.q"), q0 + 1, "advance anyway goes ahead");
});
test("resolving the items clears the confirmation", () => {
  const g = game(); g.run(`G.inbox=[];post("vote",{key:"vv",t:"V",body:"b",dl:1,opts:[{id:"yea",l:"Vote Yea"}]})`);
  g.run("nq(1)"); assert.ok(g.run("advBar()").length > 0);
  g.run(`G.inbox.forEach(i=>i.st="done")`); assert.equal(g.run("advBar()"), "");
});
