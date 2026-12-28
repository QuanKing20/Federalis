"use strict";
// After a lost primary the desk says the player still holds the seat, until when, and which bills die with the term.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
test("lost primary: the desk names the remaining term and the bills that would die", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  assert.equal(g.run("lastMonths()"), null, "nothing changes for a career that is not in this situation");
  g.run(`G.camp={out:"primary",k:"seat"}`);
  const before = g.run("saveText()");
  const t0 = g.run("officeSituation()");
  assert.match(t0, /You lost the Democratic primary, so you are not on the November ballot\./);
  assert.match(t0, /You remain State Representative until the winner takes the seat after the .* election\./);
  assert.match(t0, /None of your bills is moving/);
  assert.doesNotMatch(t0, /next general election is/);
  g.run(`const b=fileBill?0:0`);
  g.run(`G.bills.push({id:9001,t:"Library Act",sp:{id:0,p:"D"},cos:[],org:pch(),ch:pch(),st:"committee",ver:{},req:0})`);
  assert.match(g.run("lastMonths()"), /Your one live bill: none has a co-sponsor who can carry it on; “Library Act” dies with your term unless it passes first\. A bill that has not become law when its session ends is dead and must be filed again, whoever carries it\./);
  assert.equal(g.run("saveText()").length > 0, true);
  g.run(`G.bills=G.bills.filter(b=>b.id!=9001)`);
  assert.equal(g.run("saveText()"), before, "reading the text changes nothing");
});
test("the road from filing to signature never says 1 quarters", () => {
  const fs = require("fs"), s = fs.readFileSync(require("path").join(__dirname, "..", "desktop-preview", "src", "congress.js"), "utf8");
  assert.ok(!/G\.n\.q-\(b\.qn\|\|G\.n\.q\)==1\?"":"s"\} from filing/.test(s));
});
test("running for another office warns that the own-seat filing closes with the deadline", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  const t = JSON.parse(g.run(`JSON.stringify((()=>{return consequences("gov")})())`)).join(" ");
  assert.match(t, /You cannot run for both/); assert.match(t, /Filing for your own seat closes with the deadline for this race/);
});
