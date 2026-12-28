"use strict";
// Lose once, come back better known: a state representative at 22% recognition runs for governor with a money-heavy plan and loses; for four years the player either does nothing (idle)
// or works the out-of-office "Rebuild" choices every quarter (rebuild: newspaper column, door-knocking, meetings, advocacy); then runs again the next time the office is up.
// Reports recognition when the second campaign opens and wins in the second race, among careers that lost the first. Usage: node candidate-qa/campaign-comeback.cjs [root] [careers]
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||12,out={};
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX"];
for(const arm of["idle","rebuild"]){let lost=0,nid2=0,won2=0,sp2=0,n2=0,err=0;
 for(let sd=1;sd<=N;sd++){const g=runtime(root),run=s=>g(s);
  try{run("render=()=>{};startFresh();newGame({st:'"+sts[sd%sts.length]+"',pt:"+(sd%2?"'D'":"'R'")+",sd:"+sd+",nm:'A B',start:'office',age:45})");
   run("G.yrs=8;G.me.hi=1;G.me.nid=22;G.n.q=(calNext('gov')-2027)*4-3;G.run='gov';G.camp=null;ensureCamp(1);G.me.acc=[1,2,3,4].map(i=>({q:0,t:'L'+i,iss:['edu'],ch:'SH'}));globalThis.LC=G.camp");
   const play="G.cap=Math.max(G.cap,3);if(G.camp===LC&&!LC.dead){fundRaise();appear('u');appear('s');{const t=G.cash>=adAmt(G.camp,0,'nat')?0:3;if(G.cash>=adAmt(G.camp,t,'nat'))adBuy('rec',t)}}";
   for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;run(play);run("tick(1)")}
   if(!run("!!(LC.res&&LC.res.winner!==G.me)"))continue;lost++;
   // keep the leftover money
   run("{const it=G.inbox.find(i=>i.sub==='left');if(it)campAct(it,'keep')}");
   for(let q=0;q<40;q++){const up=run("calNext('gov')-Y0()");if(up<=0&&run("G.n.q%4")<1)break;
    if(arm=="rebuild")run("(()=>{const s=G.sx.st.find(x=>x.k==='out'&&x.open&&x.pend);if(!s)return;const a=sxAskOf(s);if(!a)return;for(const id of['paper','door','meet','adv']){const o=a.opts.find(x=>x.id===id&&!x.lock);if(o){sxDo(s.id,id,s.stg,s.due,s.askId);return}}})()");
    run("tick(1)")}
   run("G.run='gov';G.camp=null;ensureCamp(1);globalThis.LC=G.camp");if(!run("!!LC"))continue;
   const nidStart=run("pwNid()");
   for(let q=0;q<16;q++){if(run("LC.res?1:0")==1)break;run(play);run("tick(1)")}
   if(!run("!!LC.res"))continue;n2++;nid2+=nidStart;sp2+=run("cs(LC,G.me).sp*1000*mfac(contestOffice(LC),G.home)")||0;if(run("LC.res.winner===G.me"))won2++}catch(e){err++}}
 out[arm]={lostFirst:lost,secondRaces:n2,avgNidAtSecondCampaign:+(nid2/Math.max(1,n2)).toFixed(1),wonSecond:won2,avgSpentSecondUSD:Math.round(sp2/Math.max(1,n2)),errors:err}}
console.log(JSON.stringify(out,null,1));
