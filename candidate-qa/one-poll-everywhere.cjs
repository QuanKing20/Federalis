"use strict";
// Every screen shows the same poll for the same race: the last published poll is the main number, the campaign's own estimate is second, smaller and explained.
// Usage: node candidate-qa/one-poll-everywhere.cjs [root=desktop-preview]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s),J=s=>{const v=run("JSON.stringify("+s+")");return v===undefined?undefined:JSON.parse(v)};
run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:2,nm:'Test Person',age:40,bg:'teacher',start:'office',se:'comp'})");
for(let i=0;i<8&&!J("(()=>{const C=G.camp;return !!(C&&C.ph==='gen'&&pwPub(C))})()");i++)run("tick(1)");
ok("a published general-election poll exists and reads the two-party share",()=>{const p=J("pwPub(G.camp)");assert.ok(p&&p.n>=400&&p.moe>0);assert.ok(Math.abs(p.two-100*p.you/(p.you+p.opp))<1e-9)});
ok("Elections shows the published poll as the main number and the estimate second, labelled and explained",()=>{
 const p=J("pwPub(G.camp)"),h=run("elPollH('c',G.camp)"),big=p.you+"–"+p.opp+"%";
 assert.match(h,/Last published poll · Q\d \d{4}/);assert.ok(h.includes('<b>'+big+'</b>'),"main figure "+big);
 assert.match(h,/Campaign estimate today: [\d.]+%/);assert.match(h,/can differ from the poll because/);
 assert.ok(h.indexOf("Last published poll")<h.indexOf("Campaign estimate today"))});
ok("the head-to-head shows the published lead, not the model's",()=>{const p=J("pwPub(G.camp)"),h=run("elVersusH(G.camp,elPollData(G.camp))"),lead=Math.abs(p.you-p.opp).toFixed(1);
 assert.ok(h.includes(p.you.toFixed(1)+'<small>%')&&h.includes(p.opp.toFixed(1)+'<small>%'),"figures "+p.you+" "+p.opp);assert.ok(h.includes("by "+lead),"lead "+lead);assert.match(h,/Last published poll, Q\d \d{4}: \d+% undecided/);assert.match(h,/How sure is this\?/);assert.match(h,/Campaign estimate today/);assert.ok(h.indexOf("How sure is this?")<h.indexOf("Campaign estimate today"));
 const inM=lead<=2*p.moe;assert.match(h,inM?/(Ahead|Behind) by [\d.]+, but within the margin/:/You lead by|leads by/)});
ok("the race view shows the same published figure",()=>{const p=J("pwPub(G.camp)"),h=run("rkStandH(rkData(G.camp),1)");assert.match(h,/last published poll/);assert.ok(h.includes(p.you+"–"+p.opp),"figure "+p.you+"–"+p.opp)});
ok("election night's last poll is the same published poll",()=>{const p=J("pwPub(G.camp)");let t=0;run("globalThis.LC=G.camp");while(run("LC.res?0:1")==1&&t++<6)run("tick(1)");
 const en=J("G.en"),lp=J("pwPub(LC)");assert.ok(en&&Number.isFinite(en.myPoll),"night poll "+JSON.stringify(en&&en.myPoll));assert.ok(Math.abs(en.myPoll-lp.two)<1e-9,en.myPoll+" vs "+lp.two)});
ok("drawing changes nothing and draws no random number",()=>{run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:2,nm:'Test Person',age:40,bg:'teacher',start:'office',se:'comp'})");
 for(let i=0;i<6;i++)run("tick(1)");const s0=run("saveText()"),r0=run("R");run("elPollH('c',G.camp);elPollData(G.camp);pwPub(G.camp)");assert.equal(run("R"),r0);assert.equal(run("saveText()"),s0)});
console.log(n+"/6 passed on "+root);
