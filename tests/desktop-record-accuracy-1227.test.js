"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
function game(){
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"Record QA",start:"office",age:35,se:"comp"});MN.on=0;G.intro=0');
 return run;
}
test("economic history labels follow recorded quarters, not their positions",()=>{
 const run=game();
 run('G.n.q=12;G.n.hist=[[4,1,2,3,4,5],[7,1,3,4,5,6],[11,1,4,5,6,7]]');
 const before=run("saveText()"),html=run("cpEconH()");
 const labels=[...html.matchAll(/<th scope="row">([^<]+)<\/th>/g)].map(m=>m[1]);
 assert.deepEqual(labels,["Q4 2029","Q4 2028","Q1 2028"]);
 assert.match(html,/since the previous recorded quarter/);
 assert.match(html,/3 recorded quarters/);
 assert.doesNotMatch(html,/Q1 2030|since last quarter/);
 assert.equal(run("saveText()"),before);
});
test("normal economic history retains the previous-quarter comparison",()=>{
 const run=game();
 run("tick(1);tick(1);tick(1)");
 const html=run("cpEconH()");
 assert.match(html,/since last quarter/);
 assert.match(html,/<th scope="row">Q4 2027<\/th>/);
});
test("unanimous trust chart reports the actual relationship, not an untouched chamber",()=>{
 const run=game();
 const out=JSON.parse(run('JSON.stringify([20,0,-20].map(rel=>peopleSummaryH([{rel},{rel}],"SH")))'));
 assert.match(out[0],/100% friendly/);assert.match(out[0],/All colleagues in this chamber are friendly/);
 assert.doesNotMatch(out[0],/Nobody in this chamber is a friend/);
 assert.match(out[1],/100% neutral/);assert.match(out[1],/All colleagues in this chamber are neutral/);
 assert.match(out[2],/100% wary/);assert.match(out[2],/All colleagues in this chamber are wary/);
 assert.doesNotMatch(out[2],/Nobody in this chamber is a friend/);
});
test("coalition ledger retains the stable four latest real interactions, not placeholder memories",()=>{
 const run=game();
 const out=run(`peopleCoalitionH([
 {nm:"First",rel:20,mem:[{q:8,t:"Tie first"},{q:10,t:"Newest"},{q:9,t:"Third"}]},
 {nm:"Second",rel:20,mem:[{q:8,t:"Tie second"},{q:6,t:"Old"}]},
 {nm:"Third",rel:-20,mem:[{q:9,t:"Fourth"}]},
 {nm:"Placeholder",rel:100,mem:[{q:12,t:""}]}
 ])`);
 assert.match(out,/Most trusted<\/small><b>First<\/b>/);
 assert.match(out,/Coolest toward you<\/small><b>Third<\/b>/);
 assert.doesNotMatch(out,/Placeholder|Tie second|Old/);
 const labels=[...out.matchAll(/<b>(?:First|Second|Third)<\/b> ([^<]+)/g)].map(m=>m[1]);
 assert.deepEqual(labels,["Newest","Third","Fourth","Tie first"]);
});
