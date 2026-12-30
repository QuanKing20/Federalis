"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const bad=["hire 1/2 judges","hire 1 / 2 police officers","hire 0.4 officers","hire 1.5 police officers","cut 2.5 officers","hire 1.5 judges","cut 0.4 judges","hire 0.0004 thousand officers","hire 1e2 officers","hire 1e+2 officers","hire -2 officers","hire 1.00000000000000001 officers","hire 1.00100001k officers","hire 1e2 judges","hire 0 officers","hire 0 judges"];
const good=[["hire 2 officers","police",2,2],["cut 2 officers","police",-2,-2],["hire 2 judges","courts",2,null],["cut 2 judges","courts",-2,null],["hire 1.5 thousand police officers","police",1500,1500],["hire 1.001k officers","police",1001,1001],["hire 0.001 thousand officers","police",1,1],["hire 2.0 judges","courts",2,null],["hire 1.5 thousand judges","courts",1500,null],["increase police funding by $80 million a year","police",null,null],["reduce courts funding by $80 million a year","courts",null,null]];
const source=fs.readFileSync(path.join(__dirname,"../desktop-preview/src/justice.js"),"utf8");
const handler=new Function("c","ctx","const PROV={},PARSERS=[],money=c=>c.includes(\"$80 million\")?80000000:null,period=()=>({m:1});"+source+"\nreturn PARSERS[0](c,ctx);");
function run(c){
 const ctx={cur:{jx:{co:100000},pop:11,w:50},dn:/^(cut|reduce)/.test(c),hv:true},saved=JSON.stringify(ctx);
 const a=handler(c,ctx);assert.equal(JSON.stringify(ctx),saved);assert.deepEqual(a,handler(c,JSON.parse(saved)));return a;
}
for(const c of bad)test("reject "+c,()=>{const a=run(c);assert.ok(a.why);assert.equal(a.P,undefined);});
for(const [c,k,count,n] of good)test("preserve "+c,()=>{
 const d=+(count===null?((c.startsWith("reduce")?-1:1)*80000000/11000000):(count*(k==="courts"?8:1)*100000/11000000)).toFixed(3);
 assert.deepEqual(run(c),{P:[{t:"jus",k,d,...(n===null?{}:{n})}],W:[]});
});
const {ROOT,runtime}=require("./desktop-runtime.js");
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test(st+" seeded career staffing draft save replay",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Staffing QA",start:"citizen",age:45});
 const saved=run("saveText()");
 const action=()=>JSON.parse(run(`JSON.stringify((()=>{const before=R,sx=G.sx.r;const rows=__qaData.map(c=>parse(c,G.S[G.home],false));return {rows,rng:R===before&&G.sx.r===sx}})())`,["hire 1.5 police officers","hire 1.5 judges","hire 1e2 officers","hire 200 police officers","hire 200 judges"]));
 const first=action();assert.equal(first.rng,true);
 for(const row of first.rows.slice(0,3)){assert.equal(row.P.length,0);assert.ok(row.bad.length);}
 assert.equal(first.rows[3].P[0].n,200);assert.equal(first.rows[3].P[0].k,"police");
 assert.equal(first.rows[4].P[0].k,"courts");assert.ok(first.rows[4].P[0].d>0);
 assert.equal(run("loadText(__qaData)",saved),true);assert.deepEqual(action(),first);
});
