"use strict";
// The dossier's "where you two stand" sentence must say what the relationship label says. A colleague who is cool toward the player
// (relationship between -15 and -5) used to read "has not dealt with you", which is false when they have history with the player.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
test("a colleague who is cool toward the player is described as cool, not as a stranger", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:21,nm:"Cool QA",start:"office",age:40});G.intro=0;MN.on=0`);
  const r = JSON.parse(g.run(`JSON.stringify((()=>{const m=members("SH").find(x=>!x.P);const o={};
    for(const [k,v] of [["cool",-10],["wary",-25],["friendly",20],["close",50],["stranger",0]]){m.rel=v;m.bt=0;m.mem=k=="stranger"?[]:[{t:"x",k:"help",w:1,q:0}];o[k]=[relLbl(m),relSent(m)]}return o})())`));
  assert.deepEqual(r.cool, ["cool toward you", "is cool toward you"]);
  assert.equal(r.wary[1], "is wary of you");
  assert.equal(r.friendly[1], "is friendly toward you");
  assert.equal(r.close[1], "is a close ally");
  assert.equal(r.stranger[1], "has not dealt with you", "a colleague with no history still reads as a stranger");
});
