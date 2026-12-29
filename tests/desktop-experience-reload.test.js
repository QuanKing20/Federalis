"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");

function career(office, years, current, history) {
  const run = runtime(ROOT);
  run(
    'render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"Tester",start:"office",age:40,se:"comp"});MN.on=0;G.intro=0;G.inbox=[]',
  );
  run(
    "G.off=__qaData.office;G.yrs=__qaData.years;G.me.yrs=__qaData.current;G.me.hy=__qaData.history",
    { office, years, current, history },
  );
  assert.equal(run("loadText(saveText())"), true);
  return run;
}
for (const [office, name] of [
  [1, "governor"],
  [5, "US senator"],
]) {
  test(
    "legacy " +
      name +
      " credit survives the next quarter and reload without double counting",
    () => {
      const run = career(office, 8, 3);
      assert.equal(run("expYrs()"), 9.8);
      run("tick(1)");
      assert.equal(run("G.me.hy[G.off]"), 3.25);
      assert.equal(run("expYrs()"), 10.2);
      const bytes = run("saveText()"),
        rng = run("R");
      assert.equal(run("loadText(__qaData)", bytes), true);
      assert.equal(run("R"), rng);
      run("tick(1)");
      assert.equal(run("G.me.hy[G.off]"), 3.5);
      assert.equal(run("expYrs()"), 10.6);
    },
  );
}
test("legacy credit never exceeds total service and other offices stay at ordinary weight", () => {
  const capped = career(5, 2, 9);
  assert.equal(capped("tick(1);G.me.hy[5]"), 2.25);
  const ordinary = career(0, 8, 3);
  assert.equal(ordinary("tick(1);expYrs()"), 8.25);
  assert.equal(ordinary("G.me.hy[0]"), 0.25);
});
test("recorded office years take precedence over the legacy estimate", () => {
  const run = career(1, 8, 6, { 1: 1, 5: 2 });
  assert.equal(run("tick(1);G.me.hy[1]"), 1.25);
  assert.equal(run("G.me.hy[5]"), 2);
});
