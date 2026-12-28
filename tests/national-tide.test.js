// The national tide: size and disclosure (docs/research/national-tide.md). A presidential year has no standing penalty; a midterm keeps one.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./desktop-runtime.js");
const fresh = (st = "OH", pt = "R", sd = 1) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"T",start:"office",age:40});MN.on=0;G.intro=0`); return run; };
test("a calm presidential year carries no standing tide against the president's party", () => {
  const run = fresh();
  assert.equal(run('natTide({u:4,mood:0,pp:"R"},2028).s'), 0);
  assert.equal(run('natTide({u:4,mood:0,pp:"D"},2032).s'), 0);
});
test("a calm midterm year costs the president's party 3.0 points of tide (1.35 in a legislative race)", () => {
  const run = fresh();
  assert.equal(run('natTide({u:4,mood:0,pp:"R"},2030).s'), 3);
  assert.equal(run('+(natTide({u:4,mood:0,pp:"R"},2030).s*TWS.seat).toFixed(2)'), 1.35);
});
test("unemployment above 4.4% and a negative mood raise the tide in any year; a good economy does not lower it below zero", () => {
  const run = fresh();
  assert.ok(run('natTide({u:6,mood:0,pp:"R"},2028).s') > 1.5);
  assert.ok(run('natTide({u:4,mood:-1,pp:"R"},2028).s') > 1);
  assert.equal(run('natTide({u:3,mood:1,pp:"R"},2028).s'), 0);
  assert.ok(run('natTide({u:6,mood:-1,pp:"R"},2030).s') > run('natTide({u:6,mood:-1,pp:"R"},2028).s'));
});
test("the vote model's National tide term follows natTide and favors the party out of the White House", () => {
  const run = fresh();
  const t = JSON.parse(run(`(()=>{G.n.u=6;G.n.mood=-1;const C=buildContest("seat",2028);const x=termsOf(C,{late:1}).x.P.find(p=>p[0]=="National tide");return JSON.stringify([x[1],natTide().s*TWS.seat,G.n.pp])})()`));
  assert.equal(t[2], "R"); assert.ok(t[0] > 0, "positive for the Democrat when the president is a Republican"); assert.equal(+t[0].toFixed(2), +t[1].toFixed(2));
});
test("the player is told the live number, who it favors, and that it can change", () => {
  const run = fresh();
  assert.match(run("tideH(null,2028)"), /about neutral for a legislative race/);
  run("G.n.u=6;G.n.mood=-1");
  const h = run("tideH(null,2028)");
  assert.match(h, /leaning toward Democrats/); assert.match(h, /Republicans who hold the White House/); assert.match(h, /moves with unemployment/);
  assert.match(h, new RegExp(String(run("+(natTide().s*TWS.seat).toFixed(1)")).replace(".", "\\.") + " points"));
  run("G.n.pp='D'"); assert.match(run("tideH(null,2028)"), /leaning toward Republicans/);
});
test("setup tells the player the starting environment before they pick a party, and it matches a fresh game", () => {
  const run = fresh();
  const h = run("setupTideH()");
  assert.match(h, /neutral for a legislative race/); assert.match(h, /Republicans hold the White House/); assert.match(h, /1\.4 points/);
  assert.equal(run("natTide().s"), run("natTide({u:4,mood:0,pp:'R'},2027).s"), "the setup figures give the same tide as the game's real start");
  assert.equal(run("G.n.pp"), "R");
});
test("the Elections tab leads with the national environment, for every layout", () => {
  const run = fresh();
  run("tab='Elections'");
  assert.match(run("electionsView()"), /National environment/);
  assert.match(run("electionsView()"), /\(2028 election\)/);
});

test("careers saved before the change retain their election baseline", () => {
 const run=fresh();
 run("delete G.tideVersion;G.n.u=4;G.n.mood=0");
 assert.equal(run("natTide(G.n,2028).s"),1.2);
 assert.equal(run("natTide(G.n,2030).s"),3);
 assert.equal(run("natTide({u:4,mood:0,pp:'R'},2028).s"),0);
});
