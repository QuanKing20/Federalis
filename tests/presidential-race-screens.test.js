"use strict";
// Faults found by playing a presidential race by hand from filing to election night (2026-12-30).
const test=require("node:test"),assert=require("node:assert/strict"),{newGame}=require("./desktop-hourly-harness.js");
// A sitting governor files for president and, when asked, is carried to the general election.
const start=(sd,pt="D")=>{const g=newGame("PA",pt,sd);g.run(`(()=>{const me=G.me,ix=G.leg.findIndex(m=>m.P);retire(G.gov,"left");seatIn(G.leg,ix,{w:freshFor("SH",me.dl,me.p)},G.leg[ix],"SH");setExec("gov",me,"left");me.tm=1;G.off=1;me.nid=40;tick(1);G.inbox=[]})()`);return g};
const general=g=>g.run(`(()=>{setRun("pres");for(let i=0;i<8&&G.camp&&G.camp.ph==="prim"&&!G.camp.dead;i++){const s=cs(G.camp,G.me);s.end=3;s.nid=95;s.gnd=90;G.inbox=[];G.mm=[];tick(1)}return !!(G.camp&&!G.camp.dead&&G.camp.ph!=="prim"&&!G.camp.res)})()`);

test("one figure for how many voters nationwide know a governor, before and after filing",()=>{
 const g=start(5),a=JSON.parse(g.run(`JSON.stringify([pwNidFor("pres"),viab("pres").items.find(i=>i.t==="National name recognition").have])`));
 assert.equal(a[1],Math.round(a[0]));
 assert.match(g.run(`consequences("pres").join(" ")`),/of voters nationwide/);
 assert.doesNotMatch(g.run(`consequences("pres").join(" ")`),/statewide race/);
 const fore=/About (\d+)% know you nationally/.exec(g.run(`consequences("pres").join(" ")+(primFore("pres",2028)||{does:[]}).does.map(d=>d.t).join(" ")`));assert.ok(fore,"the forecast names the figure");assert.equal(+fore[1],Math.round(a[0]));
 g.run(`setRun("pres")`);assert.ok(Math.abs(g.run("cs(G.camp,G.me).nid")-a[0])<.5);
});
test("leaving a presidential race says nothing about signatures or fees; another office still does",()=>{
 const g=start(6);assert.doesNotMatch(g.run(`setAsideTxt("pres")`),/signature|fee|the President/);assert.match(g.run(`setAsideTxt("gov")`),/signatures and any filing fee/);
 g.run(`setRun("pres")`);assert.doesNotMatch(g.run(`CD.ask="none",cdStepH()`),/filing fee/);
});
test("a primary never says that supporters are voting for the party",()=>{
 const g=start(7);g.run(`setRun("pres");ST.elx=1;cs(G.camp,G.me).nid=20`);const h=g.run("rkHero()");assert.match(h,/20% nationwide/);assert.match(h,/primary voters rarely/);assert.doesNotMatch(h,/voting for your party/);
});
test("the general election shows both candidates and electoral votes that add to 538",()=>{
 let n=0;for(let sd=8;sd<20&&n<2;sd++){const g=start(sd);if(!general(g))continue;n++;
  const h=g.run("precinctMatch(rkData())"),opp=g.run(`G.camp.nom.R.nm`),v=[...h.matchAll(/<strong>(\d+)<\/strong><\/div><\/div>/g)].map(x=>+x[1]);
  assert.ok(h.includes(g.run(`esc(G.camp.nom.R.nm)`)),opp+" is named");assert.equal(v.length,2);assert.equal(v[0]+v[1],538);assert.match(h,/270 needed to win/);assert.doesNotMatch(h,/Winning threshold/);
  assert.equal(g.run("qrStand().lab"),"Projected electoral votes");assert.equal(g.run("qrStand().v"),v[0])}
 assert.equal(n,2);
});
test("the published poll of a presidential race is taken after the debate, like every other race",()=>{
 let n=0;for(let sd=1;sd<16&&n<4;sd++){const g=start(sd);if(!general(g))continue;
  const r=JSON.parse(g.run(`(()=>{for(let i=0;i<4&&G.camp&&!G.camp.res;i++){let last=null;const f=pwRecord;pwRecord=function(){const x=f();try{last=snapTerms(G.camp).t.Debate||0}catch(e){}return x};G.inbox=[];G.mm=[];tick(1);pwRecord=f;const now=G.camp&&!G.camp.res&&snapTerms(G.camp).t.Debate||0;if(now)return JSON.stringify([last,now])}return "null"})()`));
  if(!r)continue;n++;assert.ok(Math.abs(r[0]-r[1])<1e-9,`poll saw ${r[0]}, the race holds ${r[1]}`)}
 assert.ok(n>=3,"only "+n+" races had a debate");
});
test("bills on the desk are counted and named in the warning before time moves",()=>{
 const g=start(9);g.run(`(()=>{const b=JSON.parse(JSON.stringify(G.bills.find(x=>x.lvl!=="F")));b.id=999999;b.t="A Bridge Repair Act";b.st="exec";b.lvl="S";G.bills.push(b);G.inbox=[];const br=advBrief(1);ADV={sig:br.sig,k:1}})()`);
 const h=g.run("advBar()"),n=g.run("deskOpen().length");assert.ok(n>=1);assert.ok(h.includes(n===1?"One matter is":n+" matters are"),h);assert.match(h,/A Bridge Repair Act/);assert.doesNotMatch(h,/0 matters|<p>\.<\/p>/);
});
test("meeting voters goes where a visit moves the most votes",()=>{
 const g=start(10);g.run(`setRun("pres")`);const r=JSON.parse(g.run(`(()=>{const C=G.camp,s=cs(C,G.me);s.pr={u:.9,s:1,r:.95};const b=roadStop(C),v=k=>campaignOutlook(C,X=>{const c=cs(X,G.me);c.pr[k]=cl(c.pr[k]+.4,0,1)},null,quartersToElection(C)).fin;return JSON.stringify([b,{u:v("u"),s:v("s"),r:v("r")}])})()`));
 assert.ok(r[1][r[0]]>=Math.max(...Object.values(r[1]))-.0051,JSON.stringify(r));
});
test("a winner who already held the office is not called new",()=>{
 const g=start(11);g.run(`setRun("pres")`);const txt=w=>g.run(`(()=>{const C=G.camp;return consq(C,{winner:${w}})})()`);
 assert.match(txt("C.seat"),/stays in office/);assert.match(txt("C.hop.R.concat(C.hop.D).find(x=>x!==C.seat&&x!==G.me)"),/takes office in January/);assert.doesNotMatch(txt("C.seat"),/new face/);
});
test("the bottom bar never names another election while the player is running, or one the law bars",()=>{
 const g=start(12);assert.match(g.run("ownElecLab(calendar()[0])"),/^Q4 20/);// Pennsylvania's governor, first term, next general election is not their own
 g.run("G.me.tm=2");assert.equal(g.run("ownElecLab(calendar()[0])"),"");g.run(`G.me.tm=1;setRun("pres")`);assert.equal(g.run("ownElecLab(calendar()[0])"),"");
});
test("the quarter report keeps the race standing when it has not moved, and tells the campaign in the past tense",()=>{
 const g=start(13);assert.ok(general(g));
 const r=JSON.parse(g.run(`(()=>{const s0=qrSnap();G.camp.log.unshift({q:G.n.q,t:"you pitch local papers, radio and stations"},{q:G.n.q,t:"volunteers knock on doors for you"},{q:G.n.q,t:"Ann Example attacks you on low approval"});const r=qrBuild(s0,1,0,[],"");return JSON.stringify([r.rows.map(x=>x.lab),r.camp])})()`));
 assert.ok(r[0].includes("Projected electoral votes"),r[0].join());assert.match(r[1],/You pitched local/);assert.match(r[1],/Volunteers knocked on doors/);assert.match(r[1],/attacked you on low approval/);
});
test("a presidential poll asks as many people as the national polls of 2024 did (docs/research/presidential-poll-miss.md)",()=>{
 const g=start(14);g.run(`setRun("pres")`);const s=JSON.parse(g.run("JSON.stringify(pwSample())"));assert.equal(s.n,1300);assert.equal(s.moe,2.7);
 assert.equal(g.run(`pwSample({k:"gov"}).n`),800);
 const t=g.run(`pollMoved({k:"pres",pn:1300,myPoll:56.4,myShare:49.5,mv:[["Local factors",-2.1],["Local presence",-0.7]]})`);assert.match(t,/other 4\.1 points is chance in the poll itself, which asked 1,300 people/);
 assert.doesNotMatch(g.run(`pollMoved({k:"pres",pn:1300,myPoll:50.4,myShare:47.5,mv:[["Local factors",-2.1],["Local presence",-0.7]]})`),/chance/);
});
