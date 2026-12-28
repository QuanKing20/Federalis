"use strict";
// Fundraising on the scale of real campaigns: what twelve calls raise at low, middle and high recognition, in dollars, against totals read from sources (docs/research/campaign-money.md).
// FEC 2022 Ohio U.S. Senate (api.open.fec.gov, read 2026-12-28): Patel $86k, Harper $1.3M, Mandel $3.2M, Vance $16.0M. FEC 2022 Ohio U.S. House (same API): long shots $15k-$100k, challengers $100k-$1M,
// incumbents $1M-$4M. Ohio governor to 3 June 2022 (Ballotpedia news, read 2026-12-28): Whaley $4.5M, DeWine $12.3M. Usage: node candidate-qa/campaign-money-real-dollars.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s);run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:3,nm:'Avery Reed',start:'office',age:45})");
const twelve=(k,nid)=>run(`(()=>{G.run='${k}';G.camp=null;G.yrs=8;G.me.hi=1;G.me.nid=${nid};G.n.q=(calNext('${k}')-2027)*4-3;ensureCamp(1);G.cr=0;let t=0;for(let i=0;i<12;i++)t+=fundAmt('${k}',.5)*1000*mfac('${k}',G.home);return t})()`);
const M=1e6,K=1e3;const between=(v,a,b,m)=>assert.ok(v>=a&&v<=b,m+": $"+Math.round(v)+" not in $"+a+"-$"+b);
ok("Ohio U.S. Senate: 3% raises tens of thousands (Patel $86k), 20% about a million (Harper $1.3M), 90% well over ten million (Vance $16.0M)",()=>{
 between(twelve("uss",3),20*K,200*K,"3%");between(twelve("uss",20),.4*M,3*M,"20%");between(twelve("uss",90),10*M,30*M,"90%")});
ok("Ohio governor: 9% raises a few hundred thousand, 30% a few million (Whaley $4.5M), 90% well over ten million (DeWine $12.3M by June 2022)",()=>{
 between(twelve("gov",9),.1*M,1.2*M,"9%");between(twelve("gov",30),1.5*M,6*M,"30%");between(twelve("gov",90),10*M,30*M,"90%")});
ok("Ohio U.S. House: 10% is a long shot to a challenger ($15k-$1M), 90% an incumbent ($1M-$4M)",()=>{
 between(twelve("ush",10),30*K,500*K,"10%");between(twelve("ush",90),1*M,4*M,"90%")});
ok("a state house race: a campaign raises tens of thousands to low hundreds of thousands, a challenger about a third of an incumbent",()=>{
 const lo=twelve("seat",5),hi=twelve("seat",90);between(hi,40*K,300*K,"incumbent");assert.ok(lo/hi>.3&&lo/hi<.5,"challenger share "+lo/hi)});
ok("a statewide candidate cannot buy a modest TV buy at 9% recognition but can buy a small flight",()=>{
 run("G.run='gov';G.camp=null;G.me.nid=9;ensureCamp(1);G.cr=300");assert.deepEqual(JSON.parse(run("JSON.stringify(adTiers(G.camp))")),[3,0,1]);
 assert.ok(run("adAmt(G.camp,3,'nat')*1000*mfac('gov',G.home)")<1e6,"small flight under a million dollars");
 run("G.cr=9000");assert.deepEqual(JSON.parse(run("JSON.stringify(adTiers(G.camp))")),[0,1,2])});
ok("money held from an earlier campaign pays a verified filing fee, a refusal at $0 says plainly what is missing, and an Ohio governor files by signatures with no fee",()=>{
 run("render=()=>{};startFresh();newGame({st:'WA',pt:'D',sd:3,nm:'Avery Reed',start:'office',age:45})");
 run("G.yrs=8;G.me.hi=1;G.run='none';G.camp=null;G.cr=0;G.me.nid=30;G.n.q=(calNext('gov')-2027)*4-3;G.left={usd:97000,cash:5,k:'seat',st:'WA',yr:2026,q:G.n.q-4,fed:false}");
 assert.equal(run("balOf('WA','gov').v"),1,"Washington governor fee is a checked figure");
 assert.equal(run("balRoute('gov').route"),"fee");assert.equal(run("setRun('gov')"),"");assert.ok(run("G.cr")>94&&run("G.cr")<95,"fee $2,343 paid from held $97,000: "+run("G.cr"));
 run("G.run='none';G.camp=null;G.cr=0;G.left=null;CD.ask='gov'");const why=run("cdFile('gov');CD.why");assert.match(why,/^You cannot run: you need \$2,343 to file for governor; your campaign has \$0\. Raise money first/);assert.doesNotMatch(why,/statute|checked|about/);assert.equal(run("CD.ask"),"gov");
 run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:3,nm:'Avery Reed',start:'office',age:45})");
 run("G.yrs=8;G.me.hi=1;G.run='none';G.camp=null;G.cr=0;G.me.nid=30;G.n.q=(calNext('gov')-2027)*4-3");
 assert.equal(run("balOf('OH','gov').fee"),0,"Ohio governor has no filing fee");assert.equal(run("balOf('OH','gov').sig"),1000);assert.equal(run("balRoute('gov').route"),null,"no signatures yet, no fee route");
 assert.match(run("balText('gov')"),/^1000 valid petition signatures$/)});
 ok("an unchecked fee reads as an estimate on screen and a checked one does not",()=>{run("G.home='XX'");assert.match(run("balText('gov')"),/filing fee of about \$3,500$/);assert.doesNotMatch(run("balText('gov')"),/statute|checked/);run("G.home='NC'");assert.match(run("balText('ush')"),/a \$1,740 filing fee$/);run("G.home='OH'")});
ok("staff pay is in real dollars: a statewide campaign manager about $100-200k a quarter, a House manager $50-100k, a state house manager $20-50k",()=>{
 const pay=k=>run(`(()=>{G.run='${k}';G.camp=null;G.n.q=(calNext('${k}')-2027)*4-3;ensureCamp(1);return hqQuote('mgr').salary*1000*mfac('${k}',G.home)})()`);
 between(pay("gov"),100*K,200*K,"governor");between(pay("ush"),50*K,100*K,"House");between(pay("seat"),20*K,50*K,"state house")});
ok("the race view's ad buttons print dollars, not units: a modest statewide buy reads in millions",()=>{
 run("G.run='gov';G.camp=null;G.me.nid=40;G.n.q=(calNext('gov')-2027)*4-3;ensureCamp(1);G.cr=9000");
 const labs=run("rkMoves(rkData(G.camp)).filter(m=>m.k==='rec'||m.k==='att').flatMap(m=>(m.tiers||[]).map(t=>t.lab)).join(' | ')");
 assert.match(labs,/\$5\.1 million/,labs);assert.doesNotMatch(labs,/\$28k/,labs)});
console.log(n+"/9 passed on "+root);
