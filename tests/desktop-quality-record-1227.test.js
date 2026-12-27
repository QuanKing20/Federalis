"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {runtime,ROOT}=require("./lib/desktop-runtime");
const D=require("../tools/qa/diag");
function game(st){
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0',{st,pt:"D",sd:42,nm:"Quality QA",start:"office",age:35,se:"comp"});
 return run;
}
test("historical party comparison uses only recorded Yea/Nay voters and excludes tied parties",()=>{
 const run=game("OH");
 run(`var qaD=members("USH").filter(m=>m.p==="D").slice(0,4),qaR=members("USH").filter(m=>m.p==="R").slice(0,3);
 var qaRecord={hist:[],rcl:{ch:"USH",kind:"passage",y:[qaD[0].id,qaD[1].id,qaR[0].id],n:[qaD[2].id,qaR[1].id],p:[],nv:[]}};
 var qaUnrecorded=qaD[3].nm,qaDissent=qaD[2].nm,qaTieR=qaR[1].nm;`);
 const before=run("saveText()"),html=run("histH(qaRecord)");
 assert.match(html,/Against the known party voting majority/);
 assert.ok(html.includes(run("qaDissent")));
 assert.ok(!html.includes(run("qaUnrecorded")));
 assert.ok(!html.includes(run("qaTieR")));
 assert.match(html,/Affiliations reflect available records, not a historical party snapshot/);
 assert.equal(run("saveText()"),before);
});
test("desktop diagnostic uses the modeled state bench size, but still catches a missing seat",()=>{
 for(const [st,n] of [["AL",9],["AK",5]]){
  const run=game(st),g={run};
  assert.equal(run("G.ct.sc.S.length"),n);
  const findings=()=>D.sweep(g,{only:["ct.bench"]});
  assert.deepEqual(findings().filter(x=>x.key==="size:S"),[]);
  run("G.ct.sc.S.pop()");
  assert.ok(findings().some(x=>x.key==="size:S"&&x.actual.includes("expected "+n)));
 }
});
test("the 2032 electoral map transition checks the sitting House against the old seat map",()=>{
 const run=game("GA"),g={run};
 run("G.n.q=20;reappEV()");
 const findings=()=>D.sweep(g,{only:["elec.chambers"]});
 assert.deepEqual(findings(),[],"the sitting House keeps its 2020 districts until the 2032 election");
 run("var qaMissingSeat=G.USH.pop()");
 assert.ok(findings().some(x=>x.key==="ush-state"),"a real missing seat is still detected during the transition");
 run("G.USH.push(qaMissingSeat);G.n.q=24");
 assert.ok(findings().some(x=>x.key==="ush-state"),"the grace period cannot extend beyond the election");
 run("reapp2030()");
 assert.deepEqual(findings(),[],"the new delegations match the new map after the election");
});
