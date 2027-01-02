"use strict";
// A special election the player enters is a contest in the headquarters: opponent, published polls, campaign actions that feed the vote model, election-week spending, the count, the seat,
// and an election night. Old saves with a special election already under way (no contest) still finish.
// Usage: node candidate-qa/special-election-race.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const mk=sd=>{const g=runtime(root),run=s=>g(s),J=s=>{const v=run("JSON.stringify("+s+")");return v===undefined?undefined:JSON.parse(v)};
 run("render=()=>{};startFresh();newGame("+JSON.stringify({st:"WA",pt:"D",sd,nm:"Avery Reed",start:"office",age:42})+")");
 run("res();G.n.q=Math.max(G.n.q,8);G.cap=9;oo().org=8;G.cash=30");run("globalThis.SS=STY.spe.mk();SS.t0=G.n.q;SS.open=1");
 let t=0;while(!run("SS.d.opp?1:0")&&t++<40)run("R=R+"+t+"*977;G.cap=9;STY.spe.act(SS,'run')");return{run,J}};
const {run,J}=mk(5);
ok("entering the race builds a special contest in the headquarters with a named opponent",()=>{
 const c=J("G.camp&&{k:G.camp.k,sp:G.camp.sp,ph:G.camp.ph,me:G.camp.nom[G.me.p]===G.me,opp:G.camp.nom[G.me.p==='D'?'R':'D']&&G.camp.nom[G.me.p==='D'?'R':'D'].nm,runs:G.camp.runs}");
 assert.ok(c&&c.sp&&c.k==="seat"&&c.ph==="gen"&&c.me&&c.opp&&c.runs===false,JSON.stringify(c));assert.equal(run("SS.d.hq"),1);assert.equal(run("G.run"),"seat")});
ok("the regular campaign machinery does not replace it, and a regular election year cannot take it for its own",()=>{
 const id=run("G.camp.id");run("ensureCamp();campTick&&0");assert.equal(run("G.camp.id"),id);
 run("globalThis.CE=campElection.toString()");assert.match(run("CE"),/!G\.camp\.sp/)});
ok("the first tick publishes a poll for this race and the head-to-head and race view show it",()=>{
 run("tick(1)");const p=J("pwPub(G.camp)");assert.ok(p&&p.n>=400&&p.moe>0&&p.und>=0,"poll "+JSON.stringify(p));
 const h=run("elVersusH(G.camp,elPollData(G.camp))");assert.match(h,/until the special election/);assert.match(h,/Last published poll, Q\d \d{4}/);
 assert.match(run("rkStandH(rkData(G.camp),1)"),/last published poll/);assert.equal(J("rkPhase(G.camp).target"),"the special election")});
ok("the story card sends the player to the Elections tab and quotes the same published poll",()=>{
 const a=J("STY.spe.ask(SS)");assert.ok(a&&/Elections tab/.test(a.body),JSON.stringify(a));const p=J("pwPub(G.camp)");assert.ok(a.body.includes(p.you+"%")&&a.body.includes(p.opp+"%"))});
ok("campaign actions in the headquarters change the model: field work raises the player's ground game and share",()=>{
 const s0=J("shareOf(G.camp,{poll:1}).sh*(G.me.p==='D'?1:-1)"),g0=J("cs(G.camp,G.me).gnd");run("G.cap=9;buyField(G.camp,G.me,6)");
 assert.ok(J("cs(G.camp,G.me).gnd")>g0);assert.ok(J("shareOf(G.camp,{poll:1}).sh*(G.me.p==='D'?1:-1)")>s0)});
ok("drawing the screens changes nothing and draws no random number",()=>{const s0=run("saveText()"),r0=run("R");run("elVersusH(G.camp,elPollData(G.camp));elPollH('c',G.camp);rkStandH(rkData(G.camp),1);STY.spe.ask(SS)");assert.equal(run("R"),r0);assert.equal(run("saveText()"),s0)});
ok("election day counts the contest, seats the winner and leaves an election night to watch",()=>{
 let t=0;while(run("SS.open")==1&&t++<4)run("tick(1)");assert.equal(run("SS.open"),0);const en=J("G.en");assert.ok(en&&!en.none&&en.sp&&en.seen===0&&/special election/.test(en.title),JSON.stringify(en&&[en.title,en.seen]));
 const won=run("G.off")>=0,w=J("G.en.w");if(won)assert.equal(w,"Avery Reed");else assert.notEqual(w,"Avery Reed");
 const out=J("G.sx.hist.find(h=>h.k==='spe').out");assert.match(out,won?/won the special election/:/You lost the special election to .+, \d+% to \d+%\./);assert.ok(Number.isFinite(J("G.en.myPoll")),"election night keeps the last poll: "+J("G.en.myPoll"));
 assert.equal(run("G.camp&&G.camp.sp?1:0"),0)});
ok("an old save with a special election under way and no contest finishes the old way",()=>{
 const B=mk(6);B.run("SS.d.hq=0;G.camp=null;G.cash=30");B.run("G.n.q=SS.t0+2");B.run("STY.spe.step(SS)");assert.equal(B.run("SS.open"),0);assert.ok(B.J("SS.d.res").sh>0)});
console.log(n+"/8 passed on "+root);
