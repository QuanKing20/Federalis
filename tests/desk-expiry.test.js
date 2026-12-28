"use strict";
// A card that shows a time limit closes when the time is up: no open card is ever past its due quarter, in long careers and for the rising-star cards.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const { Bot } = require("../tools/qa/play/bot");
const { STRATEGIES } = require("../tools/qa/play/strategies");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
test("the rising-star cards close when their time is up", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){};
   const m=members(pch()).find(x=>!x.P&&x.p==="D");G.me.al=G.me.al||{};G.me.al.pr=[m.id];m.mem=[];m.chr="keeper";G.me.rs={};G.me.rs[m.id]={lean:"ally"};remember(m,"help",11,"t",0);
   const C=buildContest("seat",NEXTY());risingStarEnter(C);`);
  const q0 = J(g, "G.n.q"), c = J(g, `(()=>{const i=G.inbox.find(x=>/^rs/.test(x.key));return {id:i.id,due:i.due,st:i.st}})()`);
  assert.equal(c.st, "open"); assert.equal(c.due, q0 + 3);
  for (let i = 0; i < 4; i++) g.run("tick()");
  assert.equal(J(g, `G.inbox.find(x=>x.id==${c.id}).st`), "expired");
  g.run(`G.me.rs[__m_id=window.__x=members(pch()).find(x=>!x.P&&x.p==="D").id]=Object.assign(G.me.rs[window.__x]||{},{out:"ally",q:G.n.q-6,yr:2028});rsTick()`);
  const f = J(g, `(()=>{const i=G.inbox.find(x=>x.sub=="rsfav");return i&&{id:i.id,due:i.due,q:G.n.q}})()`);
  assert.ok(f, "the favor card is posted"); assert.equal(f.due, f.q + 3);
  for (let i = 0; i < 4; i++) g.run("tick()");
  assert.equal(J(g, `G.inbox.find(x=>x.id==${f.id}).st`), "expired");
});
test("no card in a long career is open past its due quarter", () => {
  for (const [name, sd] of [["legislator", 4], ["climber", 3]]) {
    const S = STRATEGIES[name];
    const bot = new Bot({ st: "OH", pt: "D", sd, start: S.start, se: S.se || "comp" }, { label: "x", controlled: S.controlled, load });
    if (S.setup) S.setup(bot);
    for (let i = 0; i < 36; i++) {
      try { S.quarter(bot, i); } catch (e) {}
      bot.tick();
      const late = JSON.parse(bot.g.run(`JSON.stringify(G.inbox.filter(x=>x.st=="open"&&x.due!=null&&x.due<G.n.q).map(x=>x.k+"/"+(x.sub||"")+" "+x.t))`));
      assert.deepEqual(late, [], `${name} quarter ${i}: overdue cards`);
    }
  }
});
