"use strict";
// The Elections tab opens a live race with a head-to-head: both candidates' own portraits, shares that add to 100, and the time left.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("head-to-head card names both candidates, its figures match the poll, and it is absent without an opponent", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"comp",nm:"Dana <b>Whitfield</b>",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;MN.on=0`);
  assert.equal(run("cpVersusTop()"), "", "no race, no card");
  let found = false;
  for (let i = 0; i < 40 && !found; i++) {
    run("try{if(G.en)enClose();G.inbox=[];G.mm=[];tick(1)}catch(e){}");
    found = run("!!(G.camp&&!G.camp.dead&&elLive(G.camp)&&!G.camp.ind&&mainOpp(G.camp))");
  }
  assert.ok(found, "a race with a named opponent appears");
  const r = run(`(()=>{const C=G.camp,d=elPollData(C),h=cpVersusTop(),o=mainOpp(C);return{h,sh:d.sh,opp:o.nm,oid:o.id,pm:portrait(o,104),pme:portrait(G.me,104),left:rkPhase(C).left}})()`);
  assert.ok(r.h.includes(r.pm), "the opponent's own portrait");
  assert.ok(r.h.includes(r.pme), "the player's own portrait");
  assert.ok(r.h.includes(r.opp.replace(/&/g, "&amp;")) || r.h.includes(r.opp), "opponent named");
  assert.ok(!r.h.includes("<b>Whitfield</b>"), "player-typed name is escaped");
  const w = [...r.h.matchAll(/class="vs-(?:a|b)" style="width:([\d.]+)%"/g)].map(x => +x[1]);
  assert.equal(w.length, 2);
  assert.ok(Math.abs(w[0] + w[1] - 100) < 0.2, "bar adds to 100");
  assert.ok(Math.abs(w[0] - r.sh) < 0.1, "your segment is the polled share");
  const fig = [...r.h.matchAll(/class="vs-fig">([\d.]+)</g)].map(x => +x[1]);
  assert.ok(Math.abs(fig[0] + fig[1] - 100) < 0.11);
  assert.match(r.h, /quarters? to go|This quarter/);
});
