"use strict";
// Read as a player, 2026-12-31: a state legislator could phone another state's governor and hear "Washington is watching"; the county chair asked again what had just been answered.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
test("only federal officials and governors call another state's governor, and the answer fits the caller", () => {
  const { run } = newGame("OH", "D", 5); run("globalThis.AW=STY.clo.mk('VT',3);G.cap=4");
  for (const [off, quote] of [[0, null], [3, null], [1, /another governor/], [4, /Washington is watching/], [5, /Washington is watching/], [2, /Washington is watching/]]) {
    run(`G.off=${off};AW.oth=0;AW.log=[];G.cap=4`); assert.equal(/Call the governor/.test(run("sxCaseH(AW,1)")), !!quote, "button, office " + off); assert.match(run("sxCaseH(AW,1)"), /Make a statement/);
    run("sxOther(AW.id,'call')"); assert.equal(run("G.cap"), quote ? 3 : 4); const said = run("AW.log.map(l=>l.t).join()"); if (quote) assert.match(said, quote); else assert.equal(said, "");
  }
});
test("the county chair does not ask again what you have answered, and one quarter remains", () => {
  const { run } = newGame("PA", "D", 22); run("G.leg=G.leg.filter(m=>!m.P);G.off=-1;IX=null;globalThis.CP=STY.grb.mk()"); const b = () => run("STY.grb.ask(CP).body");
  assert.match(b(), /asks what office you want/); run("STY.grb.act(CP,'pledge')"); assert.match(b(), /has your answer: you will back the party/); assert.doesNotMatch(b(), /asks what office/);
  run("grS().pledged=0;grS().outsider=1"); assert.match(b(), /against the establishment/);
});
