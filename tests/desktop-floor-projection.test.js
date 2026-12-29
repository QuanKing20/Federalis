"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");
function start() {
  const run = runtime(ROOT);
  run(
    'window.__CIR_REFINE__=false; render=()=>{}; startFresh(); newGame({st:"OH",pt:"D",sd:42,nm:"T",start:"office",age:40}); MN.on=0; G.intro=0; const testBill=G.bills.find(b=>b.ch==="SH"); testBill.st="calendar"',
  );
  return run;
}
test("the floor breakdown counts each voter once, including Present and undecided", () => {
  const run = start();
  for (const choice of [2, 1, 0]) {
    run('G.act["v"+testBill.id]=' + choice);
    const save = run("saveText()");
    const view = run('LGX.render("B")');
    const counts = view.match(
      /(\d+) likely yea, (\d+) undecided, (\d+) likely nay(?:, (1) present)? of (\d+) seats/,
    );
    assert.ok(counts);
    const [yes, swing, no, present, total] = counts
      .slice(1)
      .map((x) => Number(x || 0));
    assert.equal(total, run('members("SH").length'));
    assert.equal(yes + swing + no + present, total);
    assert.equal(present, Number(choice === 2));
    assert.equal(run("saveText()"), save);
  }
});
test("open promises control the player forecast until an explicit choice overrides them", () => {
  const run = start();
  run('const deal={bill:testBill.id,by:"me",st:"open",side:0};G.dl=[deal]');
  assert.equal(run("floorChoice(testBill)"), 0);
  const nay = run('LGX.render("B")');
  run("deal.side=1");
  const yea = run('LGX.render("B")');
  const count = (h) => Number(h.match(/(\d+) likely yea,/)[1]);
  assert.equal(count(yea), count(nay) + 1);
  for (const choice of [2, 1, 0]) {
    run('G.act["v"+testBill.id]=' + choice);
    assert.equal(run("floorChoice(testBill)"), choice);
    assert.equal(
      run("ballots([G.me],bv(testBill,testBill.p),testBill);G.me.v"),
      choice,
    );
  }
  run('delete G.act["v"+testBill.id];deal.st="lapsed"');
  assert.equal(run("floorChoice(testBill)"), undefined);
});
test("passage, suspension, cloture and committee forecasts use distinct thresholds", () => {
  const run = start();
  const rule = (ch, y, n, p, extra = {}, committee = false) =>
    run(
      "lgxThreshold(__qaData.b,__qaData.b.ch,Array(__qaData.total),__qaData.y,__qaData.n,__qaData.p,{i:__qaData.ideal},__qaData.committee)",
      {
        b: { ch, sp: { p: "D" }, ...extra },
        total: y + n + p,
        y,
        n,
        p,
        committee,
        ideal: run("vpOf()?.ideo??G.prs?.ideo??0"),
      },
    );
  assert.equal(rule("USH", 250, 185, 0, { sc: { all: 0.8 } }).need, 290);
  assert.equal(rule("USH", 250, 184, 1, { sc: { all: 0.8 } }).need, 290);
  assert.equal(
    rule("USH", 250, 185, 0, { sc: { all: 0.8 }, susp: 1 }).need,
    218,
  );
  assert.equal(rule("USS", 50, 49, 1, { clo: 1 }).need, 50);
  assert.equal(rule("USS", 50, 50, 0, { clo: 1 }).tie, true);
  assert.equal(rule("USS", 50, 50, 0).need, 60);
  assert.equal(rule("USS", 10, 9, 1, {}, true).need, 11);
});
test("Senate guidance distinguishes a new fiscal roll call from the cloture vote", () => {
  const run = start();
  run(
    'const fiscalBill={id:42,p:[{t:"tax"}],sp:{p:G.ld.USS.maj},ver:{}};G.recon=G.n.q-4;G.ld.USS.lead=0',
  );
  const line = () =>
    run('LGX.senateGate(fiscalBill,"USS",{y:50,need:60,required:50}).line');
  assert.match(line(), /50 would pass it outright/);
  assert.equal(
    run(
      'LGX.senateGate(fiscalBill,"USS",{y:50,need:60,required:51,passageTie:true}).state',
    ),
    "next",
  );
  assert.equal(
    run(
      'LGX.senateGate(fiscalBill,"USS",{y:50,need:60,required:51,passageTie:false}).state',
    ),
    "risk",
  );
  assert.match(line(), /10 short of cloture.*new vote.*break a tie/);
  assert.doesNotMatch(line(), /51/);
  for (const [block, reset] of [
    ["G.recon++", "G.recon--"],
    ["fiscalBill.ver.USS=[]", "delete fiscalBill.ver.USS"],
    ["G.act.r42=0", "delete G.act.r42"],
    ['fiscalBill.sp.p="X"', "fiscalBill.sp.p=G.ld.USS.maj"],
  ]) {
    run(block);
    assert.doesNotMatch(line(), /reconciliation/);
    run(reset);
  }
  assert.equal(run('LGX.senateGate(fiscalBill,"USS",{y:60}).state'), "risk");
  assert.equal(run('LGX.senateGate(fiscalBill,"USS",{y:64}).state'), "next");
});
