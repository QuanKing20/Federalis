"use strict";
// With an independent in the race every screen still prints the published poll, names the independent's figure, and election night compares like with like.
// Usage: node candidate-qa/three-way-published-poll.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
for(const pt of["D","R"]){
 const g=runtime(root),run=s=>g(s),J=s=>JSON.parse(run("JSON.stringify("+s+")??'null'"));
 run("render=()=>{};startFresh();newGame({st:'OH',pt:'"+pt+"',sd:2,nm:'Test Person',age:40,bg:'teacher',start:'office',se:'comp'})");
 for(let i=0;i<8&&!J("!!(G.camp&&G.camp.ph==='gen')");i++)run("tick(1)");
 assert.ok(J("!!(G.camp&&G.camp.ph==='gen')"),"no general election reached");
 // a well-known independent joins, and the quarter's poll is taken again with that field
 run("(()=>{const C=G.camp,o=Object.assign(freshFor(C.ch,0,'D'),{p:'I',ideo:0,nm:'Indie Walker'});C.ind=regCand(C,o);C.indN='Independent';Object.assign(cs(C,C.ind),{nid:80,gnd:60});G.pw=G.pw.filter(x=>x.q!==G.n.q);pwRecord()})()");
 const row=J("G.pw[G.pw.length-1]"),i=row.f.find(c=>c[1]==="I"&&!c[3]);assert.ok(i&&i[2]>=5,"the sample must carry the independent: "+JSON.stringify(row.f));
 const p=J("pwPub(G.camp)");
 ok(pt+": the published poll is available with an independent in the race, three-way",()=>{assert.ok(p,"pwPub is null");assert.equal(p.you,row.you);assert.equal(p.ind,i[2]);assert.ok(Math.abs(p.two-100*p.you/(p.you+p.opp+p.ind))<1e-9)});
 ok(pt+": Elections and the race view print the poll and the independent's figure",()=>{const h=run("elPollH('c',G.camp)"),r=run("rkStandH(rkData(G.camp),1)");
  for(const [nm,x] of[["Elections",h],["race view",r]]){assert.ok(x.includes(p.you+"–"+p.opp),nm+" lacks "+p.you+"–"+p.opp);assert.ok(x.includes("Indie Walker "+p.ind+"%"),nm+" lacks the independent");assert.match(x,/last published poll/i);assert.doesNotMatch(x,/not a published poll/)}});
 ok(pt+": ahead means ahead of every rival, the independent included",()=>{run("(()=>{const x=G.pw[G.pw.length-1];globalThis.SAVE=JSON.stringify(x);x.you=34;x.opp=26;x.f=x.f.map(c=>c[3]?[c[0],c[1],34,1]:c[1]==='I'?[c[0],c[1],36]:[c[0],c[1],26])})()");
  assert.equal(J("pwPub(G.camp).lead"),false);assert.equal(J("rkData(G.camp).lead"),false);const w=J("dangerWatch(G.camp)");const t=JSON.stringify(w);assert.match(t,/behind by 2\.0/);assert.match(t,/Indie Walker 36%/);run("G.pw[G.pw.length-1]=JSON.parse(SAVE)")});
 ok(pt+": election night compares the three-way poll with the three-way share",()=>{run("globalThis.LC=G.camp");let t=0;while(!J("!!LC.res")&&t++<6)run("tick(1)");const en=J("G.en"),lp=J("pwPub(LC)");assert.ok(en&&Number.isFinite(en.myPoll),"no poll on election night: "+(en&&en.myPoll));assert.ok(Math.abs(en.myPoll-lp.two)<1e-9);assert.ok(en.shares.I>0)});
}
console.log(n+"/8 passed on "+root);
