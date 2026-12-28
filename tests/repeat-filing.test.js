"use strict";
// Ported from main (7920a8e1): a sponsor could file a second copy of their own bill while the first was in the other chamber.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const draft = "Raise sales tax by 0.2 points";
const game = () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;G.bills=[];lbills=()=>{};
   const file=t=>{msg="";TXT=t;TTL="";an();const n=G.bills.length;intro();return G.bills.length-n};
   globalThis.first=file("${draft}");globalThis.bill=G.bills[0];`);
  assert.equal(run("first"), 1);
  assert.equal(run("bill.org"), "SH");
  return run;
};
const cross = (run, st = "committee") => run(`Object.assign(bill,{ch:"SS",st:"${st}"});bill.ver.SS=bill.p.map(p=>({...p}))`);

for (const st of ["committee", "calendar", "conference", "exec"])
  test("a second copy is refused while the first is past its own chamber: " + st, () => {
    const run = game(); cross(run, st);
    assert.equal(run(`file("${draft}")`), 0);
    assert.match(run("msg"), /^You already have “.*” (in the State Senate|in conference|on the executive's desk)\. Wait for a decision/);
  });
test("a changed bill can be filed", () => {
  const run = game(); cross(run);
  assert.equal(run('file("Raise sales tax by 0.3 points")'), 1);
});
test("the same bill can be filed again after the first has died or become law", () => {
  for (const st of ["dead", "law"]) {
    const run = game(); cross(run);
    run(st === "dead" ? 'kill(bill,"SS","It failed.");G.bills=G.bills.filter(b=>b!==bill)' : 'bill.st="law";G.bills=[];G.done.push(bill)');
    assert.equal(run(`file("${draft}")`), 1, st);
  }
});
test("another member's bill in the other chamber does not block the player", () => {
  const run = game(); cross(run);
  run('bill.sp=members("SH").find(m=>!m.P)');
  assert.equal(run(`file("${draft}")`), 1);
});
test("a dead copy cannot be reintroduced while its twin is in the other chamber, and can once the twin is dead", () => {
  const run = game(); cross(run);
  run(`const old={...bill,id:G.bid++,ch:"SH",st:"dead",p:bill.p.map(p=>({...p}))};G.done.push(old);
   const it=()=>post("fail",{bill:old.id,t:"failed",body:"",dl:3,opts:[{id:"refile",l:"Reintroduce it (1 slot)"},{id:"ok",l:"Move on"}]});
   G.cap=4;globalThis.n0=G.bills.length;inboxAct(it().id,"refile")`);
  assert.equal(run("G.bills.length"), run("n0"));
  assert.match(run("msg"), /already moving through the State Senate as your own bill/);
  run('bill.st="dead";G.bills=[];inboxAct(it().id,"refile")');
  assert.equal(run("G.bills.length"), 1);
});
