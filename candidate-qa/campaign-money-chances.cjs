"use strict";
// Donors follow chances, and the player chooses the final push. Usage: node candidate-qa/campaign-money-chances.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s);
run("render=()=>{};startFresh();newGame("+JSON.stringify({st:"OH",pt:"D",sd:5,nm:"Avery Reed",start:"office",age:42})+")");
ok("a 10%-recognition Senate candidate raises a small fraction of a contender's yield (FEC 2022 Ohio: long shots under $100k, contenders millions)",()=>{
 const y=nid=>run(`(()=>{G.run='uss';G.camp=null;ensureCamp(1);const C=G.camp;C.cs[G.me.id].nid=${nid};let t=0;for(let i=0;i<20;i++)t+=fundAmt('uss',i/20);return t/20})()`);
 const lo=y(10),hi=y(90);assert.ok(y(2)/hi<.2,"2% recognition: "+y(2)/hi);assert.ok(lo/hi<.2,"10% vs 90%: "+lo/hi)});
ok("fundRatio is 1 when no race is open and never above 1",()=>{
 run("G.camp=null");assert.equal(run("fundRatio('uss')"),1);run("G.run='uss';ensureCamp(1)");const r=run("fundRatio('uss')");assert.ok(r>0&&r<=1,String(r))});
ok("final push: default spends everything; chosen share is kept and persists for this contest only",()=>{
 run("G.run='gov';G.camp=null;G.fp=null;ensureCamp(1);G.cash=100");assert.equal(run("fpShare(G.camp)"),1);
 run("fpSet(.25)");assert.equal(run("fpShare(G.camp)"),.25);
 run("G.camp.ph='gen';G.camp.nom={D:G.me,R:null};blitz(G.camp)");assert.ok(Math.abs(run("G.cash")-75)<1e-6,"kept "+run("G.cash"));
 run("G.camp=null;ensureCamp(1)");assert.equal(run("fpShare(G.camp)"),1,"a new contest resets the choice")});
ok("a leftover account after the final push triggers the leftover-money decision",()=>{
 run("G.run='gov';G.camp=null;G.fp=null;ensureCamp(1);G.cash=100;fpSet(0);G.camp.ph='gen';G.camp.nom={D:G.me,R:null};blitz(G.camp);fundsClose(G.camp,'gov',true)");assert.ok(run("G.left&&G.left.usd>0"))});
ok("retiring with money in the account raises the leftover-money decision",()=>{
 run("G.run='none';G.camp=null;G.left=null;G.cash=60;G.inbox=G.inbox.filter(i=>i.sub!=='left')");
 const src=run("String(elect)");assert.match(src,/fundsClose\(\{st:G\.home,yr/,"elect() closes the account when the player leaves office without running")});
ok("a little-known candidate is told plainly before declaring for a statewide race, and a well-known one is not",()=>{
 run("G.run='none';G.camp=null;G.me.nid=22");assert.match(run("consequences('gov').join(' ')"),/Few voters know you yet: about 22%/);
 run("G.me.nid=80");assert.doesNotMatch(run("consequences('gov').join(' ')"),/Few voters know you/);
 run("G.me.nid=22");assert.doesNotMatch(run("consequences('seat').join(' ')"),/Few voters know you/)});
ok("after a lost statewide race the out-of-office brief says how to rebuild recognition",()=>{
 run("G.me.nid=30;G.me.lost=1;G.me.nem={id:1,q:G.n.q,k:'gov'}");assert.match(run("ooKnownLine()"),/about 30% of voters know you/);
 run("G.me.nid=80");assert.equal(run("ooKnownLine()"),"");run("G.me.lost=0");run("G.me.nid=30");assert.equal(run("ooKnownLine()"),"")});
ok("the declaration leads with the chance and the reason in one line",()=>{
 run("G.run='none';G.camp=null;G.me.nid=22");assert.match(String(run("cdLead('gov')")),/^(Long shot|Underdog): about 22% of voters know you\.$/);
 run("G.me.nid=80");assert.doesNotMatch(run("cdLead('gov')"),/know you\./)});
console.log(n+"/8 passed on "+root);
