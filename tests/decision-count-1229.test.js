"use strict";
// One count of decisions everywhere (DQuann, 2026-12-29: "Office says 6 and Executive says 9 for the same president"). officeWork().total is the only count: the Office list, the side menu,
// the bottom bar, the Executive page and Stories read it, and a page that shows only a part of it names the rest.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const start = (st, sd, off) => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;setExec("${off === 1 ? "gov" : "pres"}",G.me,"defeated");G.off=${off};syncSeat();exStale();officeStaffing()`); return g; };
const READ = `(()=>{ST.shell=1;const l=exLv(),W=officeWork(),before=JSON.stringify(G),h=xgMatters(xgCtx(l,l));const mine=[...h.matchAll(/(?:Waiting for your signature|Needs your decision) <b>(\\d+)</g)].reduce((a,x)=>a+ +x[1],0),more=+((h.match(/(\\d+) more decisions? waits? on/)||h.match(/(\\d+) more decisions? wait/)||[])[1]||0);
  return JSON.stringify({total:W.total,office:dkNeed(dkQueue(W)),mine,more,need:execNeeds(l),empty:cabOpen(l).length,pure:before===JSON.stringify(G),bar:+((shellDecH(W.total).match(/<b>(\\d+)</)||[])[1])})})()`;
test("Executive plus the rest named beside it equals the Office count, for governors and presidents over two years", () => {
  let many = 0, checked = 0;
  for (const [st, sd, off] of [["OH", 5, 1], ["MI", 21, 1], ["OH", 5, 2], ["CA", 21, 2], ["NY", 5, 1]]) { const g = start(st, sd, off);
    for (let q = 0; q < 8; q++) { g.run("G.en=null;G.mm=[];tick(1)"); if (+g.run("G.off") !== off) break;
      const r = JSON.parse(g.run(READ)), at = `${st} ${off} quarter ${q}: ${JSON.stringify(r)}`; checked++; if (r.empty > 1) many++;
      assert.equal(r.office, r.total, at); assert.equal(r.mine + r.more, r.total, at); assert.equal(r.bar, r.total, at); assert.ok(r.pure, "drawing the page changed the game"); assert.ok(r.need.filter(x => x.k === "cab").length <= 1, "a cabinet is one decision, however many posts are empty"); } }
  assert.ok(checked > 25 && many > 5, `${checked} quarters, ${many} with several empty posts`);
});
test("a post whose nominee waits for the vote is not a decision, and an open court seat is counted beside the cabinet", () => {
  const g = start("OH", 5, 2); g.run("tick(1)");
  const n = +g.run("cabOpen('F').length"); assert.ok(n > 1); const t0 = +g.run("officeWork().total");
  g.run(`(()=>{const C=G.ct,i=C.sc.F.findIndex(id=>id&&who(id)),j=who(C.sc.F[i]);j.out={q:G.n.q,how:"retired"};C.sc.F[i]=null;C.vac.push({lv:"F",i,q:G.n.q})})()`);
  assert.equal(+g.run("officeWork().total"), t0 + 1); assert.deepEqual(JSON.parse(g.run("JSON.stringify(execNeeds('F').map(x=>x.k))")), ["court", "cab"]);
  g.run("xNomAll('F')"); assert.equal(+g.run("cabOpen('F').length"), 0); assert.deepEqual(JSON.parse(g.run("JSON.stringify(execNeeds('F').map(x=>x.k))")), ["court"]);
  assert.equal(+g.run("dkNeed(dkQueue(officeWork()))"), +g.run("officeWork().total"));
});
