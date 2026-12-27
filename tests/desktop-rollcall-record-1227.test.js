"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
function game(){
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"Roll-call QA",start:"office",age:35,se:"comp"});MN.on=0;G.intro=0');
 return run;
}
test("recorded Senate conference tie explains the VP vote without changing member counts",()=>{
 const run=game();
 run(`var ids=members("USS").map(m=>m.id),b0={id:999999,t:"Conference record QA",rc:[{q:"Q2 2029",ch:"USS",kind:"conference report"}],rcl:{ch:"USS",kind:"conference report",y:ids.slice(0,50),n:ids.slice(50),p:[],nv:[]},hist:[{q:"Q2 2029",ch:"USS",ev:"conference vote",t:"Conference report adopted by the U.S. Senate: Yeas 50, Nays 50. The Vice President voted Yea to break the tie."}]};G.bills.push(b0)`);
 const before=run("JSON.stringify(b0)"),h=run('rollcallDeskH("USS")');
 assert.match(h,/Vice President voted Yea to break the tie/);
 assert.deepEqual([...h.matchAll(/data-count="(\d+)"/g)].map(m=>+m[1]),[50,50,0,0]);
 assert.equal(run("JSON.stringify(b0)"),before);
 run('G.bills=G.bills.filter(b=>b!==b0);Object.assign(b0,{sp:{id:0,p:"D"},org:"USS",ch:"USS",st:"law",why:""});G.done.unshift(b0);window.__CIR_REFINE__=false;CHVO=pch();CHV="USS"');
 for(const v of ["A","B"]){
  const view=run('(()=>{const h=LGX.render(__qaData);LGX.reset();return h})()',v);
  assert.match(view,/class="lgx-panel lgx-division"/);
  assert.match(view,/class="rollcall-tiebreak"/);
  assert.match(view,/Vice President voted Yea to break the tie/);
 }

 run('b0.hist[0].q="Q1 2029"');
 assert.doesNotMatch(run('rollcallDeskH("USS")'),/Vice President voted Yea/);
 run('b0.hist[0].q="Q2 2029";b0.rcl.kind="passage"');
 assert.doesNotMatch(run('rollcallDeskH("USS")'),/Vice President voted Yea/);
});
test("latest recorded roll call respects quarter and ID ordering across current and resolved bills",()=>{
 const run=game();
 run(`var qaRec=(id,t,q,ch="USS")=>({id,t,rc:[{q,ch,kind:"passage"}],rcl:{ch,kind:"passage",y:[],n:[],p:[],nv:[]},hist:[]});
 G.bills=[qaRec(90,"Older", "Q4 2028"),qaRec(11,"Lower ID","Q1 2029"),qaRec(999,"Wrong chamber","Q4 2030","USH"),qaRec(888,"No valid date","bad")];
 G.done=[qaRec(12,"Correct latest","Q1 2029"),qaRec(22,"Previous quarter","Q4 2028")]`);
 const before=run("JSON.stringify([G.bills,G.done])"),h=run('rollcallDeskH("USS")');
 assert.match(h,/Correct latest/);assert.doesNotMatch(h,/Older|Lower ID|Wrong chamber|No valid date|Previous quarter/);
 assert.equal(run("JSON.stringify([G.bills,G.done])"),before);
});
