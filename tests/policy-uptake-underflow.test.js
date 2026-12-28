"use strict";
// Ported from main (1d1e06bc): permanent policies must not crash when their decay passes the subnormal range.
// Checked against both the classic src/ harness and the shipped desktop runtime.
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");

const classic = () => newGame().run;
const desktop = () => { const run = runtime(ROOT); run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0'); return run; };

for (const [name, make] of [["classic", classic], ["desktop", desktop]]) {
  test(`${name}: long-running credits reach full uptake even after the decay becomes subnormal`, () => {
    const run = make();
    assert.equal(run("rPower(.5,1074)"), Number.MIN_VALUE);
    assert.equal(run("rPower(.5,1075)"), 0);
    assert.equal(run("rPower(.4,1000)"), 0);
    for (const q of [773, 800, 1000]) {
      const revenue = run(`(()=>{
        const X={rev:0,adm:0,cp:0,co:0};
        PROV.credit.tk(h0(),{p:{amt:100},rt:{qa:${q}},out:{}},X,1,1000);
        return X.rev;
      })()`);
      assert.equal(revenue, -90);
    }
  });
}
