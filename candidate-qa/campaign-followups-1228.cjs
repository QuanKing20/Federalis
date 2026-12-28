"use strict";
// Follow-ups from the 1050 review (one poll on the Elections page, a debate warning) and from the comparison with main (primary preparation, contrast-ad research, presidential ad targets).
// Usage: node candidate-qa/campaign-followups-1228.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0,bad=0;const ok=(m,f)=>{n++;try{f();console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m+": "+String(e.message).split("\n")[0].slice(0,220))}};
const mk=()=>{const g=runtime(root),J=s=>{const v=g("JSON.stringify("+s+")");return v===undefined?undefined:JSON.parse(v)};return[g,J]};
const pres=(run,sd=77)=>run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:"+sd+",nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();cdAsk('pres');cdFile('pres')");
const strip=h=>h.replace(/<style[\s\S]*?<\/style>/g,"").replace(/<[^>]+>/g," ").replace(/\s+/g," ");
{const[run,J]=mk();run("render=()=>{};startFresh();newGame({st:'TX',pt:'R',sd:8,nm:'Test Person',age:40,start:'office',se:'comp'})");
 let seen=0,rowAt=[],full=0;const probs=[];
 for(let i=0;i<8;i++){run("tick(1)");if(!J("!!(G.camp&&!G.camp.dead&&inRace(G.camp))"))continue;
  const p=J("G.camp.ph==='gen'?pwPub(G.camp):null");
  if(p){seen++;const card=strip(run("precinctMatch(rkData(G.camp))")),lead=Math.abs(p.you-p.opp).toFixed(1),model=run("f1(rkData(G.camp).sh)");
   if(!card.includes("Last published poll")||!card.includes(lead+" points")||!card.includes(p.you.toFixed(1)+"%")||!card.includes(p.opp.toFixed(1)+"%"))probs.push("poll "+p.you+"-"+p.opp+" (model "+model+") but the card says: "+card)}
  const t=J("(dangerWatch(G.camp)||{rows:[]}).rows.map(r=>r.t+' '+r.a)"),toDeb=J("(G.camp.yr-2027)*4+2-G.n.q"),row=t.find(x=>/debate is/i.test(x));
  if(row)rowAt.push(toDeb);if(toDeb>=1&&toDeb<=2){full++;}}
 ok("the race card shows the published poll, the same figures as the rest of the page",()=>{assert.ok(seen>0,"no published poll seen");assert.deepEqual(probs,[])});
 ok("the Watch warns in both quarters before the debate when nothing is prepared, and at no other time",()=>{assert.equal(full,2,"quarters in reach "+full);assert.deepEqual(rowAt,[2,1])});}
{const[run,J]=mk();run("render=()=>{};startFresh();newGame({st:'TX',pt:'R',sd:8,nm:'Test Person',age:40,start:'office',se:'comp'})");
 for(let i=0;i<8&&!J("!!(G.camp&&(G.camp.yr-2027)*4+2-G.n.q===1)");i++)run("tick(1)");
 const W="dangerWatch(G.camp).rows";
 ok("the debate row says what to do and by when, survives five competing rows with the poll, and goes when prepared",()=>{
  assert.match(J(W+".map(r=>r.t+' '+r.a)").join("|"),/debate is next quarter and you have held no preparation sessions.*last quarter to prepare.*Hold up to two sessions/);
  run("(()=>{const C=G.camp;if(!C.nom.D&&C.hop.D[0])C.nom.D=C.hop.D[0];C.nom.R=G.me;C.ph='gen';G.n.mood=-9;G.me.fav=-40;const o=cs(C,mainOpp(C));o.nid=80;G.dl=(G.dl||[]).concat([1,2,3].map(i=>({by:'me',st:'broken',q:G.n.q,end:G.n.q,t:'promise '+i})));G.pw=G.pw.filter(x=>x.q!==G.n.q);pwRecord()})()");
  const r=J(W);assert.ok(r.length>=4,"rows "+r.length);assert.ok(r.some(x=>/Last poll/.test(x.t)),"poll row lost");assert.ok(r.some(x=>/debate is next/.test(x.t)),"debate row lost");
  run("cs(G.camp,G.me).prep=1");assert.ok(J(W).some(x=>/held one of two/.test(x.t)));
  run("cs(G.camp,G.me).prep=2");assert.ok(!J(W).some(x=>/debate is/.test(x.t)),"still warns when ready")});}
{const[run,J]=mk();pres(run);
 ok("preparation counts in a contested primary, modestly, and is named as a mover",()=>{
  const d=J("(()=>{const C=G.camp,L=C.hop.D,s=cs(C,G.me),a=primShares(C,L,'D')[G.me.id];s.prep=1;const b=primShares(C,L,'D')[G.me.id];s.prep=2;const c=primShares(C,L,'D')[G.me.id];const t=pTerms(C,G.me,'D');s.prep=0;return[b-a,c-a,t.prep]})()");
  assert.ok(d[0]>.3&&d[1]>d[0],"gain "+d);assert.ok(d[1]<4,"two sessions must not decide a primary: "+d[1]);assert.ok(d[2]>0);assert.equal(run("PTERM.prep[0]"),"Debate preparation")});
 ok("answering an attack costs the same as the ad buttons, in the primary and in November",()=>{
  for(const ph of["prim","gen"]){run("G.camp.ph='"+ph+"'");assert.equal(J("campaignAdCost({sub:'atk'},G.camp)"),J("adAmt(G.camp,1,'nat')"));assert.equal(J("campaignAdCost({sub:'gaf'},G.camp)"),J("adAmt(G.camp,0,'nat')"))}run("G.camp.ph='prim'")});
 ok("a primary opponent is judged by the party's voters, not by the whole electorate",()=>{
  run("globalThis.OP=G.camp.hop.D.find(c=>c!==G.me);Object.assign(OP,{sc:0,yrs:5,int:.9,cash:90});G.camp.dl=0");
  run("OP.ideo=-.9");assert.notEqual(J("weak(G.camp,OP)[0]"),.6,"a committed Democrat is not out of step with Democratic voters");
  run("OP.ideo=.9");assert.match(J("weak(G.camp,OP)[1]"),/primary voters/);
  run("G.camp.ph='gen';OP.ideo=-.9");assert.match(J("weak(G.camp,OP)[1]"),/district/);run("G.camp.ph='prim'")});
 ok("the stumble card warns of a backlash only on research the campaign has",()=>{
  run("OP.ideo=-.9;G.camp.rev=0");const a=J("gafAdvice(G.camp,OP)");assert.equal(a.opts[0].id,"ad");assert.doesNotMatch(a.why,/research/i);
  run("G.camp.rev=1");const b=J("gafAdvice(G.camp,OP)");assert.deepEqual(b.opts.map(o=>o.id),["high","ad"]);assert.match(b.why,/no strong line of attack/);
  run("OP.ideo=.9");assert.equal(J("gafAdvice(G.camp,OP)").opts[0].id,"ad","a real weakness needs no warning")});}
{const[run,J]=mk();pres(run);run("G.cash=0");for(let i=0;i<8&&!J("G.camp&&G.camp.ph==='gen'");i++)run("tick(1)");
 ok("presidential campaigns plan a round from one public poll, before anyone buys",()=>{
  assert.equal(J("G.camp.k+G.camp.ph"),"presgen");
  const r=J("(()=>{const C=G.camp,f=adTargets(C),c=C.nom.D,a=f(c).slice(0,6);for(const id of a)buyAds(C,C.nom.R,5000,id);const same=f(c).slice(0,6),now=adTargets(C)(c).slice(0,6);return{a,same,now}})()");
  assert.deepEqual(r.same,r.a);assert.notDeepEqual(r.now,r.a,"heavy buys must change the next round's plan")});
 ok("the plan measures the gap to the strongest rival when an independent is strong",()=>{
  const r=J("(()=>{const C=G.camp;C.ind=C.ind||regCand(C,Object.assign(freshFor('USS',0,'D'),{p:'I',ideo:0,nm:'Indie Walker'}));Object.assign(cs(C,C.ind),{nid:100,gnd:100,ad:20});cs(C,C.nom.D).fav=cs(C,C.nom.R).fav=-60;const id=adTargets(C)(C.ind)[0],k=Object.keys(G.S).map(st=>{const x=pollOf(C,{st,dl:G.S[st].lean,pub:1}),I=x.V.I,D=x.sh/100*(1-I);return[st,Math.abs(I-Math.max(D,1-I-D))]}).sort((a,b)=>a[1]-b[1]);return[id,k[0][0]]})()");
  assert.equal(r[0],r[1])});}
console.log((n-bad)+"/"+n+" passed on "+root);process.exit(bad?1:0);
