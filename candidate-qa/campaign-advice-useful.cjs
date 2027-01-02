"use strict";
// The campaign brief names a buy only if the account can pay for it and it still counts on the day of the vote; its numbers are the ones the purchase has. In a presidential primary organizers win early and ads win late.
const fs=require("fs"),path=require("path"),assert=require("assert/strict");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);const root=process.argv[2]||"desktop-preview";
let bad=0,n=0;const ok=(m,f)=>{n++;try{f();console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m+": "+String(e.message).split("\n")[0])}};
const M=s=>{const m=/\$([\d.,]+)\s*(k|million|billion)?/.exec(s);return parseFloat(m[1].replace(/,/g,""))*({k:1e3,million:1e6,billion:1e9}[m[2]]||1)};
const brief="(()=>{const h=campaignBriefH(G.camp,G.camp.ph==='prim'?whyPrimary(G.camp,G.me.p):null);return JSON.stringify({h,t:h.replace(/<[^>]+>/g,' ').replace(/&#39;/g,\"'\").replace(/\\s+/g,' '),cash:mny(G.cash)})})()";
const pres=(st,pt,sd,win)=>{const run=runtime(root);run(`render=()=>{};startFresh();newGame({st:'${st}',pt:'${pt}',sd:${sd},nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();cdAsk('pres');cdFile('pres');cs(G.camp,G.me)`);
 if(win)run("Object.assign(cs(G.camp,G.me),{end:3,gnd:95,nid:95,fav:50});G.camp.hop[G.me.p].filter(c=>c!==G.me).forEach(c=>{c.ideo=.9})");return run};
const local=(st,pt,k)=>{const run=runtime(root);run(`render=()=>{};startFresh();newGame({st:'${st}',pt:'${pt}',sd:8,nm:'X',start:'office',age:45,se:'comp'})`);return run};
const kinds={buy:0,hold:0,cannot:0,early:0,none:0,general:0};
const walk=(name,run,quarters,cashes)=>ok(name,()=>{for(let i=0;i<quarters;i++){if(!run("!!(G.camp&&!G.camp.dead&&inRace(G.camp))")){run("G.inbox=[];tick(1)");continue}
 for(const c of cashes){run("var keep=G.cash;G.cash="+c);const b=JSON.parse(run(brief)),q=run("qlab(G.n.q)")+" with "+b.cash;
  const m=/What helps for the money you have: (.*?), (\$[\d.]+(?: million| billion|k)?), about ([+−][\d.]+).*? now and ([+−][\d.]+) by/.exec(b.t);
  if(m){kinds.buy++;if(run("G.camp.k==='pres'&&G.camp.ph==='gen'"))kinds.general++;assert.ok(M(m[2])<=M(b.cash)*1.01,q+": unaffordable "+m[0]);assert.ok(parseFloat(m[4])>=.2&&m[4][0]==="+",q+": worth next to nothing "+m[0]);
   const act=/onclick="((?:adBuy|fieldBuy)\([^"]*\))"/.exec(b.h.replace(/&#39;/g,"'"));assert.ok(act,q+": no button for the buy");const spent=run(`(()=>{const S=JSON.stringify([G.camp.cs,G.camp.sa]),c=G.cash,ms=msg;${act[1]};const d=mny(c-G.cash);const o=JSON.parse(S);for(const k in o[0])Object.assign(G.camp.cs[k],o[0][k]);G.camp.sa=o[1];G.cash=c;msg=ms;return d})()`);assert.equal(spent,m[2],q+": the button buys something else")}
  else{assert.doesNotMatch(b.h,/onclick="(adBuy|fieldBuy)/,q+": a buy is offered but not explained");const k=/You cannot pay for a useful buy yet/.test(b.t)?"cannot":/It is too early to spend/.test(b.t)?"early":/No buy within your reach/.test(b.t)?"none":/Hold your money for now/.test(b.t)?"hold":null;if(k==="hold"){const h=/would add about ([+−][\d.]+) .*? by .*? last quarter, about ([+−][\d.]+)/.exec(b.t);assert.ok(h&&parseFloat(h[2])>parseFloat(h[1]),q+": told to hold money that is worth more now "+b.t.slice(0,300))}assert.ok(k,q+": no advice about money: "+b.t.slice(0,200));kinds[k]++}
  run("G.cash=keep")}
 run("G.inbox=[];tick(1)")}});
walk("a presidential run, nomination and general election (Ohio D)",pres("OH","D",78,1),7,[0,3,20,150,900]);
walk("a presidential run (Georgia R)",pres("GA","R",80),5,[0,3,20,150]);
walk("a state legislative race (Georgia R)",local("GA","R"),7,[0,5,40,900]);
walk("a state legislative race (Ohio D)",local("OH","D"),7,[0,5,40,900]);
ok("every kind of advice was seen",()=>{for(const k of["buy","cannot","general"])assert.ok(kinds[k]>0,k+" never seen "+JSON.stringify(kinds))});
ok("presidential primary: organizers are the better buy early, ads in the last quarter",()=>{const run=pres("OH","D",78);const at=()=>JSON.parse(run("JSON.stringify([0,1,2].map(t=>[adOutlook(G.camp,'rec',t,'nat').fin,fieldOutlook(G.camp,t).fin]))"));
 run("G.inbox=[];tick(1);G.inbox=[];tick(1)");for(const[a,f]of at())assert.ok(f>a,"two quarters in, organizers "+f+" ads "+a);run("G.inbox=[];tick(1);G.inbox=[];tick(1)");assert.equal(run("quartersToElection(G.camp)"),1);for(const[a,f]of at().slice(0,2))assert.ok(a>f,"last quarter, ads "+a+" organizers "+f)});
console.log(JSON.stringify(kinds),(n-bad)+"/"+n+" passed on "+root);process.exit(bad?1:0);
