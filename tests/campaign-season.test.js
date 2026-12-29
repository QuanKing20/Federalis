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
  assert.match(it[0].body, /schedule slots? a quarter, and the campaign fund holds \$/);
  assert.deepEqual(it[0].opts, ["hq", "later"]);
  const id = J(g, `G.inbox.find(i=>i.sub=="season").id`);
  assert.equal(g.run(`(()=>{tab="Office";inboxAct(${id},"hq");return tab})()`), "Elections");
  assert.equal(J(g, `G.inbox.find(i=>i.id==${id}).st`), "done");
  for (let q = 0; q < 3; q++) g.run("tick()");
  assert.equal(J(g, `G.inbox.filter(i=>i.sub=="season").length`), 1, "never posted twice in the same year");
});
test("a trailing poll warns once with the quarters left, and nothing is posted when ahead", () => {
  const g = game("TX", "R", 3); toElectionYear(g); g.run("seasonEst=()=>({you:55,opp:45,gap:10})");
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
  const g = game(); g.run(`G.inbox=[];post("grp",{key:"vv",t:"G",body:"b",dl:1,opts:[{id:"ign",l:"Ignore"}]})`);
  g.run("nq(1)"); assert.ok(g.run("advBar()").length > 0);
  g.run(`G.inbox.forEach(i=>i.st="done")`); assert.equal(g.run("advBar()"), "");
});

test("without a poll, a weak estimate still warns, and the same card is updated rather than repeated", () => {
  const g = game("TX", "R", 3); toElectionYear(g);
  g.run(`G.inbox=G.inbox.filter(i=>i.sub!="behind");G.pw=[];G.camp.bw=null;G.camp.bq=null;seasonEst=()=>({you:46,opp:54,gap:-8})`);
  g.run("seasonTick()");
  const a = J(g, `G.inbox.filter(i=>i.sub=="behind"&&i.st=="open").map(i=>[i.id,i.t,i.body])`);
  assert.equal(a.length, 1); assert.match(a[0][1], /You trail/); assert.match(a[0][2], /early estimate/i);
  g.run(`seasonEst=()=>({you:48,opp:52,gap:-4});G.n.q++;seasonTick()`);
  const b = J(g, `G.inbox.filter(i=>i.sub=="behind"&&i.st=="open").map(i=>[i.id,i.t,i.body])`);
  assert.equal(b.length, 1, "one card"); assert.equal(b[0][0], a[0][0], "the same card");
  assert.match(b[0][2], /Since last quarter: your standing is up 4\.0 points/);
  g.run(`G.inbox.find(i=>i.id==${a[0][0]}).st="done";G.n.q++;seasonTick()`);
  assert.equal(J(g, `G.inbox.filter(i=>i.sub=="behind"&&i.st=="open").length`), 0, "a card you dealt with does not come straight back");
});
test("the season card does not claim to be urgent, and a close race warns too", () => {
  const g = game("TX", "R", 3); toElectionYear(g);
  const it = J(g, `G.inbox.find(i=>i.sub=="season")`);
  assert.ok(it.due - J(g, "G.n.q") >= 2, "not tagged before advancing");
  g.run(`G.inbox=G.inbox.filter(i=>i.sub!="behind");G.pw=[];G.camp.bw=null;G.camp.bq=null;seasonEst=()=>({you:51,opp:49,gap:2})`);
  g.run("seasonTick()");
  assert.match(J(g, `G.inbox.find(i=>i.sub=="behind").t`), /^Too close to call against/);
});
test("each request is described once, a year covers the whole year, and groups are told they read it as a snub", () => {
  const g = game();
  g.run(`G.inbox=[];post("ask",{key:"aa",mid:members(pch())[1].id,sub:"trade",t:"Asks",body:"b",dl:3,opts:[{id:"no",l:"Decline"}]});post("grp",{key:"gg",t:"Group asks",body:"b",dl:3,opts:[{id:"no",l:"Decline"}]})`);
  assert.equal(J(g, "advBrief(1)"), null, "nothing falls due next quarter");
  const y = J(g, "advBrief(4)"); assert.equal(y.n, 2);
  assert.match(y.txt, /read it as a snub/); assert.match(y.txt, /over the next 4 quarters/);
  g.run("nq(4)"); g.run("advGo()");
  const later = J(g, "advBrief(4)"); assert.ok(!later || !later.ids.some(i => y.ids.includes(i)), "asked once, then quiet about those items");
});
test("a year names story decisions and sums up letters; one quarter stays quiet about them", () => {
  const g = game();
  g.run(`G.inbox=[];post("sto",{key:"s1",t:"The mill closes",body:"b",dl:3,opts:[{id:"ok",l:"Noted"}]});post("con",{key:"c1",cid:G.con[0].id,t:"L",body:"b",dl:3,opts:[{id:"ign",l:"Don’t reply"}]});post("con",{key:"c2",cid:G.con[1].id,t:"L2",body:"b",dl:3,opts:[{id:"ign",l:"Don’t reply"}]})`);
  assert.equal(J(g, "advBrief(1)"), null);
  const y = J(g, "advBrief(4)");
  assert.match(y.txt, /“The mill closes”/); assert.match(y.txt, /2 constituent letters will go unanswered/); assert.match(y.txt, /handled by your staff/);
  g.run(`G.inbox=[];post("con",{key:"c1",cid:G.con[0].id,t:"L",body:"b",dl:3,opts:[{id:"ign",l:"Don’t reply"}]})`);
  assert.equal(J(g, "advBrief(4)"), null, "letters alone never stop the advance");
});

