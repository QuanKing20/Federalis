"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const cases=[["build 1e2 prison beds",null],["build 1.00000000000000001 prison beds",null],["close 1.00100001k prison beds",null],["build 1.00100k prison beds",1001],["build 0.4 prison beds",null],["close 0.4 prison beds",null],["build 1.5 prison beds",null],["close 1.5 prison beds",null],["build 0.0004 thousand prison beds",null],["close 0.0015k prison beds",null],["build 0 prison beds",null],["close 0 prison beds",null],["build 1 prison bed",1],["close 2 prison beds",-2],["build 1500 prison beds",1500],["close 1500 prison beds",-1500],["build 1.5k prison beds",1500],["close 1.001 thousand prison beds",-1001],["build 0.001 thousand prison beds",1],["close 2.0 prison beds",-2]];
const source=fs.readFileSync(path.join(__dirname,"../desktop-preview/src/justice.js"),"utf8");
const handler=new Function("c","ctx","const PROV={},PARSERS=[],money=()=>null;"+source+"\nreturn PARSERS[0](c,ctx);");
for(const [c,expected] of cases)test(c,()=>{
 const ctx={cur:{jx:{},pop:11},dn:c.startsWith("close"),hv:true};
 const a=handler(c,ctx),b=handler(c,JSON.parse(JSON.stringify(ctx)));
 assert.deepEqual(a,b);
 if(expected===null){assert.ok(a.why);assert.equal(a.P,undefined)}
 else{assert.equal(a.P[0].beds,expected);assert.equal(a.P[0].len,expected>0?8:undefined)}
});
const {ROOT,runtime}=require("./desktop-runtime.js");
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test(st+" seeded career prison draft save replay",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Justice QA",start:"citizen",age:45});
 const saved=run("saveText()");
 const action=()=>JSON.parse(run(`JSON.stringify((()=>{const before=R,sx=G.sx.r;const rows=__qaData.map(c=>parse(c,G.S[G.home],false));return {rows,rng:R===before&&G.sx.r===sx}})())`,["build 0.4 prison beds","close 1.5 prison beds","build 2 prison beds","close 2 prison beds","build 1e2 prison beds","build 1.00000000000000001 prison beds"]));
 const first=action();assert.equal(first.rng,true);
 for(const row of first.rows.slice(0,2).concat(first.rows.slice(4))){assert.equal(row.P.length,0);assert.ok(row.bad.length)}
 assert.equal(first.rows[2].P[0].beds,2);assert.equal(first.rows[3].P[0].beds,-2);
 assert.equal(run("loadText(__qaData)",saved),true);assert.deepEqual(action(),first);
});
