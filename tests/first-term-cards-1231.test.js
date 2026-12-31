"use strict";
// Found by reading every card of a legislator's first term (Michigan) and a President's first year, 2026-12-30.
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const start = (off) => { const g = newGame("NC", "D", 71); g.run("render=()=>{};MN.on=0;G.intro=0"); if (off) g.run(`setExec("${off}",G.me,"defeated");G.me.tm=1;G.off=${off === "gov" ? 1 : 2};syncSeat();exStale();officeStaffing()`); return g; };
test("no clemency petition speaks of a parole hearing, and a federal one names federal officers (docs/research/clemency.md)", () => {
  for (const off of ["pres", "gov"]) { const g = start(off), seen = new Set();
    for (let q = 0; q < 160; q++) { g.run(`G.n.q=${q};G.inbox=[];exClemency()`); for (const b of J(g, 'G.inbox.filter(i=>i.sub==="pdn").map(i=>i.body)')) seen.add(b); }
    assert.ok(seen.size > 8, off + " petitions: " + seen.size); const all = [...seen].join("\n"); assert.doesNotMatch(all, /parole hearing/); if (off === "pres") { assert.doesNotMatch(all, /sheriff|county prosecutor/); assert.match(all, /U\.S\. attorney|agents who/); } }
});
test("a poll against nobody does not claim the opponent has 2 percent", () => {
  const g = start(), t = g.run('seasonPoll({p:{you:74,opp:2,und:25,moe:4.9,n:400},on:"your opponent"})'), u = g.run('seasonPoll({p:{you:46,opp:42,und:12,moe:4.9,n:400},on:"Ray Foster (Republican)"})');
  assert.match(t, /no opponent is known yet/); assert.doesNotMatch(t, /2%,/); assert.match(u, /Ray Foster \(Republican\) 42%/);
});
test("an open constituent case says how long the wait is now", () => {
  const g = start(), [a, b] = J(g, '(()=>{const x=G.ex.ag.S.find(a=>CON_ISS[a.iss]),s=STY.con.mk("S",x),n=()=>+/has waited (\\d+) month/.exec(sxAskOf(s).body)[1],p=n();G.n.q+=2;return [p,n()]})()'); assert.equal(b, a + 6);
});
test("the agenda card names the right lawmakers", () => {
  for (const [off, yes, no] of [["pres", /member of Congress/, /member of the legislature/], ["gov", /member of the legislature/, /member of Congress/]]) { const g = start(off); g.run("G.bills=G.bills.filter(b=>!b.req);G.n.q=5"); const w = g.run("(()=>{const s=(PDF=1,STY.pag.scan()).map(x=>x.go()).filter(Boolean)[0];PDF=0;return s?sxAskOf(s).why:''})()"); assert.match(w, yes); assert.doesNotMatch(w, no); }
});
test("a plant deal is not remembered against you by its own card", () => {
  const g = start("gov"); g.run('G.me.ssd={p:"back",q:1};G.n.q=4'); assert.match(g.run("sitePast({})"), /In 2027 you backed a deal like this/); assert.equal(g.run('sitePast({pos:"back"})'), "");
});
test("a vote promised after you had chosen another way replaces the choice, says so, and is kept", () => {
  const g = start(); g.run('for(let i=0;i<6&&!G.bills.some(b=>b.ch===pch()&&b.sp&&b.sp.id&&!b.lvlx);i++)tick()');
  const r = J(g, `(()=>{const b=G.bills.find(b=>b.ch===pch()&&b.sp&&b.sp.id);G.dl=[];b.st="calendar";G.inbox=[];
    post("vote",{key:"v"+b.id,bill:b.id,ch:b.ch,t:"Vote",body:"Your own instinct is to vote Nay.",opts:[{id:"y",l:"Vote Yea"},{id:"p",l:"Vote Present"}]});const v=G.inbox[0];inboxAct(v.id,"p");
    post("vote",{key:"v2"+b.id,bill:b.id,ch:b.ch,t:"Vote",body:"Your own instinct is to vote Nay.",opts:[{id:"y",l:"Vote Yea"},{id:"p",l:"Vote Present"}]});
    const was=G.act["v"+b.id];post("ask",{key:"t"+b.id,sub:"trade",mid:b.sp.id,bill:b.id,ch:b.ch,t:"Ask",body:"",opts:[{id:"yes",l:"Promise your vote"}]});const a=G.inbox.find(i=>i.k==="ask");inboxAct(a.id,"yes");
    ballots(members(b.ch),bv(b,b.ver&&b.ver[b.ch]||b.p),b);return {was,now:G.act["v"+b.id]??null,res:a.res,card:G.inbox.find(i=>i.key==="v2"+b.id).body,mine:members(b.ch).find(m=>m.P).v}})()`);
  assert.equal(r.was, 2); assert.equal(r.now, null); assert.match(r.res, /This replaces your earlier choice to vote Present\./); assert.match(r.card, /You promised .* your Yea on it/); assert.equal(r.mine, 1);
});
test("a district remembers its former member for years, and only that district does (docs/research/incumbents.md)", () => {
  const g = start(); g.run("G.me.nid=9;tick()"); const at = g.run("pwNid()"); assert.ok(at > 40, "known in office: " + at);
  g.run("homeKeep();G.off=-1;G.camp=null;G.me.nid=9"); const q0 = g.run("pwNid()"); assert.ok(q0 > at - 2, "the day after: " + q0);
  g.run("G.n.q+=34"); const later = g.run("pwNid()"); assert.ok(later > at * .45 && later < at * .55, "after 8.5 years: " + later);
  assert.equal(g.run('pwNidFor("gov")'), 9); g.run("G.n.q-=34;ooC('nid',5)"); assert.ok(g.run("pwNid()") > q0 + 1, "work at home adds to it");
  g.run('G.home="VA"'); assert.ok(g.run("pwNid()") < 20, "another state");
});
test("trailing by forty points is not called your lead", () => {
  const g = start(), f = (y, o) => g.run(`(()=>{const k=spePoll;spePoll=()=>({n:400,moe:4.9,you:${y},opp:${o},und:19});try{return spePollTxt({d:{opp:{nm:"Chris Wozniak"}}})}finally{spePoll=k}})()`);
  assert.match(f(20, 60), /Their lead is outside/); assert.match(f(60, 20), /Your lead is outside/);
});
test("who the cards say is on the ballot is who runs: nobody announced as running retires on election night, and nobody leaving stays", () => {
  let n = 0, left = 0;
  for (const [st, p, s] of [["OH", "D", 9], ["GA", "R", 3], ["PA", "D", 4]]) { const g = newGame(st, p, s); g.run("render=()=>{};MN.on=0;G.intro=0");
    for (let i = 0; i < 14; i++) g.run("tick(1);G.mm=[];G.inbox=[]"); assert.equal(g.run("G.n.q%4"), 2);
    const k = { SH: "seat", SS: "ss", USH: "ush" }, before = J(g, `["SH","SS","USH"].flatMap(c=>members(c).filter(m=>!m.P&&(c!=="USH"||m.st===G.home)&&seatUpC(G.home,c,Y0(),m)).map(m=>[m.id,c,willRun(m,(${JSON.stringify(k)})[c],Y0(),G.home)]))`);
    g.run("tick(1)"); const after = J(g, `(${JSON.stringify(before)}).map(([id,c,w])=>{const m=who(id);return [w,!!members(c).find(x=>x.id===id),m&&m.out&&m.out.how||""]})`);
    for (const [w, sits, how] of after) { n++; if (!w) { left++; assert.equal(sits, false, st + ": someone who said they would leave stayed"); } else assert.notEqual(how, "retired", st + ": someone on the ballot retired"); } }
  assert.ok(n > 300 && left > 5, `${n} members, ${left} leaving`);
});
test("a grudge is told from the speaker's side, and residents count time in years", () => {
  const g = start(); assert.equal(g.run('chFirst("called for their resignation before they were cleared")'), "you called for my resignation before I was cleared");
  assert.equal(g.run('chFirst("stood by them during the ethics probe")'), "you stood by me during the ethics probe");
  assert.deepEqual(J(g, "[1,2,3,4,6,8,9,13].map(spanQ)"), ["three months", "six months", "nine months", "a year", "more than a year", "two years", "more than two years", "more than three years"]);
});
test("a dam or a levee protects homes and carries no traffic; a bridge carries traffic", () => {
  const seen = new Set();
  for (let sd = 1; sd < 14; sd++) { const g = newGame("OH", "D", sd); g.run("render=()=>{};MN.on=0;G.intro=0");
    const r = J(g, `(()=>{const s=sxRng(()=>STY.inf.mk("OH")),a=sxCover,L=[];const w=infWet(s.d.nm);sxCover=(z,h,b)=>{L.push(h+" "+b)};const R=rnd;try{rnd=()=>0;s.t0=G.n.q-1;STY.inf.step(s)}finally{sxCover=a;rnd=R}return{nm:s.d.nm,w,why:s.why,L:L.join(" ")}})()`);
    seen.add(r.w); assert.equal(/Dam|Levee/.test(r.nm), r.w); if (r.w) { assert.match(r.why, /protects about \d+,000 homes/); assert.doesNotMatch(r.why + r.L, /vehicles|Traffic|reroute/); } else assert.match(r.why, /vehicles a day/); assert.match(r.L, r.w ? /homes and shops downstream/ : /Traffic and freight reroute/); }
  assert.equal(seen.size, 2);
});
test("raising money without a campaign uses the office you hold, and the button says the same amount", () => {
  // A governor without a declared campaign raised what a state representative raises (found by the screens thread, 2026-12-31), while the Office desk's election card promised a governor's amount.
  for (const [off, k] of [["gov", "gov"], ["pres", "pres"]]) { const g = start(off), r = J(g, `(()=>{G.camp=null;const lo=fundAmt("${k}",0),hi=fundAmt("${k}",1),c=G.cash,k=fundFor();G.cap=4;fund();return{k,lo,hi,got:G.cash-c,seat:fundAmt("seat",1)}})()`);
    assert.equal(r.k, k); assert.ok(r.got >= r.lo - .01 && r.got <= r.hi + .01, JSON.stringify(r)); assert.ok(r.got > r.seat, "more than a legislator's donors give"); }
  const g = start(); assert.equal(g.run("G.camp=null;fundFor()"), "seat"); assert.equal(g.run("G.off=-1;fundFor()"), "seat");
});
