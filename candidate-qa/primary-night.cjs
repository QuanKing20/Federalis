"use strict";
// Primary against a sitting member of the player's own party: leaders back the sitting member in view, a challenger is endorsed only by someone who owes them, the winner is told what the vote was
// against the standing, and the quarter report gives the campaign its own paragraph and standing row. Usage: node candidate-qa/primary-night.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const sts=["OH","GA","NC","MI","WI","AZ","PA","TX"];let g,run,J,found=0,logs=[],endorsedChallenger=[],nights=[];
const fixture=(sd,st,pt)=>{g=runtime(root);run=s=>g(s);J=s=>JSON.parse(run("JSON.stringify("+s+")"));
 run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:'"+pt+"',sd:"+sd+",nm:'Dana Whitfield',start:'office',age:43,se:'comp'})");
 run("G.yrs=2;G.n.q=1;G.me.pet={ush:99999};G.cash=2000;G.me.hi=0;setRun('ush')");
 return J("(G.camp&&G.camp.k==='ush'&&G.camp.ph==='prim'&&G.camp.seat&&G.camp.seat!==G.me&&G.camp.seat.p===G.me.p&&G.camp.hop[G.me.p].length>1)?1:0")===1};
let sample=null;
for(let sd=1;sd<=120&&found<24;sd++){const st=sts[sd%sts.length],pt=sd%2?"D":"R";if(!fixture(sd,st,pt))continue;found++;
 run("globalThis.CC=G.camp");
 for(let q=0;q<8;q++){if(run("CC.ph==='gen'||CC.dead?1:0")==1)break;run("G.cap=3;fundRaise();volunteerDrive();localPress()");
  if(!sample&&q>=1){run("globalThis.S0=qrSnap()");run("tick(1)");sample={qr:run("(()=>{const r=qrBuild(S0,1,0,[],'');return r?JSON.stringify({camp:r.camp,rows:r.rows.map(x=>x.lab)}):'null'})()")}}else run("tick(1)")}
 logs.push(...J("CC.log.map(x=>x.t)"));
 endorsedChallenger.push(...J("Object.keys(CC.en||{}).filter(id=>CC.en[id]===0).map(id=>who(+id).rel)"));
 nights.push(...J("(G.inbox||[]).filter(x=>/^primnight/.test(x.key||'')||/won the .* primary/.test(x.t||'')).map(x=>[x.t,x.body])"))}
ok("there were primaries against a sitting own-party member to look at",()=>assert.ok(found>=12,"found "+found));
ok("leaders back the sitting member in view",()=>assert.ok(logs.some(t=>/endorses .*, the sitting member/.test(t)),"no incumbent endorsement in "+logs.length+" log lines"));
ok("a challenger is endorsed only by someone who owes them (relationship 8 or more), and the log says so",()=>{
 let cold=null,warm=null;for(let sd=1;sd<=60&&!(cold&&warm);sd++){if(!fixture(sd,"OH","D"))continue;
  run("globalThis.CC=G.camp;CC.en={};CC.depth=1;const E=endorsers(CC);globalThis.EM=E.map(x=>x.m)");
  run("EM.forEach(m=>{m.mem=[];relOf(m)});CC.log=[];endMarket(CC)");cold=(cold===false?false:J("Object.keys(CC.en).filter(id=>CC.en[id]===0).length")===0);
  run("CC.en={};CC.log=[];EM.forEach(m=>{remember(m,'help',9,'test',0);relOf(m)});endMarket(CC)");
  const e=J("CC.log.map(x=>x.t)");warm=e.some(t=>/endorses you; they remember what you did for them/.test(t))||warm}
 assert.equal(cold,true,"a leader with no tie endorsed the challenger");assert.ok(warm,"no leader with a real tie ever endorsed the challenger")});
ok("the quarter report has a campaign paragraph and a standing row while the player is in a race",()=>{
 assert.ok(sample&&sample.qr!=="null","no report");const q=JSON.parse(sample.qr);assert.ok(q.camp&&q.camp.length>10,JSON.stringify(q));assert.ok(q.rows.includes("Primary standing")||q.rows.includes("Race standing"),JSON.stringify(q.rows))});
