"use strict";
// Draw the Elections page (every design) in every quarter of several campaigns, with no money and with plenty: no quarter may throw or print a broken value.
// Found in playthrough B: the advice threw whenever the ground game was under 20 in a primary, and the page failed.
const fs=require("fs"),path=require("path");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);const root=process.argv[2]||"desktop-preview";
const bad=new Set();let drawn=0,low=0,field=0,air=0;
for(const[k,st,pt,sd]of[["pres","OH","D",78],["pres","TX","R",81],["gov","OH","D",5],["ush","TX","R",43],["seat","MI","D",9]])for(const cash of[0,400]){const run=runtime(root);
 run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:'"+pt+"',sd:"+sd+",nm:'Gordon Hale',start:'office',age:52,se:'comp'});G.yrs=8;G.me.pet={ush:99999,gov:99999,uss:99999};G.cash=2000;"+(k==="pres"?"setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();":"")+(k==="seat"?"":"setRun('"+k+"');cdFile('"+k+"');"));
 for(let i=0;i<8;i++){run("G.cash="+cash);
  if(run("!!(G.camp&&!G.camp.dead&&inRace(G.camp))")){if(run("G.camp.ph==='prim'&&cs(G.camp,G.me).gnd<20"))low++;
   for(const gnd of[null,2,60]){if(gnd!=null)run("globalThis.GK=cs(G.camp,G.me).gnd;cs(G.camp,G.me).gnd="+gnd);
    for(const[nm,js]of[["Elections","vE()"],["race board","rkRoot(1)"],["standings sheet","rkRoot(2)"],["terrain desk","rkRoot(3)"],["brief","campaignBriefH(G.camp,G.camp.ph==='prim'?whyPrimary(G.camp,G.me.p):null)"]]){
     try{const h=run(js),t=h.replace(/<[^>]+>/g," ").replace(/\s+/g," ");drawn++;if(/\bNaN\b|undefined|\[object/.test(t))bad.add(k+" "+nm+" prints a broken value: "+t.match(/.{40}(NaN|undefined|\[object).{20}/)?.[0]);
      if(nm==="brief"){if(/paid organizers, \$/.test(t))field++;if(/record ads, \$/.test(t))air++;if(/Party standing[^.]*\. What helps/.test(t))bad.add("money is offered as the fix for party standing")}}
     catch(e){bad.add(k+" "+run("G.camp.ph")+" "+nm+": "+e.message)}}
    if(gnd!=null)run("cs(G.camp,G.me).gnd=GK")}}
  run("G.inbox=[];tick(1)")}}
if(!low)bad.add("no primary quarter with a low ground game was reached");if(!field||!air)bad.add("both kinds of advice must appear: organizers "+field+", ads "+air);
console.log(drawn+" pages drawn; "+low+" primary quarters with a ground game under 20; organizers advised "+field+", ads "+air);
if(bad.size){console.error("FAIL: "+[...bad].slice(0,8).join("; "));process.exit(1)}console.log("1 checks passed");
