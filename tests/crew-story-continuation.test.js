"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { Bot } = require("../tools/qa/play/bot");
const { STRATEGIES } = require("../tools/qa/play/strategies");
const load = require("../tools/qa/play/preview-load").previewLoader();

for (const [strategy, st, pt, sd] of [["grassroots", "OH", "D", 338], ["organizer", "TX", "R", 43]]) {
  test(st + " recruited volunteers keep the same story and roster after a save", { timeout: 120000 }, () => {
    const s = STRATEGIES[strategy];
    const bot = new Bot({ st, pt, sd, start: s.start, se: s.se || "comp" }, { load });
    if (s.setup) s.setup(bot);
    for (let i = 0; i < 12; i++) { s.quarter(bot, i); bot.tick(); }
    assert.equal(bot.errors.length, 0);
    const original = bot.g, resumed = load();
    const save = original.run("saveText()");
    const shared = "G.sx.st.filter(x=>G.me.crew.ld.includes(x.d?.vol)).length";
    const count = original.run(shared);
    assert.ok(count > 0);
    assert.ok(resumed.run("loadText(__qaData)", save));
    assert.ok(resumed.run("saveText()") === save);
    assert.equal(resumed.run(shared), count);
    for (let i = 1; i <= 6; i++) {
      for (const g of [original, resumed]) g.run("tick(1)");
      assert.ok(original.run("saveText()") === resumed.run("saveText()"), "full state at quarter " + (12 + i));
    }

    // A previously split story is historical evidence. Loading must not overwrite it.
    const old = JSON.parse(save), leaders = old.G.me.crew.ld;
    const event = old.G.sx.st.find(x => x.d?.vol && leaders.some(l => l.m.id === x.d.vol.m.id));
    event.d.vol.fat += 0.25;
    const split = JSON.stringify(old);
    assert.ok(resumed.run("loadText(__qaData)", split));
    assert.equal(resumed.run(shared), count - 1);
    // The career itself is untouched; the list of shared objects (sh) no longer names the pair that was split.
    const { sh, ...kept } = JSON.parse(split), { sh: now, ...after } = JSON.parse(resumed.run("saveText()"));
    assert.ok(JSON.stringify(after) === JSON.stringify(kept));
    assert.equal(now.length, sh.length - 1);
  });
}
