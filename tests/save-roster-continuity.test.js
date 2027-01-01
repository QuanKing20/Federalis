"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");

test("a damaged roster cannot replace the running career", () => {
  const {run} = newGame("OH", "D", 21);
  run("globalThis.originalRosterSave=saveText();globalThis.liveCareer=G");
  for (const edit of [
    "g.leg[2].id=g.leg[1].id", "g.USS[3].id=g.USH[0].id",
    "delete g.sen[1].id", "g.leg[2].id=1.5", "g.USS.length=12",
    "g.USH.splice(0,100)", "g.leg.length=1", "g.sen.length=1"
  ]) {
    assert.equal(run(`(()=>{const x=JSON.parse(originalRosterSave),g=x.G;${edit};return loadText(JSON.stringify(x))})()`),false,edit);
    assert.equal(run("G===liveCareer && saveText()===originalRosterSave"),true,edit);
  }
  run("tick(1)");
  assert.equal(run("G.n.q"),1);
});
for (const st of ["NE","OH"]) test(st+" keeps chamber identities through a packed round trip",()=>{
  const {run}=newGame(st,"R",42);
  run("globalThis.rosterIds=()=>JSON.stringify([G.leg,G.sen,G.USH,G.USS].map(a=>a.map(m=>m.id)));globalThis.beforeSeats=rosterIds()");
  assert.equal(run("loadText(unpackText(packText(saveText())))"),true);
  assert.equal(run("rosterIds()===beforeSeats"),true);
});
