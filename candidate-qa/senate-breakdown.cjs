"use strict";
// Who wins a U.S. Senate race for the player, split by the office they hold, whether the sitting senator runs, whether the seat is held by the other party, and the state's lean. Prints raw records (JSON lines); aggregate them with candidate-qa/senate-breakdown-sum.py.
// Usage: SEED0=0 node candidate-qa/senate-breakdown.cjs [root] [careers] [office: seat|ush|gov]
// Real rate to compare: Senate incumbents seeking re-election lost 20 of 144 (13.9%) in 2012-2020 (Brookings Vital Statistics on Congress, Table 2-8).
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||24,OFF=process.argv[4]||"seat";
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX","FL","IA","MN","NM","VA","NV","CO","NH","MT","SC","IN","MO"];
const PRE={seat:"G.off=0",ush:"G.USH[0]=G.me;G.off=4;G.me.hi=2",gov:"setExec('gov',G.me,'won');G.off=1;G.me.hi=2"};
const EFF="fundRaise();appear('u');{const t=G.cash>=adAmt(G.camp,0,'nat')?0:3;if(G.cash>=adAmt(G.camp,t,'nat'))adBuy('rec',t)}";
const S0=+process.env.SEED0||0;
for(let sd=1+S0;sd<=N+S0;sd++){const g=runtime(root),run=s=>g(s);
 try{const st=sts[sd%sts.length];
  run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:"+(sd%2?"'D'":"'R'")+",sd:"+sd+",nm:'A B',start:'office',age:45})");
  run("G.yrs=8;G.me.hi=1;G.me.nid=22;"+PRE[OFF]+";G.n.q=(calNext('uss')-2027)*4-3;G.run='uss';G.camp=null;ensureCamp(1);globalThis.LC=G.camp;G.me.acc=[1,2,3,4].map(i=>({q:0,t:'L'+i,iss:['edu'],ch:'SH'}))");
  if(!run("!!LC"))continue;
  const meta=JSON.parse(run("JSON.stringify({runs:!!LC.runs,hasSeat:!!LC.seat,same:!!(LC.seat&&LC.seat.p===G.me.p),lean:(G.me.p==='D'?1:-1)*G.S[G.home].lean,pnom:LC.hop[G.me.p].length})"));
  for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;run("G.cap=Math.max(G.cap,3);if(G.camp===LC&&!LC.dead){"+EFF+"}");run("tick(1)")}
  if(!run("!!LC.res"))continue;
  const r=JSON.parse(run("JSON.stringify({nom:LC.res.D===G.me||LC.res.R===G.me,win:LC.res.winner===G.me})"));
  console.log(JSON.stringify({office:OFF,st,...meta,...r}))}catch(e){}}
