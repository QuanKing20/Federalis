"use strict";
// Re-election odds for a sitting governor by situation and effort, and U.S. Senate odds for a challenger. Usage: node candidate-qa/reelection-calibration.cjs [root] [careers] [conditions comma list] [efforts comma list]
// Targets: governors seeking re-election won 74.6% since 1948 and 89% since 2014 (Rutgers Eagleton, https://governors.rutgers.edu/when-governors-seek-re-election).
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||48;
const SW=["OH","PA","GA","MI","WI","AZ","NC","TX"],DEM_LEAN_AGAINST=["TX","FL","IA","OH"],REP_LEAN_AGAINST=["CO","NM","VA","MN"];
const CON={
 ordinary:{st:(sd)=>SW[sd%8],pre:""},
 "bad year":{st:(sd)=>SW[sd%8],pre:"G.n.pp=G.me.p;G.n.u=7;G.n.mood=-1"},
 scandal:{st:(sd)=>SW[sd%8],pre:"pub('scandal',-18,'an ethics probe');pub('scandal',-8,'a reported cover-up')"},
 "approval in the 30s":{st:(sd)=>SW[sd%8],pre:"pub('x',-18,'a failed bill');"},
 "state leans the other way":{st:(sd)=>sd%2?DEM_LEAN_AGAINST[sd%4]:REP_LEAN_AGAINST[sd%4],pre:"",dbg:1}};
const EF={none:"",normal:"fundRaise();appear('u');{const t=G.cash>=adAmt(G.camp,0,'nat')?0:3;if(G.cash>=adAmt(G.camp,t,'nat'))adBuy('rec',t)}"};
const want=(process.argv[4]||Object.keys(CON).join(",")).split(","),efs=(process.argv[5]||"none,normal").split(",");
const out={};
for(const c of want)for(const ef of efs){let n=0,won=0,ap=0;
 for(let sd=1+(+process.env.SEED0||0);sd<=N+(+process.env.SEED0||0);sd++){const g=runtime(root),run=s=>g(s);
  try{const st=CON[c].st(sd),pt=(sd%2?"'D'":"'R'");
   run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:"+pt+",sd:"+sd+",nm:'A B',start:'office',age:45})");
   run("G.yrs=8;G.me.hi=1;G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov';"+CON[c].pre+";G.camp=null;ensureCamp(1);globalThis.LC=G.camp");if(!run("!!LC"))continue;
   ap+=run("appr()");
   for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;run("G.cap=Math.max(G.cap,3);if(G.camp===LC&&!LC.dead){"+EF[ef]+"}");run("tick(1)")}
   if(!run("!!LC.res"))continue;n++;if(run("LC.res.winner===G.me"))won++}catch(e){if(process.env.DBG)console.error(c,sd,String(e).slice(0,160))}}
 out[c+" / "+ef]={decided:n,won,rate:+(won/Math.max(1,n)).toFixed(2),approval:Math.round(ap/Math.max(1,n))}}
console.log(JSON.stringify(out,null,1));
