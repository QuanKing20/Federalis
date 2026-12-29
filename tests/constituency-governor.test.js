"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { load, newGame } = require("./harness");
const governor = (st = "OH", pt = "D", sd = 21) => {
  const g = load();
  g.run(
    `newGame({st:${JSON.stringify(st)},pt:${JSON.stringify(pt)},sd:${sd},ix:${pt === "D" ? "-40" : "40"},se:"comp",nm:"Dana Whitfield",start:"office"})`,
  );
  g.run(
    "G.intro=0;G.plat=['edu','hlt'];G.inbox=[];G.en=null;G.off=1;syncSeat();setExec('gov',G.me);G.cap=4",
  );
  return g;
};

test("in process: loading a governor's save changes no stored field, and the quarter reconciles it", () => {
  const g = governor();
  // The save the defect produced: the office was changed outside syncSeat, so the stored district is the old ward.
  g.run(
    "G.me.dst={ar:'inner',dl:4.5,inc:1.12,ind:2,nm:'Old Ward',no:9};G.me.dl=4.5;G.me.ar='inner'",
  );
  const t = g.run("saveText()");
  assert.ok(g.run(`loadText(${JSON.stringify(t)})`));
  assert.equal(g.run("saveText()"), t, "loading changed a stored field");
  assert.equal(g.run("G.me.dl"), 4.5, "the stored lean was rewritten");
  assert.equal(g.run("G.me.dst.nm"), "Old Ward");
  g.run("tick(1)");
  assert.equal(
    g.run("G.me.dst.lv"),
    1,
    "the next quarter did not derive the statewide constituency",
  );
  assert.equal(
    g.run("G.me.dl"),
    g.run("G.S.OH.lean"),
    "the state's lean was not adopted after the reconciliation",
  );
  // From then on the record is consistent, so loading is a no-op again.
  const t2 = g.run("saveText()");
  assert.ok(g.run(`loadText(${JSON.stringify(t2)})`));
  assert.equal(g.run("saveText()"), t2);
});

test("installing an executive establishes a stable constituency", () => {
  // The governor fixture the Executive preview run used: setExec only, no syncSeat.
  const g = load();
  g.run(
    'newGame({st:"OH",pt:"D",sd:21,ix:-40,se:"comp",nm:"Dana Whitfield",start:"office"});G.intro=0;G.en=null;G.off=1;setExec("gov",G.me)',
  );
  assert.equal(
    g.run("G.me.dst.lv"),
    1,
    "a governor installed by setExec alone keeps a legislative district",
  );
  const t = g.run("saveText()");
  assert.ok(g.run(`loadText(${JSON.stringify(t)})`));
  assert.equal(
    g.run("saveText()"),
    t,
    "that governor's save still changes on load",
  );
});

const fresh = (seed = 42, st = "OH", pt = "D") => {
  const g = newGame(st, pt, seed);
  g.run("render=function(){}");
  return g;
};

// ---- governors are judged against the nation, not a fixed 5% unemployment anchor (integration blocker #113)
test("governor approval benchmarks the state against the national economy: a uniform national level moves nobody", () => {
  const mean = (uNat, hNat) => {
    const g = fresh(5);
    g.run(
      `(()=>{G.n.u=${uNat};G.n.h=${hNat};G.n.mood=0;for(const s of Object.values(G.S)){s.u=${uNat};s.h=${hNat};s.mood=0}for(const id of Object.values(G.sx.gv)){const m=who(id);if(m){m.ap=50;m.gq=9999}}govTick()})()`,
    );
    return g.run(
      "(()=>{const a=Object.values(G.sx.gv).map(id=>who(id).ap);return a.reduce((x,y)=>x+y,0)/a.length})()",
    );
  };
  const lo = mean(3, 3.5),
    hi = mean(8, 7);
  assert.ok(
    Math.abs(lo - 50) < 1.5 && Math.abs(hi - 50) < 1.5,
    `same-as-nation states sit at the neutral 50 whatever the national level: ${lo.toFixed(2)} (u 3) and ${hi.toFixed(2)} (u 8)`,
  );
});
test("governor approval: a state worse than the nation sours on its governor, one better than the nation warms to them", () => {
  const ap = (d) => {
    const g = fresh(5);
    g.run(
      `(()=>{G.n.u=5;G.n.h=5;G.n.mood=0;for(const s of Object.values(G.S)){s.u=5;s.h=5;s.mood=0}G.S.TX.u=${5 + d};for(const id of Object.values(G.sx.gv)){const m=who(id);if(m){m.ap=50;m.gq=9999}}govTick()})()`,
    );
    return g.run("who(G.sx.gv.TX).ap");
  };
  const worse = ap(3),
    better = ap(-3);
  assert.ok(
    worse < 50 - 0.15 * 3.2 * 3 + 4 &&
      better > 50 + 0.15 * 3.2 * 3 - 4 &&
      better - worse > 2.5,
    `worse ${worse.toFixed(1)}, better ${better.toFixed(1)}`,
  );
});

test("a stale governor district follows the same 20 quarters with or without a reload", () => {
  const live = governor(),
    resumed = load();
  live.run(
    "G.me.dst={ar:'inner',dl:4.5,inc:1.12,ind:2,nm:'Old Ward',no:9};G.me.dl=4.5;G.me.ar='inner'",
  );
  const save = live.run("saveText()");
  assert.ok(resumed.run("loadText(" + JSON.stringify(save) + ")"));
  for (let i = 0; i <= 20; i++) {
    if (i)
      for (const g of [live, resumed])
        g.run("G.mm=[];G.en=null;G.inbox=[];tick(1)");
    assert.equal(
      live.run("R"),
      resumed.run("R"),
      "random stream differs at Q" + i,
    );
    assert.ok(
      live.run("saveText()") === resumed.run("saveText()"),
      "saved state differs at Q" + i,
    );
  }
});
test("a legacy save without a district receives a constituency exactly once", () => {
  const g = governor();
  const old = g.run("delete G.me.dst;saveText()");
  assert.ok(g.run("loadText(" + JSON.stringify(old) + ")"));
  assert.equal(g.run("G.me.dst.lv"), 1);
  const repaired = g.run("saveText()");
  assert.ok(g.run("loadText(" + JSON.stringify(repaired) + ")"));
  assert.ok(g.run("saveText()") === repaired);
});
