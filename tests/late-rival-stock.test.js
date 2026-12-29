"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
function verify(g, id) {
  assert.ok(g.run("!!G.camp.cs[__qaData]", id), "late entrant initialized on filing");
  const snapshot = g.run("saveText()");
  g.run("termsOf(G.camp,{poll:1});shareOf(G.camp,{poll:1})");
  assert.ok(snapshot === g.run("saveText()"), "poll must not consume randomness or change campaign state");
  const previous = JSON.parse(snapshot);
  delete previous.G.camp.cs[id];
  const old = load();
  assert.ok(old.run("loadText(__qaData)", JSON.stringify(previous)));
  assert.equal(old.run("R"), previous.R);
  assert.ok(old.run("!!G.camp.cs[__qaData]", id), "missing late stock repaired on old save");
  const saved = old.run("saveText()");
  old.run("shareOf(G.camp,{poll:1})");
  assert.ok(saved === old.run("saveText()"));
  const edited = JSON.parse(saved);
  edited.G.camp.cs[id].nid = 66.25;
  assert.ok(old.run("loadText(__qaData)", JSON.stringify(edited)));
  assert.equal(old.run("G.camp.cs[__qaData].nid", id), 66.25);
}
test("a mentored challenger is in the poll before anyone opens it", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});
    const m=members(pch()).find(x=>!x.P&&x.p==="D");G.me.al=G.me.al||{};G.me.al.pr=[m.id];
    m.amb=.9;m.chr="climber";m.mem=[];remember(m,"help",1,"test",0);
    G.camp=buildContest("gov",NEXTY());G.camp.ph="prim";risingStarEnter(G.camp)`);
  const id = g.run("m.id");
  assert.ok(g.run("G.camp.hop.D.includes(m)"));
  verify(g, id);
});
test("a rival organizer never draws career randomness on a poll read", () => {
  const g = load();
  g.run(`newGame({st:'OH',pt:'D',sd:'21',se:'comp',nm:'Citizen',ix:-40,start:'organizer',pri:['edu']});
    for(let i=0;i<16&&(i<7||!G.me.crew.riv);i++){G.cap=3;oo().org=Math.max(oo().org,9);tick(1)}
    G.me.crew.riv.str=9;G.me.crew.riv.met=0;G.camp=null;G.run='seat';ensureCamp(1)`);
  const id = g.run("G.me.crew.riv.m.id");
  assert.ok(g.run("G.camp.hop.D.some(x=>x.id===G.me.crew.riv.m.id)"));
  verify(g, id);
});