test("a lone vote or a polite endorsement request does not stop the advance, but is named when something else does", () => {
  const g = game();
  g.run(`G.inbox=[];post("vote",{key:"v1",t:"Close vote next quarter: X",body:"b",dl:1,opts:[{id:"yea",l:"Vote Yea"}]});post("ask",{key:"e1",mid:members(pch())[1].id,sub:"endorse",t:"Wants your endorsement",body:"b",dl:1,opts:[{id:"yes",l:"Endorse them"}]})`);
  assert.equal(J(g, "advBrief(1)"), null);
  g.run(`post("grp",{key:"g1",t:"Group asks",body:"b",dl:1,opts:[{id:"ign",l:"Ignore"}]})`);
  const b = J(g, "advBrief(1)"); assert.match(b.txt, /1 vote will be cast/); assert.match(b.txt, /snub/);
});

test("a primary poll that is lopsided against the player warns, in any year, and offers the way back to the own seat", () => {
  const g = game("TX", "R", 3); toElectionYear(g);
  g.run(`G.inbox=G.inbox.filter(i=>i.sub!="behind");G.camp.bw=null;G.camp.bq=null;G.camp.ph="prim";ownSeatOpen=()=>true;seasonEst=()=>null;
   const R9=pwRace();G.pw=[{q:G.n.q,you:2,opp:66,und:20,moe:4,n:400,k:G.camp.k,rk:R9.rk}]`);
  g.run("seasonTick()");
  const it = J(g, `G.inbox.find(i=>i.sub=="behind"&&i.st=="open")`);
  assert.ok(it, "a primary is warned about too");
  assert.match(it.t, /^You trail/); assert.match(it.body, /go back to your own seat while its filing is open/);
  assert.ok(it.opts.some(o => o.id === "own"));
});
test("a poll with no challenger and many undecided never says you are behind", () => {
  const g = game("TX", "R", 3); toElectionYear(g);
  g.run(`G.inbox=[];G.camp.bw=null;G.camp.bq=null;seasonEst=()=>({you:40,opp:60,gap:-20});const R9=pwRace();G.pw=[{q:G.n.q,you:68,opp:0,und:32,moe:4,n:400,k:G.camp.k,rk:R9.rk}];G.camp.sn=0`);
  g.run("seasonTick()");
  const all = J(g, `G.inbox.filter(i=>i.k=="camp").map(i=>i.t+" "+i.body).join(" | ")`);
  assert.doesNotMatch(all, /You are behind|You trail/);
});
