"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");

test("the final filing review spans the workspace and appears only once", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();
    newGame({st:"OH",pt:"D",sd:45123,ix:-40,se:"comp",nm:"Jordan Lane",start:"office",pri:["edu","hlt"]});
    G.intro=0;MN.on=0;vD();an()`);
  const editing = run("vD()");
  assert.match(editing, /id="dbtn"/);
  assert.doesNotMatch(editing, /class="c dfconf"/);
  const reviewing = run("dfReview();vD()");
  const start = reviewing.indexOf('class="c dfconf"');
  const end = reviewing.indexOf('class="cols draft-columns"');
  assert.ok(start >= 0 && start < end);
  assert.match(reviewing.slice(start, end), /File this bill[\s\S]+Return to editing/);
  assert.equal(reviewing.split('onclick="intro()"').length, 2);
  assert.doesNotMatch(run("DRC=0;vD()"), /class="c dfconf"/);
});
