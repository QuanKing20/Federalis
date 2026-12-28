"use strict";
// How much effort a re-election takes: win rate by effort for a sitting state legislator and a sitting governor. none = no campaign actions; light = one appearance a quarter;
// active = one fundraising call, one appearance and one ad a quarter. Real rates: governors 79% (1980-2013) to 89% (2014-2023), https://governors.rutgers.edu/when-governors-seek-re-election.
// Usage: node candidate-qa/reelection-effort.cjs [root] [careers]
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||24,out={};
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX"];
const SC={"state legislator":"G.run='seat'","governor":"G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov'"};
const EF={none:"",light:"appear('u')",active:"fundRaise();appear('u');{const t=G.cash>=adAmt(G.camp,0,'nat')?0:3;if(G.cash>=adAmt(G.camp,t,'nat'))adBuy('rec',t)}"};
for(const [name,pre] of Object.entries(SC))for(const [ef,act] of Object.entries(EF)){let n=0,won=0,sh=0;
 for(let sd=1;sd<=N;sd++){const g=runtime(root),run=s=>g(s);
  try{run("render=()=>{};startFresh();newGame({st:'"+sts[sd%sts.length]+"',pt:"+(sd%2?"'D'":"'R'")+",sd:"+sd+",nm:'A B',start:'office',age:45})");
   run("G.yrs=8;G.me.hi=1;"+pre+";G.camp=null;ensureCamp(1);globalThis.LC=G.camp");if(!run("!!LC"))continue;
   for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;run("G.cap=Math.max(G.cap,3);if(G.camp===LC&&!LC.dead){"+act+"}");run("tick(1)")}
   if(!run("!!LC.res"))continue;n++;if(run("LC.res.winner===G.me"))won++}catch(e){}}
 out[name+" / "+ef]={decided:n,won,rate:+(won/Math.max(1,n)).toFixed(2)}}
console.log(JSON.stringify(out,null,1));
