"use strict";
// Regression tests for the shipped desktop-preview runtime. The classic src/ harness is not used here.
const test = require("node:test");
const assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");
const harness = require("./harness");

function desktopGame() {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"CA",pt:"R",sd:159,nm:"Tester",ix:45,start:"office",se:"comp",age:40});MN.on=0;G.intro=0;G.en=null`);
  return { run };
}

test("desktop recognizes a former state representative filing for the original seat but not a first-time citizen", () => {
  const g = desktopGame();
  const former = g.run(`(()=>{
    G.off=-1;syncSeat();G.me.fld={pres:1};G.yrs=1.75;G.cash=0;
    G.n.q=12;G.run="seat";G.camp=null;ensureCamp();
    return {seat:balRoute("seat"),gov:balRoute("gov"),camp:G.camp&&{k:G.camp.k,fl:G.camp.fl,ph:G.camp.ph}};
  })()`);
  assert.equal(former.seat.est, true);
  assert.equal(former.seat.first, false);
  assert.equal(former.seat.ok, true);
  assert.equal(former.seat.route, "party");
  assert.equal(former.gov.ok, false, "a first run for governor still needs its own filing fee");
  assert.equal(former.camp.k, "seat");
  assert.equal(former.camp.fl, 0);
  g.run("G.n.q=13;campTick()");
  assert.equal(g.run("G.camp.fl"), 1);
  assert.equal(g.run("G.camp.ph"), "gen");
  assert.equal(g.run("G.me.fld.seat"), 1);

  const fresh = desktopGame();
  const citizen = fresh.run(`(()=>{
    G.off=-1;G.me.cit=1;G.me.held=0;G.me.fld={};G.me.gr={sig:0};G.cash=0;
    return balRoute("seat");
  })()`);
  assert.equal(citizen.est, false);
  assert.equal(citizen.first, true);
  assert.equal(citizen.ok, false, "a first-time citizen still has to petition");
});

test("desktop keeps former officials' donor network but applies the out-of-office penalty only to new citizens", () => {
  const g = desktopGame();
  const out = g.run(`(()=>{
    G.off=-1;G.me.cit=1;G.me.held=0;
    const fresh=fundAmt("seat",.5);
    G.me.held=1;
    const former=fundAmt("seat",.5);
    return {fresh,former};
  })()`);
  assert.equal(out.fresh, 15);
  assert.equal(out.former, 21);
  assert.ok(out.former > out.fresh, "a former officeholder keeps the donor relationships built in office");
});

test("the desktop climber contests the seat it can win and recovers a seat campaign after the 2028 election", () => {
  harness.load = () => { const run = runtime(ROOT); run("render=()=>{};startFresh();MN.on=0"); return { run }; };
  const { Bot } = require("../tools/qa/play/bot");
  const { STRATEGIES } = require("../tools/qa/play/strategies");
  const b = new Bot({ st: "CA", pt: "R", sd: 159, start: "office", se: "comp" }, { label: "climber" });
  for (let i = 0; i < 8; i++) {
    STRATEGIES.climber.quarter(b, i);
    if (i === 0) assert.equal(b.state().camp, "seat", "an unready presidential primary is not entered");
    b.tick();
  }
  assert.deepEqual(b.errors, []);
  assert.equal(b.state().camp, "seat", "the former representative returns to a State House campaign");
  assert.equal(b.g.run("G.run"), "seat");
});

test("desktop separates a payroll shortfall from negative campaign cash", () => {
  const g = desktopGame();
  const out = g.run(`(()=>{
    ensureCamp();G.cap=9;G.hq.mgr=1;G.cash=0;
    hqPay(G.camp);
    return {cash:G.cash,mgr:G.hq.mgr};
  })()`);
  assert.equal(out.mgr, 0, "the campaign releases the manager it cannot pay");
  assert.equal(out.cash, 0, "campaign cash is clamped at zero, not negative debt");
  assert.match(g.run("G.camp.log.map(x=>x.t).find(t=>/could not cover salaries/.test(t))||''"), /could not cover salaries/);
});

test("desktop saves without optional service and filing fields still load and restore former-legislator eligibility", () => {
  const g = desktopGame();
  const loaded = g.run(`(()=>{
    const saved=JSON.parse(saveText());
    delete saved.G.me.sv;
    delete saved.G.me.fld;
    saved.G.off=-1;saved.G.run="none";saved.G.yrs=2;
    const ok=loadText(JSON.stringify(saved));
    return {ok,route:balRoute("seat")};
  })()`);
  assert.equal(loaded.ok, true);
  assert.equal(loaded.route.est, true);
  assert.equal(loaded.route.ok, true);
});
