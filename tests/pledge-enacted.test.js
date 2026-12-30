"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {runtime,ROOT}=require("./desktop-runtime");
for(const reload of [false,true])test("Constituent credit follows the enacted provisions after amendment, reload="+reload,()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st:"OH",pt:"D",sd:42,nm:"Pledge QA",age:45});
 run(`(()=>{
  G.dl=[];G.bills=[];G.done=[];G.arch=[];
  for(const iss of ["edu","wel"])mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss,t:"act on "+iss,due:6});
  const bill=fileBill(mkB("Schools",parse("Increase education spending by 2%.",h0(),false).P,{id:0,p:G.me.p},h0()),"SH",false);
  G.n.q=1;
  bill.fin=[{t:"mw",d:1}];
  lawOf(bill,false);
 })()`);
 assert.equal(run('G.bills.concat(G.done).some(b=>b.hist.some(e=>e.ev==="law"))'),true);
 if(reload)assert.equal(run("loadText(__qaData)",run("saveText()")),true);
 assert.deepEqual(Array.from(run('pledgesDue();pledgesDue();G.dl.filter(d=>d.k==="pledge").map(d=>d.iss+":"+d.st)')),["edu:open","wel:kept"]);
});
test("Earlier milestones, legacy saves and unrelated history stay distinct",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st:"TX",pt:"R",sd:43,nm:"Pledge QA",age:45});
 for(const [ev,fin,want] of [
  ["markup",[{t:"mw",d:1}],"kept"],
  ["passage",[{t:"mw",d:1}],"kept"],
  ["law",null,"kept"],
  ["law",[],"open"],
  ["lawyer",null,"open"],
  ["law",[{t:"program",area:"edu"}],"kept"],
  ["law",[{t:"program",area:"wel"}],"open"]
 ]){
  const state=run(`(()=>{
   const {ev,fin}=__qaData;
   G.dl=[];G.bills=[];G.done=[];G.arch=[];
   const d=mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"edu",t:"act on education",due:G.n.q+6});
   G.done.push({sp:{id:0},qn:G.n.q,p:[{t:"program",area:"edu"}],fin,hist:[{ev,q:dt()}]});
   pledgesDue();return d.st;
  })()`,{ev,fin});
  assert.equal(state,want,JSON.stringify({ev,fin}));
 }
});
test("Governor requests must be in the right jurisdiction and on time, with a real milestone",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0;G.off=1",{st:"TX",pt:"R",sd:43,nm:"Governor QA",age:45});
 for(const [lvl,q,ev,t,want] of [
  ["S",2,"law","","kept"],["F",2,"law","","open"],
  ["S",1,"law","","open"],["S",5,"law","","open"],
  ["S",2,"markup","The chair refused to hold a markup.","open"]
 ]){
  const result=run(`(()=>{
   const {lvl,q,ev,t}=__qaData;
   G.dl=[];G.bills=[];G.done=[];G.arch=[];G.n.q=2;
   const d=mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"edu",t:"act on education",due:4});
   G.n.q=q;
   G.done.push({sp:{id:12},req:true,lvl,qn:2,p:[{t:"program",area:"edu"}],hist:[{ev,t,q:dt()}]});
   G.n.q=3;pledgesDue();return d.st;
  })()`,{lvl,q,ev,t});
  assert.equal(result,want,JSON.stringify({lvl,q,ev,t}));
 }
});
test("Student aid guidance and settlement agree on education versus welfare",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st:"WA",pt:"D",sd:93,nm:"Student QA",age:45});
 run(`(()=>{
  G.dl=[];G.bills=[];G.done=[];G.arch=[];
  for(const iss of ["edu","wel"])mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss,t:"act on "+iss,due:6});
  const bill=fileBill(mkB("Schools",parse("Give $200 per year to every student.",h0(),false).P,{id:0,p:G.me.p},h0()),"SH",false);
  bill.hist.push({ev:"markup",q:dt(),t:"Committee voted."});
 })()`);
 assert.equal(run('plBill("edu")'),true);
 assert.equal(run('plBill("wel")'),false);
 assert.deepEqual(Array.from(run('pledgesDue();G.dl.filter(d=>d.k==="pledge").map(d=>d.st)')),["kept","open"]);
});
test("A postponed second-chamber markup does not count as a committee vote after reload",()=>{
 const seed=42;
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st:'OH',pt:'D',sd:seed,nm:'Promise',age:45});
 const text=run(`(()=>{
  G.dl=[];G.bills=[];G.done=[];G.arch=[];
  const b=fileBill(mkB("Schools",parse("Increase education spending by 2%.",h0(),false).P,{id:0,p:G.me.p},h0()),"SH",false);
  b.pass.SH=1;b.ch='SS';b.ver.SS=b.p;b.hn=1;b.st='committee';
  G.n.q=1;mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"edu",t:"act on edu",due:7});
  stepCommittee(b);return b.hist.at(-1).t;
 })()`);
 assert.match(text,/put the markup off to next quarter/);
 const saved=run("saveText()");
 assert.equal(run("loadText(__qaData)",saved),true);
 assert.equal(run("pledgesDue();G.dl[0].st"),"open");
 assert.equal(run("G.n.q=7;pledgesDue();G.dl[0].st"),"broken");
 assert.equal(run("loadText(__qaData)",saved),true);
 assert.equal(run('G.n.q=2;G.bills[0].hist.push({ev:"markup",q:dt(),t:"Committee voted."});pledgesDue();G.dl[0].st'),"kept");
});
