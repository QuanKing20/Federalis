"use strict";
// A player who presses only the buttons the campaign strategy panel offers, in the order it lists them, runs a sound presidential primary: better than the old advice (about 1 nomination in 7), and never a sure thing.
// The panel lists schedule moves by what they add on the day of the vote, and each stated figure is the one the move has.
// Usage: node candidate-qa/advice-worth-following.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);const root=process.argv[2]||"desktop-preview";
let bad=0,n=0;const ok=(m,f)=>{n++;try{f();console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m+": "+String(e.message).split("\n")[0])}};
const ST=["OH","PA","GA","MI","NC","CO","TX","CA","MN","WI","NY","FL"];
const start=sd=>{const g=runtime(root);g(`render=()=>{};startFresh();newGame({st:'${ST[sd%12]}',pt:'${sd%2?"R":"D"}',sd:${sd},nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.prs.tm=2;campTick();cdAsk('pres');cdFile('pres');
function advButtons(){const C=G.camp,h=campaignBriefH(C,C.ph==='prim'?whyPrimary(C,G.me.p):null,presPoll(C));return [...h.matchAll(/data-action-kind="commit" onclick="([^"]*)" (disabled)?>/g)].filter(m=>!m[2]).map(m=>m[1].replace(/&#39;/g,"'"))}
function advFollow(){for(let i=0;i<16;i++){let did=0;for(const b of advButtons()){const z=G.cap+'|'+G.cash;(0,eval)(b);if(G.cap+'|'+G.cash!==z){did=1;break}}if(!did)return}}`);return g};
let runs=0,won=0;for(let sd=0;sd<36;sd++){const g=start(sd);if(!g("!!G.camp&&G.camp.k==='pres'"))continue;runs++;for(let q=0;q<5&&g("!!G.camp&&G.camp.ph==='prim'&&inRace(G.camp)");q++)g("advFollow();G.inbox=[];tick(1)");if(g("!!G.camp&&G.camp.nom[G.me.p]===G.me"))won++}
console.log("nominated "+won+" of "+runs+" by following the panel");
ok("following the panel wins the nomination in at least 3 of 10 runs, and in no more than 7 of 10",()=>{assert.ok(runs>=30);assert.ok(won/runs>=.3&&won/runs<=.7,won+" of "+runs)});
ok("schedule moves are listed best first, with the figures they really have",()=>{const g=start(8);let seen=0;for(let q=0;q<4;q++){
 const L=JSON.parse(g("JSON.stringify(slotMoves(G.camp).map(m=>[m.k,m.fin,m.now,m.action]))"));assert.ok(L.length>=3);for(let i=1;i<L.length;i++)assert.ok(L[i-1][1]>=L[i][1]);
 for(const [k,,now,act] of L.filter(m=>["drive","press","prep"].includes(m[0]))){const d=g(`(()=>{const C=G.camp,s=JSON.stringify(cs(C,G.me)),cap=G.cap,ab=C.abs,lg=C.log.slice(),sh=()=>primShares(C,C.hop[G.me.p],G.me.p)[G.me.id],a=sh();${act};const b=sh(),me=cs(C,G.me);for(const x in me)delete me[x];Object.assign(me,JSON.parse(s));G.cap=cap;C.abs=ab;C.log=lg;return b-a})()`);seen++;assert.ok(d>0,k+" does nothing");assert.ok(Math.abs(d-now)<.05,k+" gives "+d+", the panel says "+now)}
 g("G.inbox=[];tick(1)")}assert.ok(seen>=8)});
ok("reading the panel changes nothing",()=>{const g=start(3);assert.equal(g("(()=>{const a=saveText();advButtons();advButtons();return a===saveText()})()"),true)});
console.log(n-bad+"/"+n+" passed on "+root);process.exit(bad?1:0);
