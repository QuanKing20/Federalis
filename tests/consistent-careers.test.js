"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");
const { Bot } = require("../tools/qa/play/bot");
const { STRATEGIES } = require("../tools/qa/play/strategies");

test("the first divergent economic value and random selections match the portable replay", () => {
  const g = newGame("OH", "D", 108);
  assert.equal(g.run("G.S.PA.ec.R.lwE"), 0.20938140683975476);
  assert.equal(g.run("rPower(1.025,11.25)"), 1.3202114215869514);
  assert.equal(g.run("rPower(0,3)"), 0);
  assert.equal(g.run("rPower(-0,3)"), -0);
  assert.equal(g.run("rPower(-2,3)"), -8);
  const result = g.run(`(()=>{
    R=15;
    const list=[1,2,3,4];
    const winner=rPickTop([1,2,3,4,5,6,7],x=>x);
    return JSON.stringify([winner,rShuffle(list),list,R]);
  })()`);
  assert.deepEqual(JSON.parse(result), [4,[4,1,2,3],[1,2,3,4],-127882379]);
});

test("filing quotes the national price and warns only about pending sponsor-dependent bills", () => {
  const g = newGame("OH", "D", 108);
  const text = g.run(`(()=>{
    const bill={sp:{id:0},org:"SH",st:"committee",t:"Pending Act"};
    G.bills=[bill,{...bill,st:"exec",t:"Approved Act"},{...bill,req:1,t:"Request"},
      {...bill,sp:{id:42},t:"Other Act"},{...bill,st:"law",t:"Enacted Act"}];
    return consequences("pres").join(" ");
  })()`);
  assert.match(text,/Pending Act/);
  assert.doesNotMatch(text,/Approved Act|Other Act|Enacted Act|Request/);
  assert.ok(text.includes("$"+g.run('adAmt({k:"pres",st:G.home},0,"nat")')+"k"));
  assert.doesNotMatch(g.run('consequences("seat").join(" ")'),/Pending Act/);
  assert.match(g.run('consequences("none").join(" ")'),/Pending Act/);
});

test("election night reflects a simultaneous seat loss after losing the primary", () => {
  const b = new Bot({st:"OH",pt:"D",sd:108,start:"office",se:"comp"}, {label:"seat expiry",controlled:false});
  // Set up the reported situation directly: a sitting State House member running for President.
  b.g.run("setRun('pres')");
  assert.equal(b.state().camp, "pres");
  for (let i=0;i<7;i++) b.tick();
  assert.deepEqual(b.errors,[]);
  assert.equal(b.state().off,-1);
  const message=b.g.run("G.en.cons");
  assert.doesNotMatch(message,/keep your current office/);
  assert.match(message,/primary/);
  assert.match(message,/next campaign/);
});

test("a quiet campaign gets relevant advice and a campaign with town halls does not", () => {
  const g=newGame();
  const report = n => g.run(`consq({nom:{D:G.me},th:${n},cs:{0:{sp:0}}},{winner:{nm:"Rival"}})`);
  assert.match(report(0),/town hall/);
  assert.doesNotMatch(report(2),/town hall/);
});

test("campaign theme favors the most enacted issue and breaks ties by key", () => {
  const g=newGame();
  assert.equal(g.run('G.me.acc=[{iss:["inf","edu"]},{iss:["inf"]}];theme().k'),"inf");
  assert.equal(g.run('G.me.acc.reverse();theme().k'),"inf");
  assert.equal(g.run('G.me.acc=[{iss:["inf","edu"]}];theme().k'),"edu");
});

test("long-running credits reach full uptake even after the decay becomes subnormal", () => {
  const g = newGame();
  assert.equal(g.run("rPower(.5,1074)"), Number.MIN_VALUE);
  assert.equal(g.run("rPower(.5,1075)"), 0);
  assert.equal(g.run("rPower(.4,1000)"), 0);
  for (const q of [773,800,1000]) {
    const revenue = g.run(`(()=>{
      const X={rev:0,adm:0,cp:0,co:0};
      PROV.credit.tk(h0(),{p:{amt:100},rt:{qa:${q}},out:{}},X,1,1000);
      return X.rev;
    })()`);
    assert.equal(revenue,-90);
  }
});

test("Texas election keeps the contested incumbent out of concurrent chamber promotions", () => {
  const b = new Bot({st:"TX",pt:"R",sd:119,start:"office",se:"comp"}, {label:"dual candidacy",controlled:false});
  for (let i=0;i<40;i++) {
    STRATEGIES.chaos.quarter(b,i);
    if (i===38) {
      // The seat holder depends on earlier election outcomes. Exercise member 120 separately below.
      assert.ok(b.g.run("reservedSeat(G.camp.seat)"));
    }
    b.tick();
  }
  assert.deepEqual(b.errors,[]);
  assert.ok(b.g.run("CHALL.flatMap(members).every(m=>m.P||!pool()[m.id])"));
  assert.ok(b.g.run("G.off!==0 || members('SH').includes(G.me)"));
});

test("Texas member 120 cannot enter either Senate nomination path while defending a contested seat", () => {
  const g=newGame("TX","R",119);
  g.run(`
    G.n.q=38;G.off=-1;syncSeat();
    const target=G.leg.find(m=>m.id===120);
    G.me.dl=target.dl;G.run='seat';ensureCamp();
    const inc=G.sen.find(m=>m.p!==target.p);
    Object.assign(inc,{sc:1,yrs:24,cash:5,dl:target.dl});
    Object.assign(target,{amb:1,yrs:12,cash:300,rsk:1});
    const openSeat=()=>nominee("SS",target.p,{dl:target.dl,st:G.home}).w.id;
    const challenge=()=>mdChallenger("SS",target.p,inc)?.w.id;
    const race=G.camp;G.camp=null;
  `);
  assert.equal(g.run("openSeat()"),120);
  assert.equal(g.run("challenge()"),120);
  g.run("G.camp=race");
  assert.equal(g.run("G.camp.seat.id"),120);
  assert.ok(g.run("reservedSeat(target)"));
  assert.notEqual(g.run("openSeat()"),120);
  assert.notEqual(g.run("challenge()"),120);
});
