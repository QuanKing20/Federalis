"use strict";
// Last published November poll against the result for a sitting governor seeking re-election (normal effort), many states, and what the poll cannot see. Usage: SEED0=0 node candidate-qa/governor-poll-vs-result.cjs [root] [careers]
// Prints one JSON line per race; aggregate with candidate-qa/governor-poll-sum.py.
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||24,S0=+process.env.SEED0||0;
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX","FL","IA","MN","NM","VA","NV","CO","NH","KS","KY","LA","MD"];
const EFF="fundRaise();appear('u');{const t=G.cash>=adAmt(G.camp,0,'nat')?0:3;if(G.cash>=adAmt(G.camp,t,'nat'))adBuy('rec',t)}";
for(let sd=1+S0;sd<=N+S0;sd++){const g=runtime(root),run=s=>g(s);
 try{const st=sts[sd%sts.length];
  run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:"+(sd%2?"'D'":"'R'")+",sd:"+sd+",nm:'A B',start:'office',age:45})");
  run("G.yrs=8;G.me.hi=1;G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.camp=null;ensureCamp(1);globalThis.LC=G.camp;globalThis.LP=null;globalThis.PRX=null");
  if(!run("!!LC"))continue;
  for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;
   run("(()=>{const C=LC;if(C.ph==='gen'&&!C.res){const p=pwPub(C);if(p&&p.opp>0)LP={you:p.you,opp:p.opp,und:p.und,moe:p.moe,q:p.q}}})()");
   run("G.cap=3;if(G.camp===LC&&!LC.dead){"+EFF+"}");
   run("(()=>{const C=LC;if(C.ph==='gen'&&!C.res){const me=G.me,o=me.p==='D'?'R':'D',opp=C.nom&&C.nom[o];if(opp&&C.nom[me.p]===me){const a=shareOf(C,{poll:1}),b=shareOf(C,{});PRX={a:Object.fromEntries(a.P),b:Object.fromEntries(b.P),sh:b.sh,shp:a.sh}}}})()");
   run("tick(1)")}
  if(!run("!!LC.res"))continue;
  console.log(JSON.stringify({st,...JSON.parse(run("JSON.stringify({win:LC.res.winner===G.me,sh:LC.res.sh,me:G.me.p,P:LP,PRE:PRX})"))}))}catch(e){if(process.env.DBG)console.error(sd,String(e).slice(0,200))}}
