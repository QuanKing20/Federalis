"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Bot } = require("../tools/qa/play/bot");
for (const [options, choice, deals] of [
  [["trade", "callfav"], "callfav", 1],
  [["leave", "tradepress"], "tradepress", 1],
  [["tradepress", "trade"], "trade", 1],
  [["callfav", "ask"], "ask", 1],
  [["ask", "fix:2"], "fix:2", 1],
  [["leave", "thanks"], "thanks", 0],
  [["leave"], "leave", 0],
  [[], null, 0]
]) {
  test("negotiator prioritizes " + (choice || "no action") + " and counts deals", () => {
    const actions = [];
    const bot = {
      m: {},
      call: name => ({ "neg-scan": [{mid: 7, bid: 3}], "neg-slot": 1, cv: options })[name],
      act: (_, code) => actions.push(code)
    };
    assert.equal(Bot.prototype.negotiate.call(bot), choice ? 1 : 0);
    assert.deepEqual(actions, choice ? ["cvAct(" + JSON.stringify(choice) + ")"] : []);
    assert.equal(bot.m.neg?.deals ?? 0, deals);
  });
}
