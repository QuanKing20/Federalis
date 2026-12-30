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
