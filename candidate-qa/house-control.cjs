"use strict";
// Who holds the U.S. House after each of ten elections, in careers nobody plays: [Democratic seats, seats that changed party, the President's party]. Figures: docs/research/house-districts.md.
// Usage: node candidate-qa/house-control.cjs desktop-preview 0 4   (careers 0 to 3; about a minute each)
const [,,root="desktop-preview",a=0,b=4]=process.argv;const fs=require("fs"),path=require("path");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process);
const ST=['OH','NC','TX','CA','PA','NY','FL','GA'];
for(let sd=+a;sd<+b;sd++){const g=runtime(root);g(`render=()=>{};startFresh();newGame({st:'${ST[sd%8]}',pt:'${sd%2?"R":"D"}',sd:${sd+900},nm:'A B',age:42,start:'office',se:'safe'})`);
const o=JSON.parse(g(`(()=>{const o=[];let pr=null;const inc=()=>Object.fromEntries(G.USH.map(m=>[m.st+m.dist,m.p]));pr=inc();for(let y=0;y<10;y++){for(let q=0;q<8;q++){G.inbox=[];G.en=null;tick(1)}const c=inc();let f=0;for(const k in c)if(pr[k]&&pr[k]!==c[k])f++;pr=c;o.push([members('USH').filter(m=>m.p=='D').length,f,G.n.pp])}return JSON.stringify(o)})()`));console.log(JSON.stringify(o))}
