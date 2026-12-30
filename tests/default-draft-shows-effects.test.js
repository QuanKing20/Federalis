"use strict";
// The sample bill on the Drafting desk is the first thing a new player analyzes. With "In 2 years." every effect fell outside the
// two-year window and the analysis printed a wall of +0.0 (found in a first-hour playtest), so the sample must show real effects.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("the sample bill's analysis shows movement inside the two-year window, with no 'no effect yet' note", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.inbox=[]`);
  assert.equal(run("TXT"), "", "a new game starts on an empty sheet"); run("TXT=DFEX"); // the example printed on it must still work
  const h = run("(()=>{an();return vD()})()").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.doesNotMatch(h, /delay is longer than this window/);
  const u = /Unemployment ([\d.]+)% ([\d.]+)% ([+\u2212-][\d.]+)/.exec(h);
  assert.ok(u && Math.abs(+u[2] - +u[1]) >= 0.1, "unemployment moves by at least 0.1 point: " + (u && u[0]));
});

const acc0 = () => { const g = require("../tools/qa/play/preview-load").previewLoader()(); g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Acc QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}'); return g; };
test("'Accept the revised bill' appears only when something fileable is left after the rejections", () => {
  const g = acc0(); const see = t => g.run(`TTL="";TXT=${JSON.stringify(t)};DR=null;an();DR.acc=0;dfBadH()`);
  const none = see("Build a moon base."), some = see("Spend $5 million on police. Build a moon base.");
  assert.ok(!none.includes("Accept the revised bill"), "nothing was understood, so there is no revised bill"); assert.match(none, /Nothing in this draft can be filed as written/);
  g.run(`TTL="";TXT="Build a moon base.";DR=null;an();dfAccept()`); assert.notEqual(g.run("DR.acc"), 1, "and accepting does nothing");
  assert.ok(some.includes("Accept the revised bill"), "one provision survives, so the player may file without the other");
});

test("a federal bill gets a federal example, and every sentence of it can be used", () => {
  const g = require("./desktop-hourly-harness.js").newGame("OH", "D", 12); g.run('render=function(){};G.off=2;syncSeat();setExec("pres",G.me);ICH="USH"');
  const t = g.run("dfEx()"); assert.match(t, /federal excise/); assert.doesNotMatch(t, /sales tax/); g.run("TXT=dfEx();an()"); assert.equal(g.run("DR.bad.length"), 0); assert.equal(g.run("DR.P.length"), 3); g.run('ICH="SH"'); assert.match(g.run("dfEx()"), /sales tax/);
});
