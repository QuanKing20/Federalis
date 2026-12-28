"use strict";
// How often a challenger beats a sitting member of their own party in a primary, with the standing shown before the vote and the vote itself.
// Usage: SEED0=0 node candidate-qa/primary-challenger-rate.cjs [root] [careers]  (prints one JSON line per primary)
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||40,S0=+process.env.SEED0||0,OFF=process.env.OFFICE||"ush";
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX","FL","IA","MN","NM","VA","NV","CO","NH","KS","KY","LA","MD"];
for(let sd=1+S0;sd<=N+S0;sd++){const g=runtime(root),run=s=>g(s);
 try{const st=sts[sd%sts.length],pt=sd%2?"D":"R";
  run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:'"+pt+"',sd:"+sd+",nm:'A B',start:'office',age:43,se:'comp'})");
  run("G.yrs=2;G.n.q=1;G.me.pet={ush:99999,uss:99999,gov:99999};G.cash=2000;G.me.hi=0;setRun('"+OFF+"')");
  const vv=run("(G.camp&&G.camp.k==='"+OFF+"'&&G.camp.ph==='prim'&&G.camp.seat&&G.camp.seat!==G.me&&G.camp.seat.p===G.me.p&&G.camp.hop[G.me.p].length>1)?1:0");if(process.env.DBG)console.error("seed",sd,st,pt,vv);if(vv!=1)continue;
  run("globalThis.CC=G.camp;globalThis.PRX=null;const o=primStage;globalThis.primStage=function(C){if(C===CC&&!PRX){const L=C.hop[G.me.p],sh=primShares(C,L,G.me.p),en=Object.fromEntries(L.map(c=>[c.id,C.cs[c.id].end]));PRX={sh:sh[G.me.id],inc:sh[C.seat.id],end:en[G.me.id],endInc:en[C.seat.id],seatEnd:en}}return o.apply(this,arguments)}");
  if(process.env.PRN)run("PRNOISE="+process.env.PRN);if(process.env.INC)run("INCSUP="+process.env.INC);if(process.env.INCHB)run("INCHB="+process.env.INCHB);
  for(let q=0;q<8;q++){if(run("CC.ph==='gen'||CC.dead?1:0")==1)break;
   run("G.cap=3;if(G.camp===CC&&!CC.dead){fundRaise();volunteerDrive();localPress()}");if(process.env.STRONG==="1"||process.env.STRONG==="2")run("(()=>{const s=CC.cs[G.me.id];s.nid=Math.max(s.nid,35);s.fav=Math.max(s.fav,8);s.gnd=Math.max(s.gnd,30);s.ad=Math.max(s.ad,6)})()");if(process.env.STRONG==="2")run("(()=>{CC.seat.mo=-1;CC.cs[CC.seat.id].fav=Math.min(CC.cs[CC.seat.id].fav,-8)})()");
   run("globalThis.LASTSH=(()=>{try{return primShares(CC,CC.hop[G.me.p],G.me.p)[G.me.id]}catch(e){return null}})()");
   run("tick(1)")}
  const r=JSON.parse(run("JSON.stringify({win:CC.nom[G.me.p]===G.me,res:(CC.prim&&CC.prim[G.me.p])?CC.prim[G.me.p].rounds[0].res.find(x=>x.id==G.me.id).sh:null,pre:PRX,last:LASTSH})")||"null");
  if(process.env.DBG)console.error(sd,JSON.stringify(r).slice(0,150));
  if(r&&r.pre)console.log(JSON.stringify({st,office:OFF,...r}))}catch(e){if(process.env.DBG)console.error(sd,String(e).slice(0,160))}}
