"use strict";
// Money left after a race must not vanish silently; recognition must not collapse after a lost primary.
// Usage: node candidate-qa/campaign-money-honesty.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s);
run("render=()=>{};startFresh();newGame("+JSON.stringify({st:"WA",pt:"D",sd:3,nm:"Avery Reed",start:"office",age:42})+")");
run("G.me.nid=30;G.run='seat';G.camp=null;ensureCamp(1);G.cash=40");
const J=s=>JSON.parse(run("JSON.stringify("+s+")"));
ok("closing a race stores the leftover money in real dollars and says so in the inbox",()=>{
 run("fundsClose(G.camp,'seat',false)");const L=J("G.left");assert.ok(L&&L.usd>=1000,"left "+JSON.stringify(L));assert.equal(run("G.cash"),0);
 const it=J("G.inbox.filter(i=>i.sub==='left')");assert.equal(it.length,1);assert.match(it[0].body,/personal/i);assert.ok(it[0].opts.length===3)});
ok("giving to charity clears the account and earns recognition",()=>{
 const before=run("G.me.nid");run("campAct(G.inbox.find(i=>i.sub==='left'),'charity')");assert.equal(J("G.left"),null);assert.ok(run("G.me.nid")>before)});
ok("held money opens the next same-level campaign at the same real dollars, never more",()=>{
 run("G.cash=40;G.camp=null;ensureCamp(1);fundsClose(G.camp,'seat',false);G.camp=null;");const usd=J("G.left.usd");
 run("ensureCamp(1)");const back=run("G.cash*1000*mfac(contestOffice(G.camp),G.camp.st)");assert.ok(back<=usd*1.001&&back>=usd*.99,back+" vs "+usd);assert.equal(J("G.left"),null)});
ok("state money lapses after six years and says so",()=>{
 run("G.cash=40;G.camp=null;ensureCamp(1);G.left={usd:5e4,cash:5,k:'seat',st:'WA',yr:2020,q:G.n.q-30,fed:false};G.cash=0;G.camp=null;ensureCamp(1)");
 assert.equal(run("G.cash"),0);assert.match(run("G.camp.log.map(l=>l.t).join('|')"),/passed the six-year holding limit/)});
ok("state money cannot enter a federal committee and is refunded; federal money may enter a state race",()=>{
 run("G.camp=null;G.cash=0;G.left={usd:5e4,cash:5,k:'seat',st:'WA',yr:2020,q:G.n.q,fed:false};G.run='ush';ensureCamp(1)");assert.match(run("G.camp.log.map(l=>l.t).join('|')"),/110\.3\(d\)/);assert.equal(run("G.cash"),0);
 run("G.camp=null;G.run='seat';G.left={usd:5e4,cash:5,k:'ush',st:'WA',yr:2020,q:G.n.q,fed:true};ensureCamp(1)");assert.ok(run("G.cash")>0)});
ok("recognition keeps the campaign figure after a lost primary until the result is applied",()=>{
 run("G.camp=null;G.left=null;G.run='gov';ensureCamp(1);const C=G.camp;C.cs[G.me.id].nid=40;G.me.nid=10;C.out='primary'");assert.equal(run("pwNid()"),40);
 run("G.camp.res=1");assert.equal(run("pwNid()"),10)});
ok("fundraising yield follows name recognition: a statewide candidate at 22% raises under a tenth of a household name's yield",()=>{
 const y=nid=>JSON.parse(run(`(()=>{G.run='gov';G.camp=null;ensureCamp(1);const C=G.camp;C.cs[G.me.id].nid=${nid};let t=0;for(let i=0;i<50;i++)t+=fundAmt('gov',i/50);return JSON.stringify(t/50)})()`))
 const lo=y(22),mid=y(50),hi=y(95);assert.ok(lo/hi<.15&&lo/hi>.05,"22% vs 95%: "+lo/hi);assert.ok(mid/hi>.25&&mid/hi<.5,"50% vs 95%: "+mid/hi)});
ok("fundraising yield for a state seat is reduced only a little by low recognition (a challenger raises about a third of an incumbent)",()=>{
 run("G.run='seat';G.camp=null;ensureCamp(1);G.camp.cs[G.me.id].nid=5");const a=run("fundAmt('seat',.5)");run("G.camp.cs[G.me.id].nid=90");const b=run("fundAmt('seat',.5)");assert.ok(a/b>.3&&a/b<.5,"low vs high: "+a/b)});
ok("the presidential state-by-state noise differs between careers (it was the same in every career)",()=>{
 const sd=x=>{const gg=runtime(root),rr=q=>gg(q);rr("render=()=>{};startFresh();newGame("+JSON.stringify({st:"WA",pt:"D",sd:x,nm:"Avery Reed",start:"office",age:42})+")");return JSON.parse(rr("JSON.stringify(buildContest('pres',2028,{npc:1}).hid.sd)"))};
 const a=sd(3),b=sd(9),c=sd(3);assert.notEqual(a,b);assert.equal(a,c,"the same career seed gives the same noise")});
console.log(n+"/9 passed on "+root);
