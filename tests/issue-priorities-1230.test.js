// What voters care about follows real polls (docs/research/issue-priorities.md), and a governor's staff do not bring the same agenda every year.
const test = require("node:test"), assert = require("node:assert");
const { newGame } = require("./desktop-hourly-harness.js");
const gov = (st, pt, sd) => { const run = newGame(st, pt, sd).run; run(`setExec("gov",G.me,"defeated");G.me.tm=1;G.off=1;syncSeat();exStale();officeStaffing()`); return run; };
test("the steady shares are the polls' shares", () => {
  const run = gov("OH", "D", 5), C = JSON.parse(run("JSON.stringify(CAREB)"));
  assert.deepEqual([C.hlt, C.edu, C.wel, C.inf], [.60, .57, .47, .42], "Pew, January 2023");
  assert.equal(C.hou, Math.round(.60 * 52 / 66 * 100) / 100, "healthcare's share times the Texas poll's 52 to 66");
});
test("a state's condition and new attention move the ranking, and asking changes nothing", () => {
  const run = gov("OH", "D", 5);
  run(`G.sal={};G.ex.ag.S.forEach(a=>a.perf=62);h0().h=5;h0().pov=11`);
  assert.equal(run("careTop().join()").slice(0, 7), "hlt,edu");
  const a = run("JSON.stringify(G)"); run("careTop();voterCare('hou')"); assert.equal(run("JSON.stringify(G)"), a);
  run("h0().h=10;G.sal={hou:1}"); assert.equal(run("careTop()[0]"), "hou");
  run("h0().h=5;G.sal={inf:3}"); assert.equal(run("careTop()[0]"), "inf");
});
test("the yearly agenda of a governor changes its subject", () => {
  let all = 0; const kinds = new Set();
  for (const [st, pt, sd] of [["TX", "R", 9], ["GA", "R", 3]]) {
    const run = gov(st, pt, sd), seen = new Map();
    for (let i = 0; i < 24; i++) {
      run("G.mm=[];tick(1);G.en=null"); if (+run("G.off") !== 1) break;
      for (const [id, k] of JSON.parse(run(`JSON.stringify(G.sx.st.filter(s=>s.k==="pag").map(s=>[s.id,s.d.k]))`))) seen.set(id, k);
    }
    const L = [...seen.values()]; all += L.length; L.forEach(k => kinds.add(k));
    for (let i = 1; i < L.length; i++) assert.notEqual(L[i], L[i - 1], `${st}: ${L.join(", ")}`);
  }
  assert.ok(all >= 4, `agendas seen: ${all}`); assert.ok(kinds.size >= 3, [...kinds].join());
});
test("a governor defies only an order that is in force, each order once, and never while the last card is open", () => {
  const run = newGame("OH", "D", 5).run;
  run(`setExec("pres",G.me,"defeated");G.me.tm=1;G.off=2;syncSeat();exStale();officeStaffing();G.gov.p=G.me.p==="D"?"R":"D";G.ex.ord=[];G.inbox=[]`);
  assert.equal(run(`briefItem("F","dispF",null);G.inbox.filter(i=>i.sub==="dispF").length`), 0, "no order, no refusal");
  run(`G.ex.ord=[{id:9001,l:"F",st:"active",nm:"Fair Rents Order",q:G.n.q,by:0},{id:9002,l:"F",st:"void",nm:"Old Order",q:G.n.q,by:0}];briefItem("F","dispF",null)`);
  const card = JSON.parse(run(`JSON.stringify(G.inbox.filter(i=>i.sub==="dispF"))`));
  assert.equal(card.length, 1); assert.match(card[0].body, /will not enforce your order “Fair Rents Order”/);
  assert.equal(run(`briefItem("F","dispF",null);G.inbox.filter(i=>i.sub==="dispF").length`), 1, "the same order is not refused twice");
});
