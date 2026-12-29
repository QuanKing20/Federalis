"use strict";
// Do leaders and committee chairs always have a painting over 24 years?  node tools/casting/leaders.js FL,R,10,cong OH,D,1,cong  (state, party, seed, cong or free)
const { runtime, ROOT } = require("../../tests/lib/desktop-runtime.js"), FLAGS = require("./flags.js");
for(const [st,pt,seed,mode] of process.argv.slice(2).map(x=>x.split(','))){const run=runtime(ROOT,FLAGS);if(process.env.CAST)run(process.env.CAST);
run(`render=()=>{};startFresh();newGame(${JSON.stringify({st,pt,sd:+seed,nm:"Dana Whitfield",start:"office",age:40,se:"comp"})});G.intro=0;MN.on=0;G.inbox=[];globalThis.__me=G.leg.find(m=>m.P)||G.me`);
if(mode=="cong")run(`G.USH[0]=__me;G.off=4;pid75Sync("scan")`);
let act=0,actN=0,tot=0,no=0,first=null,who={},early=0;const last={};
for(let i=1;i<=96;i++){if(mode=="cong")run(`if(!G.USH.includes(__me)){retire(G.USH[0],"left");G.USH[0]=__me}G.off=4`);
run("try{G.mm=[];if(G.en)enClose();G.inbox=G.inbox.filter(i=>i.q>=G.n.q);tick(1)}catch(e){}");
const r=JSON.parse(run(`JSON.stringify((()=>{const T=new Map();for(const id of castFront())T.set(id,"front");for(const ch of CHALL){const L=G.ld[ch];if(L)[L.lead,L.min].forEach(x=>x&&T.set(x,"lead"));for(const c of G.cm[ch]||[])if(c.chair)T.set(c.chair,"chair-"+ch)}T.delete(0);return [...T].filter(([id])=>who(id)&&!who(id).P).map(([id,t])=>[id,t,!!G.cast.f[id],who(id).g||who(id).sx||''])})())`));
tot+=r.length;{const a=JSON.parse(run(`JSON.stringify([...castKnown()].filter(([id,t])=>t!="fill"&&who(id)&&!castFront().has(id)).map(([id])=>!!G.cast.f[id]))`));actN+=a.length;act+=a.filter(x=>!x).length}for(const x of r)if(!x[2]){no++;first??=i;who[x[1]]=(who[x[1]]||0)+1}}
console.log(st,pt,seed,mode,"checks",tot,"without",no,"others without",act,"of",actN,"first quarter",first,JSON.stringify(who))}
