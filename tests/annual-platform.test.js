"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
function career(){
  const g=load();
  g.run(`render=()=>{};newGame({st:"OH",pt:"D",sd:338,nm:"Dana Ford",start:"office",age:40,se:"comp"});
  G.intro=0;G.mm=[];G.bills=[];G.done=[];G.plat=["edu","hou"];
  globalThis.school=[{t:"sp",k:"edu",d:4,o:1}];globalThis.homeBill=[{t:"rentcap",d:2}];
  globalThis.bill=mkB("Schools Act",school,{id:0,p:"D"},h0(),G.bid++);fileBill(bill,"SH",false);`);
  return g;
}
function check(g,setup){
  g.run("G.n.q=19;G.pls={};"+setup+";platTick()");
  return JSON.parse(g.run("JSON.stringify(G.pls)"));
}
test("annual report counts a decision only in its own year, including the advance into Q4",()=>{
  const g=career();
  for(const ev of ["law","passage"])for(const [q,ok] of [["Q1 2028",false],["Q4 2030",false],["Q1 2031",true],["Q4 2031",true],["Q1 2032",false],["Q0 2032",false],["Q5 2030",false],["Q2 31",false],["",false]]){
    assert.deepEqual(check(g,`bill.hist=[{ev:"${ev}",q:"${q}",ch:"SH"}]`),ok?{hou:1}:{edu:1,hou:1},ev+" "+q);
  }
});
test("the platform tracks the version that passed or became law, including line-item deletions",()=>{
  const g=career();
  assert.deepEqual(check(g,'bill.ver.SH=homeBill;bill.hist=[{ev:"passage",q:"Q1 2031",ch:"SH"}]'),{edu:1});
  assert.deepEqual(check(g,'bill.ver.SH=school;bill.fin=homeBill;bill.hist=[{ev:"law",q:"Q2 2031",ch:"SH"}]'),{edu:1});
  assert.deepEqual(check(g,'bill.fin=[]'),{edu:1,hou:1});
  assert.deepEqual(check(g,'bill.fin=school;bill.sp.id=8'),{edu:1,hou:1});
});
test("a late Q4 filing counts once across annual checks and a future filing never counts",()=>{
  const g=career();
  for(const [qn,ok] of [[14,false],[15,true],[16,true],[18,true],[20,false]])
    assert.deepEqual(check(g,"bill.qn="+qn),ok?{hou:1}:{edu:1,hou:1},"filed "+qn);
  g.run("G.pls={};G.n.q=15;G.bills=[];platTick();fileBill(bill,'SH',false);G.n.q=19;platTick()");
  assert.equal(g.run("G.pls.edu"),undefined);
  g.run("G.n.q=23;platTick()");
  assert.equal(g.run("G.pls.edu"),1);
});
test("passing an older bill never inflates this year's filing count",()=>{
  const g=career();
  g.run('G.n.q=19;G.pls={hou:1};G.inbox=[];bill.hist=[{ev:"passage",q:"Q2 2031",ch:"SH"}];platTick()');
  assert.match(g.run("G.inbox.map(i=>i.body).join()"),/filed no bills/);
});
