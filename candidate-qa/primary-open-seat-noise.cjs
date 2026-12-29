"use strict";
// Open-seat (and any non-player) primaries: how often the standing's favourite loses and how far the margin lands from the standing, at several vote-noise sizes.
// Usage: node candidate-qa/primary-open-seat-noise.cjs [root] [games]
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||12,NZ=(process.env.NZ||"2.2,1.6,1.2,1.0").split(",").map(Number),res={};for(const z of NZ)res[z]={open:[],inc:[]};
const sts=["OH","PA","GA","MI","WI","AZ","NC","TX","FL","IA","MN","NM"];
for(let sd=1;sd<=N;sd++)for(const z of NZ){const g=runtime(root),run=s=>g(s);
 try{run("render=()=>{};startFresh();newGame({st:'"+sts[sd%sts.length]+"',pt:'D',sd:"+sd+",nm:'A B',start:'office',age:45})");
  {const r=JSON.parse(run("(()=>{PRNOISE="+z+";const out=[];for(const yr of [2028,2030,2032,2034,2036]){for(const k of ['ush','uss','gov','ss']){let C;try{C=buildContest(k,yr,{npc:1})}catch(e){continue}if(!C||!C.hop)continue;for(const p of ['D','R']){const L=C.hop[p];if(!L||L.length<2)continue;const inc=L.some(c=>c===C.seat),sh=primShares(C,L,p),ord=L.map(c=>[c.id,sh[c.id]]).sort((a,b)=>b[1]-a[1]);primStage(C);const w=C.prim[p];if(!w)continue;const rr=w.rounds[w.rounds.length-1].res,top=rr[0],mine=rr.find(x=>x.id==ord[0][0]);out.push({inc,fav:ord[0][1],second:ord[1][1],favWon:w.win==ord[0][0],gapPre:ord[0][1]-ord[1][1],gapRes:(mine?mine.sh:0)-(rr.find(x=>x.id==ord[1][0])||{sh:0}).sh})}}}return JSON.stringify(out)})()"));
   for(const x of r)(x.inc?res[z].inc:res[z].open).push(x)}}catch(e){if(process.env.DBG)console.error(e.message)}}
for(const z of NZ)for(const kind of ["open","inc"]){const a=res[z][kind];if(!a.length)continue;const lose=a.filter(x=>!x.favWon).length,mae=a.reduce((s,x)=>s+Math.abs(x.gapRes-x.gapPre),0)/a.length;
 const lead=a.filter(x=>x.gapPre>=10),leadLose=lead.filter(x=>!x.favWon).length;
 console.log(JSON.stringify({noise:z,kind,n:a.length,favouriteLosesPct:+(100*lose/a.length).toFixed(1),maeMarginPts:+mae.toFixed(1),leadsOf10plus:lead.length,thoseLostPct:lead.length?+(100*leadLose/lead.length).toFixed(1):null}))}
