"use strict";
// Published polls against results. Passive Democratic state representatives in a competitive Ohio seat, one career per seed, up to the first general election: the last published poll of the general
// phase (the number on the desk and in headquarters), converted to the two-party share, against the count. Wins and losses together.
// Usage: node candidate-qa/published-poll-error.cjs [root=desktop-preview] [from=1] [to=120] [--check]
const fs=require("fs"),path=require("path");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview",from=+process.argv[3]||1,to=+process.argv[4]||120,rows=[];
for(let sd=from;sd<=to;sd++){const g=runtime(root),run=s=>g(s);
 run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:"+sd+",nm:'Test Person',age:40,bg:'teacher',start:'office',se:'comp'})");
 run("globalThis.LC=null;globalThis.LP=null");
 for(let q=0;q<8;q++){run("(()=>{const C=G.camp;if(C&&C.ph==='gen'&&!C.res&&C.k==='seat'){LC=C;const R=pwRace(),r=pwHere(R),p=r[r.length-1];if(p&&p.opp>0)LP={you:p.you,opp:p.opp,und:p.und,moe:p.moe,q:p.q}}})()");run("tick(1)");if(run("LC&&LC.res?1:0")==1)break}
 const r=JSON.parse(run("JSON.stringify(LC&&LC.res&&LP?{sh:LC.res.sh,p:LP}:null)")||"null");if(r)rows.push({sd,pub:100*r.p.you/(r.p.you+r.p.opp),moe:r.p.moe,res:r.sh,und:r.p.und})}
const m=rows.map(r=>2*(r.res-r.pub)),mean=m.reduce((a,b)=>a+b,0)/m.length,mae=m.reduce((a,b)=>a+Math.abs(b),0)/m.length,sd=Math.sqrt(m.reduce((a,b)=>a+(b-mean)**2,0)/m.length);
const lead=rows.filter(r=>Math.abs(r.pub-50)*2>r.moe),flip=lead.filter(r=>(r.pub>50)!==(r.res>50));
const out={root,n:rows.length,biasMarginPts:+mean.toFixed(2),maeMarginPts:+mae.toFixed(2),sdMarginPts:+sd.toFixed(2),leadersOutsideMoe:lead.length,leadersWhoLost:flip.length,wins:rows.filter(r=>r.res>50).length};
console.log(JSON.stringify(out));
if(process.argv.includes("--check")){const assert=require("assert/strict");assert.ok(out.n>=100,"careers: "+out.n);assert.ok(Math.abs(out.biasMarginPts)<2,"published poll bias on the margin "+out.biasMarginPts+" (the baseline before the per-career noise fix was -9.4 over 500 careers)");assert.ok(out.maeMarginPts>3&&out.maeMarginPts<7,"published mean absolute error on the margin "+out.maeMarginPts+" (real statewide polls about 5.4)");console.log("PASS published poll error")}
