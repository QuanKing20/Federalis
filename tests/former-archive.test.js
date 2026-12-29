"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");
function setup() {
  const run = runtime(ROOT);
  run(
    `render=()=>{};newGame({st:"OH",pt:"D",ix:-40,se:"comp",sd:861271,nm:"Archive QA",age:40});tab="People";PCH="FORMER";for(let i=0;i<97;i++){const id=90000+i,m={...G.leg[1],id,nm:i===96?"José Archive Unique":"Archive Member "+i,p:"D",st:"OH",job:"Teacher",hi:0,out:{how:"retired",q:i}};delete m.now;G.pool[id]=m}formerReset()`,
  );
  return run;
}
test("former archive visits every unique officeholder in bounded pages, no state or RNG mutation", () => {
  const run = setup(),
    before = run("saveText()"),
    all = JSON.parse(run("JSON.stringify(former().map(m=>m.id))"));
  const seen = [];
  const pages = run("formerResults().pages");
  for (let i = 0; i < pages; i++) {
    const page = JSON.parse(run("JSON.stringify(formerResults())"));
    assert.equal(page.page, i);
    assert.ok(page.rows.length <= 24);
    seen.push(...page.rows.map((m) => m.id));
    run("formerTurn(1)");
  }
  assert.deepEqual(seen, all);
  assert.equal(new Set(seen).size, all.length);
  assert.equal(run("formerResults().page"), pages - 1);
  assert.equal(run("saveText()"), before);
});
test("former archive search covers past first page, accent-insensitive name, party and status, empty and reset", () => {
  const run = setup(),
    before = run("saveText()");
  run('formerPage=8;formerSearch("jose unique")');
  assert.equal(run("formerResults().page"), 0);
  assert.equal(run("formerResults().count"), 1);
  assert.equal(run("formerResults().rows[0].id"), 90096);
  run('formerSearch("teacher retired democratic")');
  assert.equal(run("formerResults().count"), 97);
  run('formerSearch("unmatched sentinel")');
  assert.equal(run("formerResults().count"), 0);
  assert.equal(run("formerResults().pages"), 1);
  assert.match(run("formerRowsH(formerResults())"), /No one matches/);
  run("formerReset()");
  assert.equal(run("formerResults().page"), 0);
  assert.equal(run("formerResults().count"), run("former().length"));
  assert.equal(run("saveText()"), before);
});
