"use strict";
// Ads or organizers in a presidential primary: at the same price organizers win clearly when bought early and ads win clearly in the last quarter.
// Also the texts a played governor's run got wrong. Usage: node candidate-qa/primary-ads-or-organizers.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0,bad=0;const ok=(m,f)=>{try{f();n++;console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m,"|",e.message.split("\n")[0])}};
const start=(st,pt,sd)=>{const g=runtime(root);g(`render=()=>{};startFresh();newGame({st:'${st}',pt:'${pt}',sd:${sd},nm:'Marian Cole',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.prs.tm=2;campTick();cdAsk('pres');cdFile('pres');G.cash=60`);return g};
const J=(g,s)=>JSON.parse(g("JSON.stringify("+s+")")??"null");
const cases=[["OH","D",60],["TX","R",43],["NC","D",304]];
for(const [st,pt,sd] of cases){const g=start(st,pt,sd),at=l=>J(g,`[1,2].map(t=>[adOutlook(G.camp,'rec',t,'nat',null,${l}).fin,fieldOutlook(G.camp,t,${l}).fin])`);
 // The floor was half a point when three people ran. Five run now, so every share, and every gain, is spread thinner; the measured gains are .29 to .45.
 ok(st+": four and five quarters out, organizers are worth at least half as much again as ads",()=>{for(const l of[4,5])for(const [a,f] of at(l))assert.ok(f>=1.5*a&&f>=.25,`${l} quarters: ads ${a}, organizers ${f}`)});
 ok(st+": in the last quarter ads are worth at least half as much again as organizers",()=>{for(const [a,f] of at(1))assert.ok(a>=1.5*f,`ads ${a}, organizers ${f}`)});
 ok(st+": the forecast fades organizers as the real quarter does",()=>{const r=J(g,"(()=>{const C=G.camp,s=cs(C,G.me);s.gnd=40;const w=fieldOutlook(C,1,1),k=gndKeep(C);return [k,!!w]})()");assert.ok(r[0]>=.9&&r[1]);
  const real=J(g,"(()=>{const C=G.camp,o=C.hop[G.me.p].map(c=>c.id);globalThis.aiAct=()=>{};aiAct=()=>{};campEvents=()=>{};const a=cs(C,G.me);a.gnd=40;G.n.q++;campTick();G.n.q--;return a.gnd})()");assert.ok(Math.abs(real-38)<1.5,"40 became "+real)})}
{const g=start("NC","D",304);
 ok("the calendar shows the primary before the general election",()=>assert.match(J(g,"calendar()[0].t"),/presidential primaries/));
 ok("the first panel on the Elections page is the primary, not the November what-if",()=>assert.match(J(g,"elVersusH(G.camp,elPollData(G.camp))"),/Primary standing: Democratic nomination/));
 ok("a governor running for President is not told another term is at stake",()=>{g("G.n.q=4;seasonTick()");const b=J(g,"G.inbox.find(i=>i.sub=='season').body");assert.doesNotMatch(b,/another term|your seat is on the ballot/);assert.match(b,/you are running for President/)});
 ok("a falling primary share is never explained by gains alone",()=>{const r=J(g,"(()=>{const C=G.camp;C.psnap=primSnap(C);const rv=C.hop.D.find(x=>x!==G.me);cs(C,rv).end+=2;cs(C,rv).gnd+=40;cs(C,G.me).fav+=8;const n=primSnap(C);return{d:n.sh-C.psnap.sh,mv:primMoved(C)}})()");assert.ok(r.d<0,"share rose");assert.ok(r.mv.some(x=>x[1]<0),JSON.stringify(r.mv))});
 ok("a campaign line is told in one quarter report only",()=>{const r=J(g,"(()=>{const C=G.camp;G.n.q=4;C.log.unshift({q:4,t:'a line logged as the quarter turned'});const a=qrCamp({q:3});const b=qrCamp({q:4});C.log.unshift({q:4,t:'a new line'});const c=qrCamp({q:4});return[a,b,c]})()");assert.match(r[0],/as the quarter turned/);assert.doesNotMatch(r[1]+r[2],/as the quarter turned/);assert.match(r[2],/A new line/)});
 ok("winning the nomination gets its own card with every round",()=>{let r=null;for(let i=0;i<30&&!r;i++){const h=start("NC","D",304+i);h("const C0=G.camp;Object.assign(cs(C0,G.me),{end:3,gnd:100,ad:30,fav:60,nid:97});C0.hop.D.forEach(c=>{if(c!==G.me)Object.assign(cs(C0,c),{end:0,gnd:0,ad:0,fav:-40,nid:10})});G.n.q=5;primResolve(C0)");if(J(h,"C0.nom.D===G.me"))r=J(h,"G.mm.find(m=>/^nompres/.test(m.k))||null")}
  assert.ok(r,"no card");assert.match(JSON.stringify(r.lines),/Early states: you/)});
}
console.log(n+" passed, "+bad+" failed");process.exit(bad?1:0);
