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
 assert.match(r.t,/ahead by 11\.0 \(51\u201340, 9% undecided, margin \u00b13\.5 on each share\)/);assert.match(r.a,/9% had not decided.*about 3\.5 points on each candidate\u2019s share, roughly twice their stated margin, so a lead can move by about twice that/)});
ok("the poll row stays when five or more other rows compete for four places, replacing the lowest",()=>{
 run("G.pw=[{q:G.n.q,p:0,n:800,moe:3.5,you:51,opp:40,und:9,k:'gov',rk:['gov',G.camp.yr,pwScopeOf('gov',G.camp),'gen'].join('|'),yr:G.camp.yr,ph:'gen',sc:'state'}]");
 run("pub('x',-14,'a failed bill');G.n.pp='R';G.n.u=7;G.n.mood=-1;G.plat=['hlt','edu'];G.me.acc=[];G.me.eff={};G.dl.push({id:91,q:G.n.q-2,st:'broken',by:'me',mid:0,t:'back the road bill',end:G.n.q-1});G.dl.push({id:92,q:G.n.q-2,st:'broken',by:'me',mid:0,t:'fund the clinic',end:G.n.q-1});G.dl.push({id:93,q:G.n.q-2,st:'broken',by:'me',mid:0,t:'cap rents',end:G.n.q-1})");
 const all=J("(()=>{const o=dangerWatch;return 1})()");const d=J("dangerWatch(G.camp)");
 assert.equal(d.rows.length,4,JSON.stringify(d.rows.map(r=>r.t)));assert.ok(d.rows.some(r=>/Last poll/.test(r.t)),"poll row dropped: "+JSON.stringify(d.rows.map(r=>r.t)));
 for(let i=1;i<d.rows.length;i++)assert.ok(d.rows[i-1].lv>=d.rows[i].lv,"order");
 assert.match(d.rows.find(r=>/Last poll/.test(r.t)).t,/margin \u00b13\.5 on each share/);run("G.pub=[]")});
ok("a debate refreshes this quarter's poll so the next published poll can show it",()=>{
 run("G.pw=[{q:G.n.q,p:0,n:800,moe:3.5,you:51,opp:40,und:9,k:'gov',rk:'x',yr:1,ph:'gen',sc:'state'}]");
 const before=J("G.pw.length");run("debateRun(G.camp)");const rows=J("G.pw");assert.ok(rows.length<=before+0&&rows[rows.length-1].q===J("G.n.q")&&rows[rows.length-1].rk!=='x',JSON.stringify(rows.slice(-1)))});
ok("election night says what moved after the last poll, in the model's own terms, and the official result repeats it",()=>{
 const sts=["OH","PA","GA","MI","WI","AZ","NC","TX"];let withMv=0,seen=0,text=null,html=null,names=new Set();
 for(let sd=1;sd<=14;sd++){const g2=runtime(root),r2=x=>g2(x),J2=x=>JSON.parse(r2("JSON.stringify("+x+")"));
  r2("render=()=>{};startFresh();newGame({st:'"+sts[sd%sts.length]+"',pt:'"+(sd%2?"D":"R")+"',sd:"+sd+",nm:'A B',start:'office',age:45})");
  r2("G.yrs=8;G.me.hi=1;G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.camp=null;ensureCamp(1);globalThis.LC=G.camp");
  if(!r2("!!LC"))continue;for(let q=0;q<16&&!r2("LC.res?1:0");q++){r2("G.cap=3;if(G.camp===LC&&!LC.dead){fundRaise();appear('u')}");r2("tick(1)")}
  if(!r2("(G.en&&G.en.mine&&Number.isFinite(G.en.myShare))?1:0"))continue;seen++;
  const mv=J2("G.en.mv||null");if(mv&&mv.length){withMv++;for(const x of mv){assert.ok(Math.abs(x[1])>=.8,JSON.stringify(mv));names.add(x[0])}text=r2("pollMoved(G.en)");html=r2("officialH()")}}
 assert.ok(seen>=8,"races seen "+seen);assert.ok(withMv>=3,"races with a named mover: "+withMv+" of "+seen);
 assert.match(text,/^After that poll: .* \(points of share\)\.$/);assert.ok(html.includes(text.replace(/&/g,"&amp;"))||html.includes(text),"official result lacks the line");assert.match(html,/each candidate\u2019s share/);
 assert.ok([...names].some(x=>["Local factors","Debate","Late deciders","Turnout","Money still to spend"].includes(x)),JSON.stringify([...names]))});
console.log(n+" checks passed");
