"use strict";
// Every page that says how many bills are before the legislature says the same number: state bills for a state career, federal ones in Congress and the White House.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("state and federal bills are counted apart, and the lawbook's own list agrees", () => {
  const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"comp",nm:"Dana Whitfield",age:40,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;for(let i=0;i<3;i++){G.inbox=[];if(G.en)enClose();tick(1);G.mm=[]}`);
  const all = run("G.bills.length"), st = run("billsNow(false)"), fed = run("billsNow(true)");
  assert.ok(st > 0 && fed > 0, st + " state, " + fed + " federal"); assert.ok(st + fed <= all); assert.equal(run("billsNow()"), st);
  assert.match(run("lawPendingH()"), new RegExp(">" + st + " bills? not yet law<"));
  run("G.off=2"); assert.equal(run("billsNow()"), fed); run("G.off=4"); assert.equal(run("billsNow()"), fed);
});
test("no page counts every bill and calls it the legislature's", () => {
  for (const f of ["chamber-ch59.js", "chamber-ch63.js", "chamber-ch67.js", "chamber-ch70.js"]) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, "src", f), "utf8"), /\(G\.bills \|\| \[\]\)\.length/, f);
});
