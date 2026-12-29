"use strict";
// A President was blamed for "did nothing this year" on education one quarter and praised for having "acted on it" the next. Both yearly checks now read the same record.
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness");
const gov = seed => { const g = newGame("OH", "D", seed); g.run("lbills=function(){};G.bills=[];G.done=[];G.off=1;syncSeat();setExec('gov',G.me);G.cap=9;G.plat=['edu'];G.pub=[]"); return g; };
const said = g => JSON.parse(g.run("JSON.stringify(G.pub.filter(p=>p.k=='platform').map(p=>p.t))"));

test("an order on the promised issue counts as acting on it, in both yearly checks", () => {
  const g = gov(84); g.run("G.n.q=4;xOrder('surge','edu');G.n.q=7;platTick()");
  assert.ok(g.run("adrKept({l:'S',k:'edu',q:4})")); assert.deepEqual(said(g), ["You acted on education, as you promised"]);
});
test("a year with nothing done is still held against you, and an old order does not count twice", () => {
  const g = gov(85); g.run("G.n.q=7;platTick()"); assert.deepEqual(said(g), ["You promised to focus on education and did nothing this year"]);
  const h = gov(86); h.run("G.n.q=4;xOrder('surge','edu');G.n.q=11;platTick()"); assert.match(said(h)[0], /did nothing this year/);
});
