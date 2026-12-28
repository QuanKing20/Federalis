"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");
function load() { const run=runtime(ROOT); run("render=()=>{};startFresh()"); return {run}; }
const mk=(role="gov",st="NJ")=>{
 const g=load();
 g.run(`newGame({st:${JSON.stringify(st)},pt:"D",sd:12345,nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};G.inbox=[];G.ex.nom=[];G.ct.vac=[];`);
 if(role==="gov")g.run('setExec("gov",G.me,"defeated");G.off=1;syncSeat()');
 if(role==="sen")g.run('seatPlayer("SS",G.sen[0]);G.off=3;syncSeat()');
 g.run('G.n.q=10;for(const j of sitting("S")){j.birthYear=1977;j.njEnd=null;delete j.njDecision}const j0=who(G.ct.sc.S[0]);j0.njEnd=12;j0.int=.9;delete j0.sc;');
 return g
};
const run=(g,s)=>g.run(s);
const tick=g=>run(g,'(()=>{const r=rnd;rnd=()=>.5;try{ctBench()}finally{rnd=r}})()');
const turn=(g,q)=>{run(g,`G.n.q=${q}`);tick(g)};
const snapshot=(g)=>JSON.parse(run(g,'JSON.stringify(who(G.ct.sc.S[0]))'));
const pending=g=>JSON.parse(run(g,'JSON.stringify(G.ex.nom.find(n=>n.reappoint===G.ct.sc.S[0])||null)'));
const force=(g,ok)=>run(g,`cfV=(m,l,j,pv)=>({ok:${ok},y:${ok?30:10},n:${ok?10:30},opp:[],tot:40})`);
test("NJ fresh incumbent and new appointment establish exact 28-quarter first term; original appointment not reset",()=>{
 const g=mk("gov");
 run(g,'const jnew=mkJust("S",.2,{nm:"Governor QA",p:"D"},50,0);ctSeat({l:"S",seat:0},jnew)');
 assert.equal(run(g,'who(G.ct.sc.S[0]).njEnd'),38);
 assert.equal(run(g,'who(G.ct.sc.S[0]).apt.q'),10);
 assert.equal(run(g,'who(G.ct.sc.S[0]).qj'),10);
 turn(g,35);
 assert.equal(pending(g),null);
 turn(g,36);
 assert.ok(pending(g));
});
test("Governor nomination and successful confirmation preserves exact justice and original record; tenure does not renew",()=>{
 const g=mk();force(g,true);
 const old=snapshot(g);tick(g);const n=pending(g);assert.ok(n);assert.equal(n.cands.length,1);assert.equal(n.cands[0].id,old.id);
 assert.ok(run(g,'G.inbox.find(it=>it.nid===G.ex.nom.find(n=>n.reappoint).id).opts.some(o=>o.id==="decline")'));
 assert.match(run(g,'vCt()'),/Reappointment for Justice/);
 run(g,`exAct(G.inbox.find(i=>i.nid===${n.id}&&i.sub==="nom"),"c0",false)`);
 assert.equal(run(g,`G.inbox.find(i=>i.nid===${n.id}).st`),"done");
 const now=snapshot(g);
 assert.equal(now.id,old.id);assert.equal(now.njEnd,12);assert.equal(now.njDecision,"confirmed");assert.deepEqual(now.apt,old.apt);assert.equal(now.qj,old.qj);assert.equal(now.birthYear,old.birthYear);assert.equal(now.ph,old.ph);
 assert.ok(run(g,'G.ex.nom.find(n=>n.reappoint).cands[0]===who(G.ct.sc.S[0])'));
 assert.match(now.car.at(-1).t,/confirmed reappointment for tenure/);
 turn(g,12);assert.equal(run(g,"who(G.ct.sc.S[0]).njEnd"),null);assert.equal(run(g,"who(G.ct.sc.S[0]).njDecision"),undefined);
 turn(g,38);assert.equal(run(g,'G.ct.sc.S[0]'),old.id);
 assert.equal(run(g,'G.ex.nom.filter(n=>n.reappoint===G.ct.sc.S[0]).length'),1);
});
for(const how of ["declined","rejected"])test(`NJ ${how}: incumbent sits until deadline, then vacancy exactly once`,()=>{
 const g=mk();force(g,false);const id=run(g,'G.ct.sc.S[0]');tick(g);const n=pending(g);
 run(g,`exAct(G.inbox.find(i=>i.nid===${n.id}&&i.sub==="nom"),"${how==="declined"?"decline":"c0"}",false)`);
 assert.equal(run(g,`G.inbox.find(i=>i.nid===${n.id}).st`),"done");
 assert.equal(run(g,`who(${id}).njDecision`),how);assert.equal(run(g,'G.ct.sc.S[0]'),id);
 turn(g,11);assert.equal(run(g,'G.ct.sc.S[0]'),id);
 turn(g,12);assert.equal(run(g,'G.ct.sc.S[0]'),null);assert.equal(run(g,`who(${id}).out.how`),"term expired");
 assert.equal(run(g,'G.ct.vac.filter(v=>v.lv==="S"&&v.i===0).length'),1);
 assert.equal(run(g,`appoint(${n.id},0)`),"");tick(g);
 assert.equal(run(g,'G.ct.vac.filter(v=>v.lv==="S"&&v.i===0).length'),1);
});
test("NPC governor submits to player State Senator; vote, load and confirmed nominee share live identity",()=>{
 const g=mk("sen");
 run(g,'cfV=(m,l,j,pv)=>({ok:pv===1,y:pv===1?21:20,n:pv===1?19:20,opp:[],tot:40})');
 tick(g);
 const n=pending(g),id=run(g,'G.ct.sc.S[0]');assert.equal(n.st,"vote");
 assert.ok(run(g,'G.ex.nom.find(n=>n.reappoint).nm===who(G.ct.sc.S[0])'));
 assert.ok(run(g,'G.inbox.some(i=>i.sub==="cvote"&&i.st==="open")'));
 assert.ok(run(g,'loadText(saveText())'));
 assert.ok(run(g,'G.ex.nom.find(n=>n.reappoint).nm===who(G.ct.sc.S[0])&&G.ex.nom.find(n=>n.reappoint).cands[0]===who(G.ct.sc.S[0])'));
 run(g,`exAct(G.inbox.find(i=>i.nid===${n.id}&&i.sub==="cvote"),"y",false)`);
 assert.equal(run(g,`who(${id}).njDecision`),"confirmed");assert.equal(run(g,`who(${id}).njEnd`),12);
 assert.equal(run(g,'G.ct.sc.S[0]'),id);assert.equal(run(g,`G.ex.nom.find(n=>n.id===${n.id}).pv`),1);turn(g,12);assert.equal(run(g,`who(${id}).njEnd`),null);
});
test("mandatory age 70 cancels open or stale reappointment and cannot resurrect justice",()=>{
 const g=mk("sen");force(g,true);tick(g);const n=pending(g),id=run(g,'G.ct.sc.S[0]');
 run(g,`who(${id}).birthYear=2027+Math.floor(G.n.q/4)-70`);
 run(g,`exAct(G.inbox.find(i=>i.nid===${n.id}&&i.sub==="cvote"),"y",false)`);
 assert.equal(run(g,`G.ex.nom.find(n=>n.id===${n.id}).outcome`),"cancelled");
 assert.notEqual(run(g,`who(${id}).njEnd`),null);
 tick(g);assert.equal(run(g,'G.ct.sc.S[0]'),null);assert.equal(run(g,`who(${id}).out.how`),"retired");
 assert.equal(run(g,`G.inbox.find(i=>i.nid===${n.id}).st`),"expired");
});
test("governor transition cancels old pick and successor resolves live incumbent rather than suppressing reappointment",()=>{
 const g=mk();force(g,true);tick(g);const n=pending(g),id=run(g,'G.ct.sc.S[0]');
 run(g,'G.gov=mkExec("Governor","D",0);G.off=0;syncSeat()');turn(g,11);
 assert.equal(run(g,`G.ex.nom.find(x=>x.id===${n.id}).outcome`),"cancelled");
 assert.equal(run(g,`G.ex.nom.filter(x=>x.reappoint===${id}).length`),2);
 assert.equal(run(g,`who(${id}).njDecision`),"confirmed");turn(g,12);assert.equal(run(g,`who(${id}).njEnd`),null);
 assert.equal(run(g,'G.ct.sc.S[0]'),id);
});
test("legacy save inference is nonrandom, preserves existing tenured history and only migrates NJ",()=>{
 const g=mk("gov");run(g,'const oldId=G.ct.sc.S[0],youngId=G.ct.sc.S[1];who(oldId).apt.q=-20;who(youngId).apt.q=0;delete who(oldId).njEnd;delete who(youngId).njEnd;const oldR=R');
 assert.ok(run(g,'loadText(saveText())'));
 assert.equal(run(g,'G.ct.sc.S[0]'),run(g,'oldId'));assert.equal(run(g,'who(oldId).njEnd'),null);
 assert.equal(run(g,'who(youngId).njEnd'),28);assert.equal(run(g,'R'),run(g,'oldR'));
 const text=run(g,'saveText()');assert.ok(run(g,`loadText(${JSON.stringify(text)})`));assert.equal(run(g,'saveText()'),text);
 const other=mk("gov","CT");run(other,'for(const j of sitting("S"))delete j.njEnd');assert.ok(run(other,'loadText(saveText())'));assert.equal(run(other,'sitting("S").some(j=>Object.hasOwn(j,"njEnd"))'),false);
});
test("NPC no-player reappointment uses actual confirmation and never creates another identity",()=>{
 const g=mk("house");const id=run(g,'G.ct.sc.S[0]');force(g,true);tick(g);
 assert.equal(run(g,'G.ct.sc.S[0]'),id);assert.equal(run(g,`who(${id}).njDecision`),"confirmed");turn(g,12);assert.equal(run(g,`who(${id}).njEnd`),null);
 assert.equal(run(g,`G.ex.nom.find(n=>n.reappoint===${id}).outcome`),"confirmed");
});
test("staff deadline default confirms on the initial term boundary and does not create a vacancy",()=>{
 const g=mk();force(g,true);tick(g);const id=run(g,'G.ct.sc.S[0]');
 run(g,'G.n.q=12;expireInbox()');assert.equal(run(g,`who(${id}).njDecision`),"confirmed");
 tick(g);assert.equal(run(g,'G.ct.sc.S[0]'),id);assert.equal(run(g,`who(${id}).njEnd`),null);
 assert.equal(run(g,'G.ct.vac.some(v=>v.lv==="S"&&v.i===0)'),false);
});
test("early confirmation persists across raw save reload; mandatory retirement still overrides approved tenure",()=>{
 const g=mk();force(g,true);tick(g);const n=pending(g),id=run(g,'G.ct.sc.S[0]');run(g,`appoint(${n.id},0)`);
 const saved=run(g,'saveText()');assert.ok(run(g,`loadText(${JSON.stringify(saved)})`));assert.equal(run(g,'saveText()'),saved);
 assert.equal(run(g,`who(${id}).njDecision`),"confirmed");run(g,`who(${id}).birthYear=2027+Math.floor(G.n.q/4)-70`);
 tick(g);assert.equal(run(g,'G.ct.sc.S[0]'),null);assert.equal(run(g,`who(${id}).out.how`),"retired");
});
test("pending tenure review does not block a separate judicial vacancy nomination",()=>{
 const g=mk();run(g,'const lost=who(G.ct.sc.S[1]);delete lost.now;lost.out={q:9,how:"retired"};G.ct.sc.S[1]=null;G.ct.vac.push({lv:"S",i:1,q:9})');tick(g);
 assert.equal(run(g,'G.ex.nom.filter(n=>n.l==="S"&&n.jud&&n.st==="pick").length'),2);
 assert.ok(run(g,'G.ex.nom.some(n=>n.reappoint===G.ct.sc.S[0])&&G.ex.nom.some(n=>n.seat===1&&!n.reappoint)'));
});
