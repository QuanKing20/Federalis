"use strict";
// How far the final general-election poll is from the count, over many generals. The poll is pollOf (the model the published poll is built from, which includes the sampling noise
// the game gives it); the count is resolve(). Error is on the margin, as FiveThirtyEight measures it. "passive" zeroes the Democratic nominee's cash, like a player who never raised money.
// Usage: node candidate-qa/poll-vs-result.cjs [root=desktop-preview] [n=600] [--old]   (--old removes the late-money term to show the baseline)
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",N=+process.argv[3]||600,old=process.argv.includes("--old");
const out={};
for(const arm of["funded","passive"]){const errs=[],flips=[];let dleft=0;
 for(let g0=0;g0<6;g0++){const g=runtime(root),run=s=>g(s);
  run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:"+(10+g0)+",nm:'A B',start:'office',age:42})");if(old)run("lateAds=()=>0");
  const per=Math.ceil(N/6/ 2);
  const rows=JSON.parse(run(`(()=>{const o=[];const ks=['seat','ss','gov','ush','uss'];for(let i=0;i<${per};i++){const k=ks[i%5],C=buildContest(k,2028,{npc:1});C.ph='prim';aiAct(C,.15);aiAct(C,.25);primStage(C);for(const c of[C.nom.D,C.nom.R])if(c)cs(C,c).deb=gs()*.5;aiAct(C,.3);
   ${arm=="passive"?"if(C.nom.D){cs(C,C.nom.D).cash=0}":""}
   const p=pollOf(C,{}),real=p.sh;blitz(C);const r=resolve(C);o.push([k,+real.toFixed(2),+r.sh.toFixed(2)])}return JSON.stringify(o)})()`));
  for(const [k,poll,res] of rows){errs.push([k,2*(res-poll)]);flips.push((poll>50)!==(res>50)&&Math.abs(poll-50)>2.45?1:0)}}
 const m=errs.map(e=>e[1]),mean=m.reduce((a,b)=>a+b,0)/m.length,mae=m.reduce((a,b)=>a+Math.abs(b),0)/m.length,sd=Math.sqrt(m.reduce((a,b)=>a+(b-mean)**2,0)/m.length);
 out[arm]={n:m.length,biasMarginPts:+mean.toFixed(2),maeMarginPts:+mae.toFixed(2),sdMarginPts:+sd.toFixed(2),flipsBeyondMoe:flips.reduce((a,b)=>a+b,0)}}
console.log(JSON.stringify({root,old,out}));
if(process.argv.includes("--check")){const assert=require("assert/strict");
 for(const arm of["funded","passive"]){const o=out[arm];assert.ok(o.n>=600,"at least 600 general elections per arm: "+o.n);
  assert.ok(Math.abs(o.biasMarginPts)<.6,arm+": the final poll leans "+o.biasMarginPts+" points on the margin");
  assert.ok(o.maeMarginPts>2.5&&o.maeMarginPts<6.5,arm+": mean absolute error on the margin "+o.maeMarginPts+" points is not in the range of real final polls (statewide about 5.4, FiveThirtyEight via PPP 2022)")}
 console.log("PASS poll error and bias")}
