"use strict";
// Winning the presidency must not stop the turn, whatever petition drives came before, and the count of terms won must stay a number.
// Petition drives and presidential terms were stored in the same field, so quarters after a win threw partway: in Mississippi, New Jersey and Virginia that included election quarters.
const fs=require("fs"),path=require("path"),assert=require("assert/strict");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);const root=process.argv[2]||"desktop-preview";
let bad=0,n=0;const ok=(m,f)=>{n++;try{f();console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m+": "+String(e.message).split("\n")[0])}};
const start=(st="OH",at="office")=>{const run=runtime(root);run(`render=()=>{};startFresh();newGame({st:'${st}',pt:'D',sd:78,nm:'Gordon Hale',start:'${at}',age:52,se:'safe'})`);return run};
const adv=run=>run("G.inbox=[];tick(1)");
const campaign=run=>run("G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();cdAsk('pres');cdFile('pres');const s0=cs(G.camp,G.me);s0.end=3;G.camp.hop.D.filter(c=>c!==G.me).forEach(c=>{c.ideo=.9})");
const win=run=>{campaign(run);for(let i=0;i<10&&run("G.off")!==2;i++){run("if(G.camp){const s=cs(G.camp,G.me);s.fav=60;s.nid=97;s.gnd=100;s.ad=20}");adv(run)}assert.equal(run("G.off"),2,"did not win the presidency")};
// In office on election day, reached directly, so every state can be tried.
const sworn=st=>{const run=start(st);for(let i=0;i<7;i++)adv(run);run("G.me.pt=1;G.me.hi=3;setExec('pres',G.me,'won');G.off=2;G.run='none';G.camp=null");return run};
ok("a president elected in the game plays on for four years",()=>{const run=start();win(run);assert.equal(run("G.me.pt"),1);const q=run("G.n.q");for(let i=0;i<16;i++)adv(run);assert.equal(run("G.n.q"),q+16)});
ok("a president who once ran a petition drive for governor has won one term, not a word",()=>{const run=start();run("G.cap=4;balDrive('gov')");assert.equal(run("G.me.ptk"),"gov");assert.equal(run("G.me.pet.gov>0"),true);win(run);assert.equal(run("G.me.pt"),1);for(let i=0;i<4;i++)adv(run)});
for(const st of["MS","NJ","VA","KY","LA"])ok(st+": no quarter of the term stops, and elections are held",()=>{const run=sworn(st);const at=[];for(let i=0;i<16;i++){run("G.E=null");adv(run);if(run("!!G.E"))at.push(run("G.n.q"))}
 for(const q of[15,23])assert.ok(at.includes(q),"no election at quarter "+q+": "+at)});
ok("older saves: a drive stored in the old field goes on",()=>{const run=start();run("G.me.pt='gov'");assert.equal(run("petKey(G.me)"),"gov");assert.equal(run("presTerms(G.me)"),0);const a=run("(G.me.pet||{}).gov||0");adv(run);assert.ok(run("G.me.pet.gov")>a,"volunteers stopped")});
ok("older saves: the terms won are read back",()=>{const run=start();for(const[v,t]of[["gov1",1],["gov11",2],["seat1",1]]){run(`G.me.pt='${v}'`);assert.equal(run("presTerms(G.me)"),t,v);assert.equal(run("petKey(G.me)"),null)}
 run("G.me.pt='gov';G.me.hi=3");assert.equal(run("presTerms(G.me)"),1,"former president");run("G.me.pt='gov1'");adv(run)});
ok("two terms bar a third, also in an older save, and a new drive keeps the count",()=>{const run=start();for(const v of["2","'gov11'"]){run("G.me.pt="+v);assert.match(run("eligP('pres')"),/Twenty-Second/)}
 run("G.cap=4;balDrive('gov')");assert.equal(run("G.me.pt"),2);assert.equal(run("G.me.ptk"),"gov");run("G.me.pt=1");assert.doesNotMatch(String(run("eligP('pres')")),/Twenty-Second/)});
ok("before the first poll a primary's early estimate names the other party's candidate",()=>{const run=start();run("G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();cdAsk('pres');cdFile('pres');G.pw=[]");const f=JSON.parse(run("JSON.stringify((()=>{const f=seasonFacts(G.camp);return[f.on,!!f.p,!!f.est]})())"));assert.deepEqual(f.slice(1),[false,true]);assert.match(f[0],/Republican/)});
console.log((n-bad)+"/"+n+" passed on "+root);process.exit(bad?1:0);
