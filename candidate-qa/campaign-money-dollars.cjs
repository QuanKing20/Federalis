"use strict";
// A dollar stays a dollar: the campaign account never changes value when the office changes. Usage: node candidate-qa/campaign-money-dollars.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const fresh=(extra)=>{const g=runtime(root),run=s=>g(s);run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:5,nm:'Avery Reed',start:'office',age:42})");if(extra)run(extra);return run};
const near=(a,b,m)=>assert.ok(Math.abs(a-b)<=Math.max(1,b*1e-6),m+": "+a+" vs "+b);
ok("filing for governor, then Senate, then back to the state seat never changes the dollars in the account",()=>{
 const run=fresh("G.me.nid=30;G.run='none';G.camp=null;G.cash=0;G.cr=360");near(run("G.cr*1000"),360000,"start");
 run("G.n.q=(calNext('gov')-2027)*4-3");
 for(const k of["gov","uss","gov","seat"]){run(`setRun('${k}')`);{const d=run("G.cr*1000");assert.ok(d<=360000+1e-6&&d>=360000-3500*3,"after "+k+": "+d+" (only filing fees may leave the account)")}near(run("G.cash*1000*mfac(moneyK(),G.home)"),run("G.cr*1000"),"displayed in "+k)}});
ok("units follow the office but dollars do not: the same account reads fewer units in a bigger race",()=>{
 const run=fresh("G.run='none';G.camp=null;G.cr=360");const a=run("G.cash");run("G.run='gov'");const b=run("G.cash");assert.ok(b<a/10,a+" -> "+b);near(run("G.cr"),360,"dollars")});
ok("raising and spending change the account only by the amount raised or spent, in real dollars",()=>{
 const run=fresh("G.run='gov';G.camp=null;ensureCamp(1);G.cr=100");const c0=run("G.cr");run("G.cash+=2");near(run("G.cr"),c0+2*run("mfac(moneyK(),G.home)"),"raise");
 run("G.cash-=2");near(run("G.cr"),c0,"spend")});
ok("losing and closing the race records the exact dollars held, and holding them reopens the next race with the same dollars",()=>{
 const run=fresh("G.run='gov';G.camp=null;ensureCamp(1);G.cr=360");run("fundsClose(G.camp,'gov',false)");near(run("G.left.usd"),360000,"held");assert.equal(run("G.cr"),0);
 run("G.camp=null;G.run='uss';");run("G.left.fed=true;G.left.k='uss';ensureCamp(1)");assert.ok(Math.abs(run("G.cr*1000")-360000)<4000,"reopened "+run("G.cr*1000"))});
ok("an old save with only G.cash converts once and keeps the amount the player last saw",()=>{
 const run=fresh("G.run='gov';G.camp=null;G.cr=500");const shown=run("G.cash"),usd=run("G.cr*1000");
 const text=run("saveText()");const o=JSON.parse(text);const gg=o.G||o;delete gg.cr;gg.cash=shown;
 const g2=runtime(root),r2=s=>g2(s);r2("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:5,nm:'Avery Reed',start:'office',age:42})");
 assert.ok(r2("loadText("+JSON.stringify(JSON.stringify(o))+")"),"load");near(r2("G.cash"),shown,"shown");near(r2("G.cr*1000"),usd,"dollars")});
ok("the final push in a special election honors the chosen share",()=>{
 const g=runtime(root),run=s=>g(s);run("render=()=>{};startFresh();newGame("+JSON.stringify({st:"WA",pt:"D",sd:5,nm:"Avery Reed",start:"office",age:42})+")");
 run("res();G.n.q=Math.max(G.n.q,8);G.cap=9;oo().org=8");run("globalThis.SS=STY.spe.mk();SS.t0=G.n.q;SS.open=1");
 let t=0;while(!run("SS.d.opp?1:0")&&t++<40)run("R=R+"+t+"*977;G.cap=9;STY.spe.act(SS,'run')");
 run("G.cr=100;fpSet(.5);blitz(G.camp)");near(run("G.cr"),50,"half kept")});
console.log(n+"/6 passed on "+root);
