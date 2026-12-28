"use strict";
// The gain printed on ad and organizer buttons is the player's own: the forecast equals what the purchase does to the player's share, whether a Democrat, a Republican or an independent.
// It was the Democratic share for everyone, so a Republican saw a helpful buy as a loss; and a presidential buy in one state was measured in the home state, where it does nothing.
const fs=require("fs"),path=require("path"),assert=require("assert/strict");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);const root=process.argv[2]||"desktop-preview";
let bad=0,n=0;const ok=(m,f)=>{n++;try{f();console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m+": "+String(e.message).split("\n")[0])}};
// The money leaving the account moves the model by a few millionths of a point, which the forecast leaves out.
const near=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-3,m+": forecast "+a+", real "+b);
// A general election the player is in, both parties nominated; ind puts the player (1) or another person (2) on the ballot as an independent.
const race=(pt,k,ind=0)=>{const run=runtime(root);run(`render=()=>{};startFresh();newGame({st:'GA',pt:'${pt}',sd:8,nm:'X',start:'office',age:45,se:'comp'});G.yrs=8;for(let i=0;i<4;i++){G.inbox=[];tick(1)}
 G.run='${k}';G.camp=null;campTick();if(!G.camp){G.camp=buildContest('${k}',2028)}const C=G.camp;C.ph='gen';for(const p of['D','R'])C.nom[p]=p===G.me.p&&${ind}!==1?G.me:C.hop[p].find(c=>c!==G.me)||mkExec('Senator',p,0);
 if(${ind})C.ind=${ind}===1?G.me:mkExec('Senator','D',0);for(const c of[C.nom.D,C.nom.R,C.ind,G.me])if(c)cs(C,c);G.cash=9e6;
 const own=st=>{const x=shareOf(C,{poll:1,...(st?{st,dl:G.S[st].lean}:{})});return C.ind?100*x.V[C.ind===G.me?'I':G.me.p]:G.me.p==='D'?x.sh:100-x.sh};
 const real=(f,st)=>{const a=own(st);f();return own(st)-a}`);return run};
for(const [pt,ind,who] of[["D",0,"Democrat"],["R",0,"Republican"],["D",1,"independent"],["D",2,"Democrat against an independent"],["R",2,"Republican against an independent"]]){
 ok(who+", governor: ads and organizers",()=>{const run=race(pt,"gov",ind);assert.match(run(`campaignAdButton(G.camp,'rec',1,mainOpp(G.camp))`),/· \+[0-9.]+ → \+[0-9.]+ points/);
  const a=run("adOutlook(G.camp,'rec',1).now");assert.ok(a>.05,"an ad helps: "+a);near(a,run("real(()=>adBuy('rec',1))"),"ad");
  const f=run("fieldOutlook(G.camp,1).now");assert.ok(f>.05,"organizers help: "+f);near(f,run("real(()=>fieldBuy(1))"),"organizers");
  near(run("adOutlook(G.camp,'att',1,undefined,mainOpp(G.camp)).now"),run("real(()=>adBuy('att',1))"),"contrast ad")});
 ok(who+", president: an ad in one battleground state",()=>{const run=race(pt,"pres",ind);const a=run("adOutlook(G.camp,'rec',1,'PA').now");assert.ok(a>.05,"an ad in Pennsylvania helps there: "+a);const f=run("adOutlook(G.camp,'rec',1,'PA').fin");assert.ok(f>0&&f<a*.8,"it fades by election day: "+f);near(a,run("real(()=>adBuy('rec',1,'PA'),'PA')"),"state ad")})}
console.log((n-bad)+"/"+n+" passed on "+root);process.exit(bad?1:0);
