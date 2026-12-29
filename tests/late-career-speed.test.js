"use strict";
// Election quarters used to slow down with every year played, because the list of all names was rebuilt for each newcomer.
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness");

test("an election night builds the list of names once, keeps names unique, and forgets the list afterwards", () => {
  const g = newGame("OH", "D", 407);
  g.run("globalThis.CALLS=0;globalThis.NEWC=0;{const a=namesTaken,b=freeName;namesTaken=function(){CALLS++;return a()};freeName=function(f,l,v){NEWC++;return b(f,l,v)}}");
  let el = null;
  for (let i = 0; i < 8; i++) {
    g.run("G.mm=[];if(G.en)enClose();CALLS=0;NEWC=0;globalThis.ID0=G.pid;tick(1)");
    const r = JSON.parse(g.run("JSON.stringify([CALLS,NEWC])")); if (r[1] > 40) el = r;
  }
  assert.ok(el, "an election with many newcomers was played");
  assert.ok(el[0] < el[1] / 4, `list built ${el[0]} times for ${el[1]} newcomers`);
  assert.equal(g.run("NMT"), null, "nothing is left between quarters, so a reloaded career gets the same names");
  const n = JSON.parse(g.run("JSON.stringify(CHALL.flatMap(c=>members(c)).map(m=>m.nm.toLowerCase()))"));
  assert.equal(new Set(n).size, n.length, "no two sitting members share a full name");
});
