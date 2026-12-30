"use strict";
// A saved and reloaded career must go on exactly like the same career played straight through. JSON writes an object that two
// parts of the game share once per place; the save lists those places (`sh`, saveShared in sim.js) and loading rejoins them.
const test = require("node:test");
const assert = require("node:assert/strict");
const { Bot } = require("../tools/qa/play/bot");
const { STRATEGIES } = require("../tools/qa/play/strategies");
const load = require("../tools/qa/play/preview-load").previewLoader();

// Every pair of places that hold the same object, as readable paths.
const SHARED = `JSON.stringify(saveShared(G))`;
function play(strategy, st, pt, sd, quarters, visit) {
  const s = STRATEGIES[strategy], bot = new Bot({ st, pt, sd, start: s.start, se: s.se || "comp" }, { load });
  if (s.setup) s.setup(bot);
  for (let i = 0; i < quarters; i++) { s.quarter(bot, i); bot.tick(); if (visit(bot, i) === false) break; }
  assert.equal(bot.errors.length, 0);
}

// The opponent of a special election is also a real person in the chamber or among former candidates.
for (const [strategy, st, pt, sd, n] of [["comeback", "GA", "D", 5, 40], ["legislator", "OH", "D", 21, 40], ["president", "PA", "R", 3, 24]]) {
  test(`${st} ${strategy}: a reloaded career matches the one that never quit`, { timeout: 600000 }, () => {
    let checks = 0;
    play(strategy, st, pt, sd, n, (bot, i) => {
      if (i % 6 !== 5) return;
      const save = bot.g.run("saveText()"), r = load();
      assert.ok(r.run("loadText(__qaData)", save), "loads at quarter " + i);
      assert.ok(r.run("saveText()") === save, "nothing changes by loading at quarter " + i);
      assert.ok(bot.g.run(SHARED) === r.run(SHARED), "the same things are shared at quarter " + i);
      bot.g.run("tick(1)"); r.run("tick(1)");
      assert.ok(bot.g.run("saveText()") === r.run("saveText()"), "one quarter after loading at " + i);
      checks++;
    });
    assert.ok(checks >= 3, "compared " + checks + " times");
  });
}

test("a save without the list, a damaged list and an edited copy all still open", { timeout: 120000 }, () => {
  let save;
  play("legislator", "OH", "D", 21, 6, bot => { save = bot.g.run("saveText()"); });
  const x = JSON.parse(save), g = load();
  assert.ok(x.sh.length > 0, "something is shared");
  for (const sh of [undefined, null, 7, {}, [null, 3, [], [["me"]], [["me"], ["nowhere", "x"]], [["me"], "me"], [["__proto__"], ["constructor", "prototype"]]]]) {
    assert.ok(g.run("loadText(__qaData)", JSON.stringify({ ...x, sh })), JSON.stringify(sh));
    assert.equal(g.run("G.home+G.n.q"), x.G.home + x.G.n.q);
  }
  // Two copies that already differ are two histories: neither may overwrite the other.
  const row = x.sh.find(r => r[0][0] !== "me" && r[1][0] !== "me"), at = p => p.reduce((o, k) => o[k], x.G);
  const mark = at(row[1]); if (Array.isArray(mark)) mark.push("edited"); else mark.edited = 1;
  assert.ok(g.run("loadText(__qaData)", JSON.stringify(x)));
  const read = p => g.run(`JSON.stringify(__qaData.reduce((o,k)=>o[k],G))`, p);
  assert.ok(read(row[1]).includes("edited"));
  assert.ok(!read(row[0]).includes("edited"));
});

test("two equal records that the running game keeps apart stay apart after loading, and shared ones stay shared", () => {
  const { newGame } = require("./desktop-hourly-harness.js"), g = newGame("TX", "R", 43), r = newGame("OH", "D", 5);
  g.run('G.off=3;syncSeat();G.me.pet={};G.me.cl=[{q:1,t:"a"}]'); // the player's own lists are replaced after an election; the seat keeps the old, equal ones
  g.run('{const s=members(pch()).find(m=>m.P);s.pet={};s.cl=[{q:1,t:"a"}]}');
  assert.equal(r.run(`loadText(${JSON.stringify(g.run("saveText()"))})`), true);
  assert.equal(r.run(SHARED), g.run(SHARED)); const two = "{const s=members(pch()).find(m=>m.P);s.pet!==G.me.pet&&s.cl!==G.me.cl&&s.acc===G.me.acc}";
  assert.equal(g.run(two), true); assert.equal(r.run(two), true);
});

test("a card never holds an empty field, which a save would drop and a later change would put back in another place", () => {
  const { newGame } = require("./desktop-hourly-harness.js"), g = newGame("OH", "D", 5);
  assert.equal(g.run(`(()=>{const it=post("fail",{key:"zz",t:"T",body:"B",mid:undefined,opts:[{id:"ok",l:"Noted"}]});return Object.keys(G.inbox.find(i=>i.key==="zz")).includes("mid")})()`), false);
});
