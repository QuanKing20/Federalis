"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");
function start() {
  const run = runtime(ROOT);
  run(
    'render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:861271,nm:"Audit",age:40,start:"office",ix:-40,se:"comp"});MN.on=0;G.intro=0',
  );
  return run;
}
test("a fully funded cut leaves no phantom reserve or arrears after a reload", () => {
  const run = start();
  run("for(let i=0;i<30;i++) tick(true)");
  assert.ok(run("G.S.MA.res>0"));
  assert.ok(run("loadText(saveText())"));
  run("tick(true)");
  assert.ok(run("G.S.MA.cutq>0&&G.S.MA.cutq<CUTCAP"));
  assert.equal(run("G.S.MA.res"), 0);
  assert.equal(run("G.S.MA.arq"), 0);
  assert.equal(run("G.S.MA.ec.led.res"), 0);
  run("tick(true)");
  assert.equal(run("G.S.MA.arq"), 0);
});
test("a reachable target repays one quarter of arrears and a capped cut leaves the shortfall", () => {
  for (const [amount, capped] of [
    [-10, false],
    [-10000, true],
  ]) {
    const run = start();
    const x = JSON.parse(
      run(
        `(()=>{const s=G.S.MA; s.res=${amount};s.arq=0;s.oth+=100;stepS(s,G.n);return JSON.stringify({cut:s.cutq,cap:CUTCAP,res:s.res,arq:s.arq,net:(s.rv-s.tot)/4})})()`,
      ),
    );
    assert.ok(x.cut > 0);
    assert.equal(x.cut === x.cap, capped);
    assert.ok(Math.abs(x.res - (amount + x.net)) < 1e-8);
    if (capped) assert.ok(x.res < amount * 0.75);
    else assert.equal(x.res, amount * 0.75);
    assert.equal(x.arq, 1);
  }
});
test("surge funding breaks rounding ties by category order without masking a real lead", () => {
  const run = start();
  for (const [scores, expected] of [
    [
      [
        0.9070537717481124, 0.9070537717481124, 0.9070537717481124,
        0.9070537717481125,
      ],
      "edu",
    ],
    [
      [
        0.907053771748113, 0.9070537717481131, 0.9070537717481131,
        0.9070537717481131,
      ],
      "edu",
    ],
    [[1, 1, 1, 1.000000001], "hou"],
    [[1, 1.25, 1.25, 1], "inf"],
  ]) {
    const result = JSON.parse(
      run(`(()=>{const [edu,inf,wel,hou]=${JSON.stringify(scores)};
 const s={b:{edu:1,inf:1,wel:1,hou:1,hlt:500},sp:{edu,inf,wel,hou,hlt:1000}};
 return JSON.stringify(ORD.surge.P(s,"hlt"))})()`),
    );
    assert.deepEqual(
      result.map((p) => [p.k, p.d]),
      [
        ["hlt", 30],
        [expected, -30],
      ],
    );
  }
});
test("offsets charge the next twentieth only for a real shortfall", () => {
  const run = start();
  const rows = JSON.parse(
    run(`JSON.stringify((()=>{
 const s=h0(),rates=[0.3,0.300000001,0.299999999,0.35];
 return Array.from({length:24},(_,i)=>{
 s.w=50+i/3;
 return rates.map(d=>{
 const P=[{t:"tax",k:"inc",d:-d,o:1}];
 const option=amendOpts({ec:"tax"},P).find(a=>a.id==="ofinc");
 return option.fn(P)[1].d;
 });
 });
 })())`),
  );
  for (const row of rows) assert.deepEqual(row, [0.3, 0.35, 0.3, 0.35]);
});
test("housing reports book quarterly spending to cents without rounding the simulation", () => {
  const run = start();
  const result = JSON.parse(
    run(`JSON.stringify((()=>{
 const s={reg:5},it={p:{cost:150000,units:9000,len:12},rt:{qa:0},out:{}};
 const X={hb:0,cost:0,adm:0},P=1000000;
 const rows=[];
 for(const rat of [0.81234567891,0.98765432109,0.9999999999]){
  const prev=X.cost;
  PROV.housing.tk(s,it,X,rat,P);
  rows.push({charge:(X.cost-prev)*P/4,reported:it.out.spent});
 }
 return rows;
 })())`),
  );
  let cents = 0;
  for (const row of result) {
    assert.ok(Math.abs(row.charge * 100 - Math.round(row.charge * 100)) > 1e-5);
    cents += Math.round(row.charge * 100);
    assert.equal(row.reported, cents / 100);
  }
});
