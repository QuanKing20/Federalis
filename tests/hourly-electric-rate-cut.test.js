"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../desktop-preview/src/energy.js"),"utf8");
const parser=fs.readFileSync(path.join(__dirname,"../desktop-preview/src/parser.js"),"utf8");
const ens=src.match(/^const ENS=\[[^\]]+\]/m)[0]+";";
const pct=parser.match(/^function pctOf\(c\)\{.*\}$/m)[0];
const handler=new Function("c","ctx","const PARSERS=[];"+ens+pct+src.slice(src.indexOf("const ENSRC="))+"\nreturn PARSERS[0](c,ctx);");
const cases=[
 ["reduce electricity rate increases by another 2 percent",false,"cut"],
 ["reduce electricity rate increases by up to 3 percent",false,"cut"],
 ["reduce electricity rate increases 2 percent",false,"cut"],
 ["lower the cap on electricity rate increases from 5 percent to 2 percent",false,2],
 ["cut the cap on power rate increases to 1.5 percent",false,1.5],
 ["reduce electricity rate increases to 0 percent",false,0],
 ["reduce electricity rates by 5 percent",false,"cut"],
 ["cut utility bills by 2 percent",false,"cut"],
 ["lower electricity prices by 3 percent",false,"cut"],
 ["reduce electricity rates to 3 percent",false,"cut"],
 ["reduce electricity rate increases by 2 percent",false,"cut"],
 ["lower the cap on electricity rate increases to 2 percent",false,2],
 ["reduce electricity rate increases to 3 percent",false,3],
 ["limit increases in electricity rates to 3 percent a year",false,3],
 ["cap electricity rates at 2.5 percent",false,2.5],
 ["freeze electricity rates",false,0],
 ["hold utility bills",false,0],
 ["limit increases in electricity rates to 0 percent a year",false,0],
 ["cap electricity rates",false,"amount"],
 ["reduce electricity rates by 5 percent",true,"federal"],
 ["limit increases in electricity rates to 3 percent a year",true,"federal"],
 ["freeze electricity rates",true,"federal"],
];
for(const [c,fed,want] of cases)test("handler: "+c+(fed?" [federal]":""),()=>{
 const ctx={cur:{$fed:fed,pop:11},dn:/\b(cut|reduce|lower)\b/.test(c)},snapshot=JSON.stringify(ctx);
 const a=handler(c,ctx);assert.deepEqual(a,handler(c,JSON.parse(snapshot)));assert.equal(JSON.stringify(ctx),snapshot);
 if(typeof want==="number")assert.deepEqual(a,{P:[{t:"erate",cap:want}],W:[]});
 else{assert.equal(a.P,undefined);assert.match(a.why,want==="cut"?/direct.*rate cuts.*annual rate increases/i:want==="federal"?/state utility commissions/i:/give the cap/i)}
});
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test(st+" seeded career rate draft save replay",()=>{
 const {ROOT,runtime}=require("./desktop-runtime.js"),run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Rate QA",start:"citizen",age:45});
 const saved=run("saveText()");
 const action=()=>JSON.parse(run(`JSON.stringify((()=>{const before=R,sx=G.sx.r;const rows=__qaData.map(c=>parse(c,G.S[G.home],false));return {rows,rng:R===before&&G.sx.r===sx}})())`,["reduce electricity rates by 5%","limit increases in electricity rates to 3 percent a year","freeze electricity rates","reduce electricity rate increases by up to 3%","lower the cap on electricity rate increases from 5% to 2%"]));
 const first=action();assert.equal(first.rng,true);assert.equal(first.rows[0].P.length,0);assert.ok(first.rows[0].bad.length);assert.equal(first.rows[1].P[0].cap,3);assert.equal(first.rows[2].P[0].cap,0);
 assert.deepEqual(first.rows[3].P,[]);assert.ok(first.rows[3].bad.length);
 assert.equal(first.rows[4].P[0].cap,2);
 assert.equal(run("loadText(__qaData)",saved),true);assert.deepEqual(action(),first);
});
