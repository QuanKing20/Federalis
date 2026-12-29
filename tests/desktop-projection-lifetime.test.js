"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");
function start() {
  const run = runtime(ROOT);
  run(
    'window.__CIR_REFINE__=false;render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"Projection QA",start:"office",age:40});MN.on=0;G.intro=0',
  );
  return run;
}
test("advancing the quarter releases unused state projection snapshots without deleting history", () => {
  const run = start();
  for (let i = 0; i < 16; i++) run("G.en=null;tick(1)");
  const q = run("G.n.q"),
    save = run("saveText()"),
    r = run("R");
  run("for(const s of Object.values(G.S))pjBase(s,G.n.q)");
  assert.equal(run("Object.values(G.S).filter(s=>PJB.has(s)).length"), 50);
  assert.ok(
    run(
      "Object.values(G.S).reduce((n,s)=>n+PJB.get(s).sig.length+PJB.get(s).json.length,0)",
    ) > 100000,
  );
  assert.equal(run("saveText()"), save);
  assert.equal(run("R"), r);
  run("G.en=null;tick(1)");
  assert.equal(run("G.n.q"), q + 1);
  assert.equal(
    run(
      "Object.values(G.S).filter(s=>{const e=PJB.get(s);return e&&e.q!==G.n.q}).length",
    ),
    0,
  );
  assert.ok(run("G.S.OH.hist.length") >= 16);
});
test("matching quarter retains valid results and a direct quarter jump invalidates all old states", () => {
  const run = start();
  const r = run("R"),
    save = run("saveText()");
  run("pjBase(G.S.OH,G.n.q);pjBase(G.S.PA,G.n.q)");
  const first = run("JSON.stringify(PJB.get(G.S.OH))");
  assert.equal(
    run("JSON.stringify(pjBase(G.S.OH,G.n.q))"),
    run("PJB.get(G.S.OH).json"),
  );
  assert.equal(run("JSON.stringify(PJB.get(G.S.OH))"), first);
  assert.equal(run("R"), r);
  assert.equal(run("saveText()"), save);
  run("G.n.q++;pjBase(G.S.OH,G.n.q)");
  assert.equal(run("PJB.has(G.S.PA)"), false);
  assert.equal(run("PJB.get(G.S.OH).q"), run("G.n.q"));
  const fresh = run(
    "JSON.stringify(pjBase(JSON.parse(JSON.stringify(G.S.OH)),G.n.q))",
  );
  assert.equal(run("JSON.stringify(pjBase(G.S.OH,G.n.q))"), fresh);
  assert.equal(run("R"), r);
});
