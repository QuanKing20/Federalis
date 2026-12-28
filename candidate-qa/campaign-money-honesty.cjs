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
 assert.equal(run("G.cash"),0);assert.match(run("G.camp.log.map(l=>l.t).join('|')"),/lapsed after six years/)});
ok("federal money cannot enter a state race and is returned, with a line",()=>{
 run("G.camp=null;G.cash=0;G.left={usd:5e4,cash:5,k:'ush',st:'WA',yr:2020,q:G.n.q,fed:true};ensureCamp(1)");assert.match(run("G.camp.log.map(l=>l.t).join('|')"),/returned to donors/)});
ok("recognition keeps the campaign figure after a lost primary until the result is applied",()=>{
 run("G.camp=null;G.left=null;G.run='gov';ensureCamp(1);const C=G.camp;C.cs[G.me.id].nid=40;G.me.nid=10;C.out='primary'");assert.equal(run("pwNid()"),40);
 run("G.camp.res=1");assert.equal(run("pwNid()"),10)});
console.log(n+"/6 passed on "+root);
