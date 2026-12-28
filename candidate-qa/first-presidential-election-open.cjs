"use strict";
// The President of January 2027 is in a second term, so nobody runs as the sitting President in 2028 and the race carries no incumbency points; a President first elected in 2028 may run again in 2032.
// Usage: node candidate-qa/first-presidential-election-open.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0,bad=0;const ok=(m,f)=>{try{f();n++;console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m,"|",e.message.split("\n")[0])}};
const R=[];
for(const [st,pt,sd] of [["OH","D",1000],["GA","R",1007],["NC","D",1014],["TX","R",1021],["PA","D",1028]]){const g=runtime(root);
 g(`render=()=>{};startFresh();newGame({st:'${st}',pt:'${pt}',sd:${sd},nm:'M C',start:'office',se:'safe'});G.run='none';var ZP=G.prs.id,ZT=presTerms(G.prs),ZE=eligible(G.prs,'pres'),ZR=null;var ZO=resolve;resolve=function(C){const r=ZO.apply(this,arguments);if(C.k==='pres'&&C.yr===2028)ZR={names:[C.nom.D.id,C.nom.R.id],inc:termsOf(C,{st:'OH',dl:0}).x.P.find(p=>p[0]==='Incumbency')[1]};return r}`);
 for(let q=0;q<9;q++)g("G.inbox=[];tick(1)");
 R.push(JSON.parse(g("JSON.stringify({p:ZP,t:ZT,e:ZE,r:ZR,now:G.prs.id,again:eligible(G.prs,'pres'),nt:presTerms(G.prs)})")))}
ok("the starting President has been elected twice and cannot run",()=>R.forEach(x=>{assert.equal(x.t,2);assert.equal(x.e,false)}));
ok("the 2028 nominees are other people",()=>R.forEach(x=>{assert.ok(x.r,"no 2028 race");assert.ok(!x.r.names.includes(x.p))}));
ok("no party has incumbency points in 2028",()=>R.forEach(x=>assert.equal(Math.abs(x.r.inc),0)));
ok("the President elected in 2028 is new, in a first term, and may run again",()=>R.forEach(x=>{assert.notEqual(x.now,x.p);assert.equal(x.nt,1);assert.equal(x.again,true)}));
console.log(n+" passed, "+bad+" failed");process.exit(bad?1:0);
