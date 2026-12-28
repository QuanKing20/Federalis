"use strict";
// In a contested primary against a sitting member of the player's own party, every "if you win the nomination" figure and "biggest factors" line must describe the player
// as the nominee, never the incumbent (who carries +2.5 incumbency). Usage: node candidate-qa/primary-poll-as-me.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
let g,run,J;
for(let sd=1;sd<=40;sd++){g=runtime(root);run=s=>g(s);J=s=>JSON.parse(run("JSON.stringify("+s+")"));
 run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:"+sd+",nm:'Dana Whitfield',start:'office',age:43,se:'comp'})");
 run("G.yrs=2;G.n.q=1;G.me.pet={ush:60};setRun('ush')");
 if(J("!!G.camp&&G.camp.k==='ush'&&G.camp.ph==='prim'&&!!G.camp.seat&&G.camp.seat!==G.me&&G.camp.seat.p===G.me.p&&G.camp.hop[G.me.p].length>1"))break;
 if(sd===40)throw new Error("no seed gave a primary against an own-party incumbent")}
ok("a primary against an own-party incumbent is under way and the incumbent is not the player",()=>{
 assert.equal(J("G.camp.k"),"ush");assert.equal(J("G.camp.ph"),"prim");assert.ok(J("G.camp.seat&&G.camp.seat!==G.me&&G.camp.seat.p===G.me.p"),"own-party incumbent");assert.ok(J("G.camp.hop[G.me.p].length>1")); });
ok("the headquarters and race view poll is the player's, not the incumbent's",()=>{
 const me=J("pollAsMe(G.camp).sh"),inc=J("pollOf(G.camp).sh");assert.ok(Math.abs(me-inc)>1,"the two differ: "+me+" vs "+inc);
 assert.ok(Math.abs(J("rkData().sh")-me)<1e-9,"race view shows "+J("rkData().sh")+" not "+me)});
ok("the snapshot's biggest factors name no incumbency for the challenger",()=>{
 run("G.camp.snap=snapTerms(G.camp)");assert.equal(J("G.camp.snap.t.Incumbency??null"),null,"snapshot terms hold incumbency")});
console.log(n+" checks passed");
