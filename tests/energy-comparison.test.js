"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {runtime, ROOT} = require("./desktop-runtime");

function metrics({en, pop}) {
  const g = en.g;
  const total = Object.values(g).reduce((sum, v) => sum + v, 0);
  return {
    price: en.p,
    rm: en.rm * 100,
    clean: total ? (g.win + g.sol + g.hyd + g.nuc) * 100 / total : NaN,
    coal: total ? g.coal * 100 / total : NaN,
    co2: en.co2 / pop,
    outages: en.H
  };
}
function display(value, digits, delta = false) {
  if (!Number.isFinite(value)) return "—";
  const magnitude = Math.abs(value).toFixed(digits);
  return (value < 0 && +magnitude ? "−" : delta && +magnitude ? "+" : "") + magnitude;
}
test("all state comparisons use actual grid readings and compute differences before rounding", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:7,nm:"Grid QA",start:"office",age:40});G.intro=0;MN.on=0;G.mm=[];tick(1)');
  const before = run("saveText()"), rng = run("R");
  const states = JSON.parse(run("JSON.stringify(Object.fromEntries(Object.entries(G.S).filter(([,v])=>v.en).map(([id,v])=>[id,{pop:v.pop,en:v.en}])))"));
  assert.equal(Object.keys(states).length, 50);
  const home = metrics(states.OH);
  for (const [id, state] of Object.entries(states)) {
    const html = run("ENSEL=__qaData;en107Map()", id);
    assert.match(html, /Low · .*linear-gradient\(90deg,.*High · /);
    const rows = new Map([...html.matchAll(/<tr data-en107-key="(\w+)">(.*?)<\/tr>/g)]
      .map(([,key, row]) => [key, [...row.matchAll(/<td>(.*?)<\/td>/g)].map(m => m[1])]));
    for (const [key, value] of Object.entries(metrics(state))) {
      const d = key === "outages" ? 0 : 1;
      assert.deepEqual(rows.get(key), [display(value,d),display(home[key],d),display(value-home[key],d,true)], id+" "+key);
    }
  }
  assert.equal(run("saveText()") === before, true);
  assert.equal(run("R"), rng);
});
