// The drafting desk says, in live seat counts, who runs the chambers a bill must pass and what that means for a first bill.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const go = (st, pt) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0`); return run; };
test("both chambers held by the player's party: counts and the clearest-road line, no promise", () => {
  const run = go("CA", "D"), t = run("dfControl()"), n = x => run(`members("${x}").filter(m=>m.p=="D").length`);
  assert.match(t, new RegExp(`Democrats hold the State Assembly \\(${n("SH")}–`)); assert.match(t, /Your party runs both chambers/); assert.match(t, /never certain/);
  assert.match(run("vD()"), /dfctl/);
});
test("a Republican in Texas starts with a Democratic House and a Republican Senate: the line says the bill must pass both", () => {
  const t = go("TX", "R")("dfControl()");
  assert.match(t, /Democrats hold the State House \(83–67\)/); assert.match(t, /Republicans hold the State Senate \(19–12\)/); assert.match(t, /your party runs only one/);
});
test("Nebraska's single chamber is described as one chamber, and a practice desk shows nothing", () => {
  const run = go("NE", "R"), t = run("dfControl()");
  assert.equal(+run('members("SS").length'), 0, "Nebraska has one chamber");
  assert.match(t, /hold the Legislature \(\d+–\d+\)\. Your party runs this chamber/); assert.doesNotMatch(t, /both chambers/);
  run("G.off=-1"); assert.equal(run("dfControl()"), "");
});

test("a tied chamber is called tied, not held by a party", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"CA",pt:"D",sd:7,nm:"T",start:"office",age:40});MN.on=0;G.intro=0');
  run("(()=>{const m=members('SH'),d=m.filter(x=>x.p=='D'),r=m.filter(x=>x.p=='R'),n=Math.min(d.length,r.length);m.forEach(x=>x.p='I');d.slice(0,n).forEach(x=>x.p='D');r.slice(0,n).forEach(x=>x.p='R')})()");
  const h = run("dfControl().replace(/<[^>]+>/g,'')");
  assert.match(h, /The State Assembly is tied \(12–12\)/); assert.doesNotMatch(h, /hold the State Assembly \(12–12\)/);
});
