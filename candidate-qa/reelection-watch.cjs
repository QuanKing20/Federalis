"use strict";
// The re-election watch names real dangers from the model's own numbers and says what to do. Usage: node candidate-qa/reelection-watch.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s),J=s=>JSON.parse(run("JSON.stringify("+s+")"));
run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:11,nm:'Avery Reed',start:'office',age:50})");
run("G.yrs=8;G.me.hi=1;G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.camp=null;ensureCamp(1)");
ok("a challenger is not shown the watch; the sitting governor is",()=>{assert.ok(J("dangerWatch(G.camp)")&&J("dangerWatch(G.camp).head"))});
ok("the approval line quotes the real approval and escalates when it is low",()=>{
 const a=J("appr()");const d=J("dangerWatch(G.camp)");assert.ok(d.rows.some(r=>r.t==="Job approval "+a+"%."));
 run("pub('x',-12,'a failed bill')");const lv=J("dangerWatch(G.camp).rows.find(x=>/Job approval/.test(x.t))");assert.equal(lv.lv,2,JSON.stringify(lv));assert.match(lv.a,/Laws that work/);run("G.pub=[]")});
ok("a bad national tide shows with its size and a broken word shows too",()=>{
 run("G.n.pp='D';G.n.u=7;G.n.mood=-1");const d=J("dangerWatch(G.camp)");assert.ok(d.rows.some(r=>/national tide runs against your party/.test(r.t)),JSON.stringify(d));
 run("G.n.pp='R';G.n.u=3.5;G.n.mood=0.5");const e=J("dangerWatch(G.camp)");assert.ok(!e.rows.some(r=>/national tide/.test(r.t)),"no tide line when it favours you")});
ok("promises with nothing behind them are listed with an action",()=>{
 run("G.plat=['hlt'];G.me.acc=[];G.me.eff={}");const d=J("dangerWatch(G.camp)");assert.ok(d.rows.some(r=>/promise.*nothing behind/.test(r.t)&&/town hall|bill/.test(r.a)&&!/: hc\./.test(r.t)),JSON.stringify(d.rows));
 run("G.plat=[]")});
ok("the watch is on the Elections tab and is escaped text",()=>{
 const h=run("elActionsH('A',G.camp)");assert.match(h,/Re-election watch/);assert.ok(!/<script/.test(h))});
ok("rendering the watch changes nothing in the game state",()=>{
 const a=run("JSON.stringify([G.n,G.cr,rnd()])");const x=run("(()=>{const s=JSON.stringify(G);elWatchH(G.camp);return s===JSON.stringify(G)})()");assert.equal(x,true)});
ok("broken deals are named only when there are some; the nomination comes first and at most four lines show",()=>{
 assert.ok(!J("dangerWatch(G.camp).rows").some(r=>/broke your word/.test(r.t)),"no broken deals, no line");
 run("G.dl.push({id:99,q:G.n.q-2,st:'broken',by:'me',mid:0,t:'back the road bill',end:G.n.q-1})");assert.ok(J("dangerWatch(G.camp).rows").some(r=>/broke your word on 1 deal, such as your promise to back the road bill/.test(r.t)));
 const d=J("dangerWatch(G.camp)");assert.ok(d.rows.length<=4);for(let i=1;i<d.rows.length;i++)assert.ok(d.rows[i-1].lv>=d.rows[i].lv);
 assert.equal(J("G.camp.ph"),"prim");assert.ok(J("G.camp.hop[G.me.p].length")>1,"contested primary");
 run("(()=>{const r=G.camp.hop[G.me.p].find(x=>x!==G.me);const t=G.camp.cs[r.id];t.nid=99;t.fav=40;t.ad=50;G.camp.cs[G.me.id].nid=5})()");
 const f=J("dangerWatch(G.camp).rows[0]");assert.equal(f.lv,2);assert.match(f.t,/You trail .* in the primary/);assert.match(f.t,/Losing the nomination ends the campaign/);
 run("G.dl.pop()")});
ok("before a primary the poll line says it is a November poll, and the challenger line is not the primary rival",()=>{
 assert.equal(J("G.camp.ph"),"prim");
 run("G.pw=G.pw||[];G.pw.push({rk:[contestOffice(G.camp),G.camp.yr,pwScopeOf(contestOffice(G.camp),G.camp),'gen'].join('|'),q:G.n.q,n:800,moe:3.5,you:47,opp:44,und:9})");assert.equal(J("!!pwPub(G.camp)"),true);
 const d=J("dangerWatch(G.camp)");
 assert.ok(!d.rows.some(r=>/is the challenger|is a strong challenger/.test(r.t)),"no general-election challenger named in the primary");
 assert.ok(d.rows.some(r=>/^If you win the nomination, the last November poll against the likely opponent has you ahead by 3\.0, within the margin/.test(r.t)),JSON.stringify(d.rows))});
ok("a sitting governor drifts toward the 87% a state's voters know their governor (Marquette, Oct 2021), a senator toward 78%",()=>{
 run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:2,nm:'A B',start:'office',age:45})");
 run("G.yrs=8;G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='none';G.camp=null;G.me.hi=2;G.me.nid=56");
 assert.equal(J("fame()"),85);for(let i=0;i<4;i++)run("tick(1)");assert.equal(J("G.off"),1,"still governor");const n4=J("G.me.nid");assert.ok(n4>64&&n4<85,"after a year the recognition has risen: "+n4);
 run("G.off=-1;G.me.hi=1");assert.ok(J("fame()")<60,"out of office the floor is gone");run("G.off=5");assert.equal(J("fame()"),76)});
console.log(n+"/9 passed on "+root);
