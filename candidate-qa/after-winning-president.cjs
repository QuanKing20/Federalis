"use strict";
// Winning the presidency must not stop the game, whatever petition drives came before, and the term count must stay a number.
// Found in playthrough B: petition drives and presidential terms were stored in the same field, so the first quarter after a win threw.
const fs=require("fs"),path=require("path"),assert=require("assert/strict");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);const root=process.argv[2]||"desktop-preview";
let bad=0,n=0;const ok=(m,f)=>{n++;try{f();console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m+": "+String(e.message).split("\n")[0])}};
const start=()=>{const run=runtime(root);run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:78,nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick()");return run};
const win=run=>{run("cdAsk('pres');cdFile('pres');const s0=cs(G.camp,G.me);s0.end=3;s0.fav=60;s0.nid=97;G.camp.hop.D.filter(c=>c!==G.me).forEach(c=>{c.ideo=.9})");
 for(let i=0;i<10&&run("G.off")!==2;i++){run("if(G.camp){const s=cs(G.camp,G.me);s.fav=60;s.gnd=100;s.ad=20}G.inbox=[];tick(1)")}assert.equal(run("G.off"),2,"did not win the presidency")};
ok("a president plays on for four years",()=>{const run=start();win(run);assert.equal(run("G.me.pt"),1);const q=run("G.n.q");for(let i=0;i<16;i++)run("G.inbox=[];tick(1)");assert.equal(run("G.n.q"),q+16)});
ok("a president who once ran a petition drive for governor has served one term, not a word",()=>{const run=start();run("G.cap=4;balDrive('gov')");assert.equal(run("petKey(G.me)"),"gov");win(run);assert.equal(run("G.me.pt"),1);for(let i=0;i<4;i++)run("G.inbox=[];tick(1)")});
ok("older saves: a drive stored in the old field goes on, a damaged term count reads as one term",()=>{const run=start();run("G.me.pt='gov'");assert.equal(run("petKey(G.me)"),"gov");assert.equal(run("presTerms(G.me)"),0);
 run("G.inbox=[];tick(1)");assert.ok(run("G.me.pet&&G.me.pet.gov>0"),"volunteers stopped");run("G.me.pt='gov1'");assert.equal(run("petKey(G.me)"),null);assert.equal(run("presTerms(G.me)"),1);run("G.inbox=[];tick(1)")});
ok("two terms still bar a third",()=>{const run=start();run("G.me.pt=2");assert.match(run("eligP('pres')"),/Twenty-Second/);run("G.me.pt=1");assert.doesNotMatch(String(run("eligP('pres')")),/Twenty-Second/)});
ok("before the first poll a primary's early estimate names the other party's candidate",()=>{const run=start();run("cdAsk('pres');cdFile('pres');G.pw=[]");const f=JSON.parse(run("JSON.stringify((()=>{const f=seasonFacts(G.camp);return[f.on,!!f.p,!!f.est]})())"));assert.deepEqual(f.slice(1),[false,true]);assert.match(f[0],/Republican/)});
console.log((n-bad)+"/"+n+" passed on "+root);process.exit(bad?1:0);
