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
