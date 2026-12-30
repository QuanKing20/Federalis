"use strict";
// The first bill the Office suggests keeps a promise when its chances are fair (drafting.js, starterIdeas).
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
test("a promised subject comes first when a hearing is as likely as not and most members would vote Yea", () => {
  let fair = 0, kept = 0, other = 0;
  for (let sd = 600; sd < 618; sd++) {
    const g = newGame("OH", "D", sd); g.run('render=function(){};G.plat=["edu","hlt"]');
    const r = JSON.parse(g.run(`(()=>{const all=eval("("+starterIdeas.toString().replace("pick.length>=3","false").replace("function starterIdeas","function")+")")();STC=null;return JSON.stringify({all:all.map(x=>({p:x.p,sh:x.yy/x.tot,pr:x.promised,s:x.score})),top:starterIdeas()[0].promised})})()`));
    const best = r.all.find(x => x.pr && x.p >= .5 && x.sh > .6);
    if (best) { fair++; if (r.top) kept++; else assert.ok(r.all[0].p - best.p > .35, "only a bill far likelier to get a hearing goes before it"); } else if (!r.top) other++;
  }
  assert.ok(fair >= 8, `${fair} careers had a fair promised bill`); assert.ok(kept * 3 >= fair * 2, `${kept} of ${fair} suggested it`);
  assert.ok(other >= 1, "a promise the chair would refuse still gives way to a bill that can move");
});
