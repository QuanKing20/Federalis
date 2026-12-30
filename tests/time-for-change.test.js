"use strict";
// After two terms running, the party in the White House starts behind in the next presidential race. Sources and sizes: docs/research/time-for-change.md
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const term = (g, k) => JSON.parse(g.run(`JSON.stringify((termsOf(buildContest("${k}",2032,{npc:1})).x.P.find(p=>p[0]==="Time for a change")||[0,0])[1])`));
test("two terms running cost the president's party 3.5 points in a presidential race only, one term costs nothing", () => {
  const g = newGame("OH", "D", 7);
  assert.equal(g.run("G.n.pp"), "R"); assert.equal(g.run("whTerms()"), 1); assert.equal(term(g, "pres"), 0);
  g.run("G.n.whn=2"); assert.equal(term(g, "pres"), 3.5, "toward the Democrat when Republicans hold the office"); assert.equal(term(g, "gov"), 0);
  g.run("G.n.pp='D'"); assert.equal(term(g, "pres"), -3.5);
  const say = g.run("tideNote('pres')"); assert.match(say, /Democrats have held the White House for 2 terms running/); assert.match(say, /3\.5 points/); assert.doesNotMatch(g.run("tideNote('seat')"), /want a change/);
});
test("the count follows the real results: up when the party wins again, back to one when it loses", () => {
  let kept = 0, lost = 0;
  for (const [st, sd] of [["OH", 301], ["TX", 302], ["CA", 303], ["GA", 304]]) { const g = newGame(st, "D", sd);
    const r = JSON.parse(g.run(`(()=>{const o=[];for(let q=1;q<=44;q++){G.mm=[];if(G.en)enClose();const a=whTerms(),pp=G.n.pp,P=G.P;tick(1);if(G.P&&G.P!==P)o.push([a,G.n.whn,pp===G.n.pp])}return JSON.stringify(o)})()`));
    assert.ok(r.length >= 2, "presidential elections were held"); for (const [a, b, same] of r) { assert.equal(b, same ? a + 1 : 1); same ? kept++ : lost++; } }
  assert.ok(kept && lost, `both seen: kept ${kept}, lost ${lost}`);
});
test("a career saved before the rule counts from the sitting president's own terms", () => {
  const g = newGame("OH", "D", 7); g.run("delete G.n.whn;G.prs.tm=2"); assert.equal(g.run("whTerms()"), 1, "the opening president"); g.run("G.P={yr:2028}"); assert.equal(g.run("whTerms()"), 2); g.run("G.prs.tm=1"); assert.equal(g.run("whTerms()"), 1);
});
