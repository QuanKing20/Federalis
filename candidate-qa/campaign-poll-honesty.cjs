"use strict";
// Primary polls must describe the primary. Fixture: a low-recognition legislator files for governor against the sitting governor of their own party.
// Checks the head-to-head, the November what-if, the trend history and that drawing changes nothing.
// Usage: node candidate-qa/campaign-poll-honesty.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
function find(){for(const st of["OH","TX","GA","PA","MI","NC","WA","NY","CA","VT","FL","IL"])for(const pt of["D","R"])for(const sd of[3,7,11,19]){
 const g=runtime(root),run=s=>g(s);
 run("render=()=>{};startFresh();newGame("+JSON.stringify({st,pt,sd,nm:"Avery Reed",start:"office",age:42})+")");
 const has=run(`(()=>{G.me.acc=[1,2].map(i=>({q:0,t:"Law "+i,iss:["edu"],ch:"SH"}));G.yrs=4;G.me.hi=1;G.me.nid=22;G.run="gov";G.camp=null;const b=balOf(G.home,"gov");G.me.pet=G.me.pet||{};G.me.pet.gov=b.sig||0;G.cash=Math.max(G.cash,b.fee||0);ensureCamp(1);const C=G.camp;return !!(C&&C.ph==="prim"&&G.gov&&!G.gov.P&&G.gov.p===G.me.p&&C.hop[G.me.p].includes(G.gov)&&C.hop[G.me.p].includes(G.me))})()`);
 if(has)return{g,run,st,pt,sd}}return null}
const F=find();assert.ok(F,"fixture: a primary against the sitting governor of the player's own party exists");
const {run}=F,html=()=>run("elVersusH(G.camp,elPollData(G.camp))");
ok("the head-to-head in a primary is the primary, with sample, margin and undecided",()=>{const h=html();
 assert.match(h,/Primary standing/);assert.match(h,/Primary poll of \d+ voters, ±[\d.]+ points; \d+% undecided/);assert.doesNotMatch(h,/vs-kick">If you win the nomination/)});
ok("the verdict follows the primary model the Press tab uses, not the November partisan base",()=>{
 const d=JSON.parse(run(`(()=>{const D=elPollData(G.camp),b=pwBallot(pwRace(),pwTrue()),you=b.field.find(c=>c.you);return JSON.stringify({you:D.prim.you,pw:you.sh,gen:D.sh,rival:D.prim.rival,nid:G.me.nid})})()`));
 assert.equal(d.you,d.pw);assert.ok(d.you<d.rival,"a 22%-recognition legislator trails the sitting governor in the primary model: "+JSON.stringify(d));
 const h=html();assert.match(h,/ leads by [\d.]+ points/);assert.doesNotMatch(h,/You lead by/)});
ok("the November matchup is shown as a conditional against the other party's likeliest nominee",()=>{const h=html();
 assert.match(h,/If you win the nomination, the November matchup against .+ polls [\d.]+% to [\d.]+% for you, ±[\d.]+ points\. That is a different race\./)});
ok("the what-if puts the player on their own party's line",()=>{
 const r=JSON.parse(run(`(()=>{const C=G.camp,me=G.me,nom=nomAsMe(C),a=pollAsMe(C),b=pollOf(C,{nom});const T=termsOf(C,{poll:1,nom});return JSON.stringify({sameAsNom:a.sh===b.sh,mine:T[me.p].id===me.id,nomKeys:Object.keys(nom)})})()`));
 assert.ok(r.sameAsNom&&r.mine);assert.deepEqual(r.nomKeys.length,1)});
ok("drawing the screen changes nothing: no state change, no random draw",()=>{
 const s0=run("saveText()"),r0=run("R");html();run("elPollH('c',G.camp)");run("elPollData(G.camp)");assert.equal(run("R"),r0);assert.equal(run("saveText()"),s0)});
ok("old saves keep working: a save round trip reproduces the same primary standing",()=>{
 const a=html(),s=run("saveText()");assert.ok(run("loadText("+JSON.stringify(s)+")"));assert.equal(html(),a)});
ok("after the nomination is decided the primary block gives way to the general election matchup",()=>{
 run("(()=>{const C=G.camp;C.nom[G.me.p]=G.me;C.nom[G.me.p==='D'?'R':'D']=C.hop[G.me.p==='D'?'R':'D'][0]||null;C.ph='gen'})()");
 const h=html();assert.doesNotMatch(h,/Primary standing/)});
console.log(n+"/7 passed on "+root);
