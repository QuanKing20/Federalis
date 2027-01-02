"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();

function start() {
  const {run} = load();
  // Capture the confirmation as the game renders it. Calling cdStepH after
  // cdFile returns would miss the stale prompt still on the player's screen.
  run('let receiptView=""; render=()=>{receiptView=cdStepH()}; newGame({st:"TX",pt:"R",sd:43,start:"organizer",age:33,nm:"Taylor Reed",bg:"teacher",se:"comp",pri:["edu","hlt"]}); MN.on=0');
  return run;
}

test("filing after a confirmation shows the filed state on the first render and survives reload", () => {
  const run = start();
  const before = run('G.cash');
  run('cdAsk("seat")');
  assert.match(run('receiptView'), /Confirm your candidacy/);
  run('cdFile("seat")');
  assert.ok(run('G.camp.fl'));
  assert.equal(run('receiptView'), "");
  const after = run('G.cash');
  assert.ok(after < before);
  assert.ok(run('loadText(saveText())'));
  assert.ok(run('G.camp.fl'));
  assert.equal(run('G.cash'), after);
  assert.equal(run('CD.ask'), null);
});

test("withdrawing closes the confirmation without a second click", () => {
  const run = start();
  run('cdAsk("seat");cdFile("seat");cdAsk("none")');
  assert.match(run('receiptView'), /Confirm sitting out/);
  run('cdFile("none")');
  assert.equal(run('G.run'), "none");
  assert.equal(run('receiptView'), "");
});

test("a refused candidacy keeps the reason visible and charges nothing", () => {
  const run = start();
  const cash = run('G.cash');
  run('cdAsk("pres");cdFile("pres")');
  assert.equal(run('CD.ask'), "pres");
  assert.match(run('receiptView'), /You could not file/);
  assert.ok(run('CD.why'));
  assert.equal(run('G.cash'), cash);
  run('cdCancel()');
  assert.equal(run('receiptView'), "");
});