ok("forced win: the card names the standing, the vote and the endorsers",()=>{
 for(let sd=1;sd<=60;sd++){if(!fixture(sd,"OH","D"))continue;run("globalThis.CC=G.camp;const r=primShares(CC,CC.hop[G.me.p],G.me.p);CC.cs[G.me.id].nid=99;CC.cs[G.me.id].fav=60;CC.cs[G.me.id].gnd=100;CC.cs[G.me.id].ad=500");
  for(let q=0;q<8&&run("CC.ph==='prim'&&!CC.dead?1:0")==1;q++){run("G.cap=3");run("tick(1)")}
  if(J("CC.nom[G.me.p]===G.me")){const c=J("(G.inbox||[]).filter(x=>/primnight/.test(x.key||'')).map(x=>x.body)");assert.ok(c.length===1&&/The standing .* showed you at [\d.]+%; you won [\d.]+%/.test(c[0]),JSON.stringify(c));return}}
 assert.fail("no forced win found")});
ok("the opponent's reaction to a town hall is worded differently the second and third time",()=>{
 assert.ok(fixture(1,"OH","D")||fixture(2,"GA","R")||fixture(3,"OH","D"),"fixture");run("globalThis.CC=G.camp;CC.ph='gen';CC.nom={D:CC.hop.D&&CC.hop.D[0],R:CC.hop.R&&CC.hop.R[0]};CC.nom[G.me.p]=G.me;const o=G.me.p==='D'?'R':'D';if(!CC.nom[o])CC.nom[o]=CC.hop[o]&&CC.hop[o][0]");
 const m=[];for(let i=0;i<3;i++){run("G.cap=4;msg='';outreach()");m.push(run("msg"))}
 const tail=m.map(t=>(t.match(/(campaign noticed[^.]*\.|campaign is now using it[^.]*\.|brought it up again\.)/)||[""])[0]);
 assert.equal(new Set(tail).size,3,JSON.stringify(m))});
ok("a debate won without preparation does not claim preparation showed",()=>{
 const t=J("debateNote(1.2,G.me,G.me,true,true,'poverty and welfare',0).body");assert.ok(!/your preparation \(0 session/.test(t)&&/without a preparation session/.test(t),t);
 const u=J("debateNote(1.2,G.me,G.me,true,true,'poverty and welfare',2).body");assert.match(u,/your preparation \(2 sessions\)/)});
ok("the quarter report never says nothing needed you while decisions wait",()=>{
 const h=run("(()=>{const r=qrBuild(qrSnap(),1,7,[],'');QREP=r;ST.qr='full';return qrepH()})()");assert.ok(!/nothing needed you/.test(h)&&/7<\/b> decisions/.test(h),h.slice(0,300))});
ok("the report groups leaders backing the sitting member and still reports a lost primary",()=>{
 assert.ok(fixture(1,"OH","D")||fixture(2,"GA","R")||fixture(3,"OH","D"),"fixture");
 const t=run("(()=>{const C=G.camp,q=G.n.q;C.log.unshift({q,t:'Ann Roe (U.S. House Speaker) endorses Silas Sutter, the sitting member'},{q,t:'Bo Lee (Senior colleague) endorses Silas Sutter, the sitting member'},{q,t:'Cy Fox (Senior colleague) endorses Silas Sutter, the sitting member'},{q,t:'you lose the Democratic primary to Silas Sutter'});C.out='primary';return qrCamp({q:q-1})})()");
 assert.match(t,/3 party leaders back Silas Sutter, the sitting member: \w+ \w+ \([^)]+\) and \w+ \w+ \([^)]+\) and 1 more/);assert.match(t,/You lose the Democratic primary to Silas Sutter/);assert.equal((t.match(/Silas Sutter/g)||[]).length,2,t)});
ok("every ad tier shows what it would buy, including the ones the player cannot afford yet",()=>{
 assert.ok(fixture(1,"OH","D")||fixture(2,"GA","R")||fixture(3,"OH","D"),"fixture");run("G.cr=0.5");
 const labs=J("(()=>{const m=rkMoves(rkData()).find(x=>x.k==='rec');return m.tiers.map(t=>[t.lab,t.off])})()");
 assert.ok(labs.length>=2&&labs.some(l=>l[1]===true),"some tier should be unaffordable: "+JSON.stringify(labs));
 for(const [lab] of labs)assert.match(lab,/ · (\+[\d.]+ recognition|[+−-]?[\d.]+ → [+−-]?[\d.]+ points)/,lab)});
console.log(n+" checks passed");
