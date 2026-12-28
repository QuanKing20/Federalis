"use strict";
// Balance of the recognition-scaled fundraising (fundViab) for governor races: the same fixtures with the scaling removed (old) and in place (new).
// A state representative with a given recognition declares for governor and spends every slot on fundraising for three quarters, then plays to the election.
// Reports money raised and, over the seeds, how often the candidate wins the nomination and the office. Usage: node candidate-qa/campaign-money-balance.cjs [root] [seeds=40]
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||40,out={};
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX"];
for(const nid of[22,45,70])for(const arm of["old","new"]){let raised=0,nom=0,won=0,n=0;
 for(let sd=1;sd<=N;sd++){const g=runtime(root),run=s=>g(s);
  run("render=()=>{};startFresh();newGame({st:'"+sts[sd%sts.length]+"',pt:"+(sd%2?"'D'":"'R'")+",sd:"+sd+",nm:'A B',start:'office',age:45})");
  if(arm=="old")run("fundViab=()=>1");
  try{run("G.yrs=8;G.me.hi=1;G.me.nid="+nid+";G.n.q=(calNext('gov')-2027)*4-3;G.run='gov';G.camp=null;ensureCamp(1);G.cash=0;G.me.acc=[1,2,3,4].map(i=>({q:0,t:'L'+i,iss:['edu'],ch:'SH'}));globalThis.LC=G.camp");
   let c0=0;for(let q=0;q<14;q++){if(run("LC.res?1:0")==1)break;run("G.cap=Math.max(G.cap,3);if(LC&&!LC.dead&&G.camp===LC&&LC.k)for(let i=0;i<3;i++)fundRaise()");run("tick(1)")}
   const r=JSON.parse(run("JSON.stringify({res:!!LC.res,nom:LC.nom&&LC.nom[G.me.p]===G.me||(LC.res&&LC.res.winner===G.me),win:LC.res&&LC.res.winner===G.me,sp:cs(LC,G.me).sp})"));
   n++;raised+=r.sp||0;if(r.nom)nom++;if(r.win)won++}catch(e){}}
 out[nid+"/"+arm]={n,avgSpentUnits:+(raised/Math.max(1,n)).toFixed(1),nominated:nom,won}}
console.log(JSON.stringify(out,null,1));
