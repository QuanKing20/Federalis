"use strict";
// A late lead that disappears must be explainable: the watch always shows the last poll, a debate shows in the poll that follows it, and the hidden local swing is bounded.
// Usage: node candidate-qa/poll-vs-result-governor.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s),J=s=>JSON.parse(run("JSON.stringify("+s+")"));
run("render=()=>{};startFresh();newGame({st:'TX',pt:'R',sd:8,nm:'Avery Reed',start:'office',age:50})");
run("G.yrs=8;G.me.hi=1;G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.camp=null;ensureCamp(1)");
ok("the hidden local swing never exceeds its cap, over 400 contests",()=>{
 const m=J("(()=>{let mx=0;for(let i=0;i<400;i++){const C=buildContest('gov',G.camp.yr,{});mx=Math.max(mx,Math.abs(C.hid.nz))}return mx})()");assert.ok(m<=3+1e-9&&m>1.5,"max "+m)});
run("G.camp.ph='gen';G.camp.nom={D:G.camp.nom&&G.camp.nom.D||G.camp.seat,R:G.me};");
ok("a poll with a big lead still shows on the watch, with the numbers, the undecided and the polling-miss reminder (Shirani-Mehr et al.)",()=>{
 run("G.pw=[{q:G.n.q,p:0,n:800,moe:3.5,you:51,opp:40,und:9,k:'gov',rk:['gov',G.camp.yr,pwScopeOf('gov',G.camp),'gen'].join('|'),yr:G.camp.yr,ph:'gen',sc:'state'}]");
 const d=J("dangerWatch(G.camp)"),r=d.rows.find(x=>/Last poll/.test(x.t));assert.ok(r,JSON.stringify(d.rows));
 assert.match(r.t,/ahead by 11\.0 \(51\u201340, 9% undecided, margin \u00b13\.5\)/);assert.match(r.a,/9% had not decided.*about 3\.5 points, roughly twice their stated margin/)});
ok("a debate refreshes this quarter's poll so the next published poll can show it",()=>{
 run("G.pw=[{q:G.n.q,p:0,n:800,moe:3.5,you:51,opp:40,und:9,k:'gov',rk:'x',yr:1,ph:'gen',sc:'state'}]");
 const before=J("G.pw.length");run("debateRun(G.camp)");const rows=J("G.pw");assert.ok(rows.length<=before+0&&rows[rows.length-1].q===J("G.n.q")&&rows[rows.length-1].rk!=='x',JSON.stringify(rows.slice(-1)))});
console.log(n+" checks passed");
