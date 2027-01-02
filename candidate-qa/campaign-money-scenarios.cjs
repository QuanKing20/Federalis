"use strict";
// Before/after of the chances-aware fundraising rule for the races most players face. old = fundViab forced to 1; new = the game's rule.
// Strategy "money" = one fundraising call, one appearance and one ad per quarter; "grassroots" = one fundraising call, one appearance, local press and a volunteer weekend, no ads.
// Reports wins, final recognition and money spent. Usage: node candidate-qa/campaign-money-scenarios.cjs [root] [careers] [money|grassroots] [only-scenario-substring]
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||24,GR=process.argv[4]==="grassroots",ONLY=process.argv[5]||"",out={};
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX"];
const SC={
 "state legislator re-election":{pre:"G.run='seat'",nid:null},
 "first U.S. House run":{pre:"G.run='ush'",nid:15},
 "governor re-election":{pre:"G.n.q=(calNext('gov')-2027)*4-3;setExec('gov',G.me,'won');G.off=1;G.run='gov'",nid:70},
 "U.S. Senate run, recognition 22":{pre:"G.n.q=(calNext('uss')-2027)*4-3;G.run='uss'",nid:22},
 "governor challenger, recognition 22":{pre:"G.n.q=(calNext('gov')-2027)*4-3;G.run='gov'",nid:22}};
for(const [name,sc] of Object.entries(SC)){if(ONLY&&!name.includes(ONLY))continue;for(const arm of(process.env.ARM?[process.env.ARM]:["old","new"])){let n=0,won=0,nid=0,sp=0,err=0,nom=0;
 for(let sd=1+(+process.env.SEED0||0);sd<=N+(+process.env.SEED0||0);sd++){const g=runtime(root),run=s=>g(s);
  try{run("render=()=>{};startFresh();newGame({st:'"+sts[sd%sts.length]+"',pt:"+(sd%2?"'D'":"'R'")+",sd:"+sd+",nm:'A B',start:'office',age:45})");
   if(arm=="old")run("fundViab=()=>1");
   run("G.yrs=8;G.me.hi=1;"+(sc.nid==null?"":"G.me.nid="+sc.nid+";")+sc.pre+";G.camp=null;ensureCamp(1);G.me.acc=[1,2,3,4].map(i=>({q:0,t:'L'+i,iss:['edu'],ch:'SH'}));globalThis.LC=G.camp");
   if(!run("!!LC"))continue;
   for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;run("G.cap=Math.max(G.cap,3);if(G.camp===LC&&!LC.dead){"+(GR?"fundRaise();appear('u');localPress();volunteerDrive()":"fundRaise();appear('u');{const t=G.cash>=adAmt(G.camp,0,'nat')?0:3;if(G.cash>=adAmt(G.camp,t,'nat'))adBuy('rec',t)}")+"}");run("tick(1)")}
   const r=JSON.parse(run("JSON.stringify({res:!!LC.res,win:!!(LC.res&&LC.res.winner===G.me),nom:!!(LC.res&&(LC.res.D===G.me||LC.res.R===G.me)),nid:cs(LC,G.me).nid,sp:cs(LC,G.me).sp*1000*mfac(contestOffice(LC),G.home)})"));
   if(!r.res)continue;n++;if(r.nom)nom++;nid+=r.nid||0;sp+=r.sp||0;if(r.win)won++}catch(e){err++}}
 out[name+" / "+arm]={decided:n,nominee:nom,won,avgNid:+(nid/Math.max(1,n)).toFixed(1),avgSpentUSD:Math.round(sp/Math.max(1,n)),errors:err}}}
console.log(JSON.stringify(out,null,1));
