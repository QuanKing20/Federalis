"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { load } = require("./harness");

function game(st, start = "office") {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"R",sd:"147",se:"comp",nm:"Tester",ix:45,start:"${start}",pri:["edu"]});
    render=()=>{};`);
  return g;
}

test("a former state representative who ran for higher office can file for the original seat", () => {
  const g = game("CA");
  g.run(`G.off=-1;syncSeat();G.me.fld={pres:1};G.yrs=1.75;G.cash=0;
    G.n.q=12;G.run="seat";G.camp=null;ensureCamp()`);
  assert.equal(g.run("balRoute('seat').route"), "party");
  assert.equal(g.run("balRoute('gov').ok"), false);
  g.run("G.n.q=13;campTick()");
  assert.equal(g.run("G.camp.fl"), 1);
  assert.equal(g.run("G.camp.ph"), "gen");
  assert.equal(g.run("G.me.fld.seat"), 1);
});

for (const start of ["citizen", "organizer"]) {
  test(`${start} starts still have to qualify for the state House`, () => {
    const g = game("CA", start);
    g.run("G.cash=0;G.me.gr.sig=0");
    assert.equal(g.run("balRoute('seat').ok"), false);
    g.run("G.me.gr.sig=balOf(G.home,'seat').sig");
    assert.equal(g.run("balRoute('seat').route"), "petition");
  });
}

for (const off of [0, -1]) {
  test(`a missed deadline ends the campaign for one election (office ${off})`, () => {
    const g = game("TX");
    g.run(`G.off=${off};syncSeat();G.me.aff="I";G.cash=.25;G.n.q=4;
      G.run="seat";G.camp=null;ensureCamp();const race=G.camp;
      const invite=post("run",{key:"run",yr:2028,t:"Run again"});
      G.n.q=5;campTick()`);
    assert.equal(g.run("race.dead"), 1);
    assert.equal(g.run("race.hist.length"), 0);
    assert.equal(g.run("race.ph"), "prim");
    assert.equal(g.run("G.cash"), .25);
    assert.equal(g.run("invite.st"), "expired");
    assert.equal(g.run("G.run"), "none");
    const view = g.run("CD.ask='none';cdView()");
    assert.match(view, /Filing deadline missed/);
    assert.doesNotMatch(view, /Your decision|Sitting out the 2028 election/);
    assert.match(g.run("detailH('seat',NEXTY())"), /filing deadline has passed/i);
    g.run("G.n.q=6;G.cash=10;setRun('none');setRun('seat')");
    assert.match(g.run("msg"), /filing deadline/);
    g.run("campTick()");
    assert.equal(g.run("G.camp"), null);
    assert.equal(g.run("G.me.nr.missed"), 1);
    assert.equal(g.run("G.inbox.filter(i=>i.key=='miss2028').length"), 1);
    g.run("G.n.q=7;elect(2028);G.n.q=8;G.cash=10;ensureCamp()");
    assert.equal(g.run("G.camp.yr"), 2030);
    assert.ok(g.run("balFile(G.camp)"));
    assert.equal(g.run("G.camp.pty"), 0);
  });
}
