"use strict";
// Governors from the other party attack the White House, but the national feed must not run the same story every few quarters.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");
function load() { const run=runtime(ROOT); run("render=()=>{};startFresh()"); return {run}; }
const RE = /attacks the President|breaks with the White House|blames Washington|warns the White House|raising prices|asks Washington to ease|says federal debt/;
test("governor attacks are spaced out, vary their wording and name the figure", () => {
  let total = 0;
  for (const [st, pt, sd] of [["OH", "D", 11], ["TX", "R", 12]]) {
    const g = load();
    g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;G.n.tf=6;G.F.def=8`);
    const qs = [], heads = [];
    for (let q = 0; q < 70; q++) {
      g.run("tick()");
      for (const h of JSON.parse(g.run(`JSON.stringify(G.news.filter(n=>n.q==dt()&&/attacks the President|breaks with the White House|blames Washington|warns the White House|raising prices|asks Washington to ease|says federal debt/.test(n.h)).map(n=>[n.h,n.b]))`))) { qs.push(q); heads.push(h); }
    }
    total += qs.length;
    for (let i = 1; i < qs.length; i++) {
      assert.ok(qs[i] - qs[i - 1] >= 4, `${st}: two attacks only ${qs[i] - qs[i - 1]} quarters apart`);
      assert.notEqual(heads[i][0], heads[i - 1][0], "same headline twice in a row");
    }
    for (const h of heads) assert.match(h[1], /\d+(\.\d)?% (of GDP|and unemployment)|tariffs now average \d/, h[1]);
  }
  assert.ok(total >= 4, "the stories still happen: " + total);
});
