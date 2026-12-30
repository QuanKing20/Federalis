"use strict";
// A President's own tariff order follows the law as it stands (docs/research/tariff-orders.md, opened 2026-12-30).
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),{newGame}=require("./desktop-hourly-harness.js");
const start=()=>{const g=newGame("OH","D",5);g.run(`G.off=2;syncSeat();setExec("pres",G.me);G.inbox=[];G.cap=4`);return g};
test("a temporary tariff: at most 15 points, two quarters, uncertain authority, and no emergency power",()=>{
 const g=start(),p=JSON.parse(g.run("JSON.stringify(ORD.tariff.P()[0])"));assert.ok(p.d>0&&p.d<=15);assert.equal(p.len,2);
 assert.match(g.run("ORD.tariff.nm()"),/150 days/);assert.doesNotMatch(g.run("ORD.tariff.nm()"),/emergency/i);
 const v=()=>g.run(`ordAuth("F","tar",ORD.tariff.proc,ORD.tariff.doc,ORD.tariff.own).v`),a=v();assert.ok(a>=.4&&a<.65,"uncertain: "+a);
 g.run(`h0().laws.push({id:99001,title:"[Federal] Trade Enforcement Act",q:0,fed:1,st:"active",items:[{p:{t:"tariff",d:5},st:"active"}]});G.ex.em.F={q:G.n.q,q1:G.n.q+4}`);
 assert.equal(v(),a,"neither a tariff law nor an emergency adds to it");
});
test("it ends after two quarters and cannot simply be signed again",()=>{
 const g=start(),t0=g.run("G.n.tf||0");assert.equal(g.run(`xOrder("tariff",null)`),true);assert.equal(g.run("ordInForce('tariff',null)"),true);
 for(let i=0;i<3;i++)g.run("G.inbox=[];G.mm=[];tick(1);if(G.en)enClose()");
 assert.equal(g.run("ordInForce('tariff',null)"),false);assert.equal(g.run("ordSpent('tariff')"),true);g.run("G.cap=4");assert.equal(g.run(`xOrder("tariff",null)`),false);assert.match(g.run("msg"),/Only Congress can extend/);
 assert.doesNotMatch(g.run(`officeOrdersH("F")`),/temporary tariff/);g.run("G.n.q+=6");assert.equal(g.run("ordSpent('tariff')"),false);
});
test("an order signed before this change still counts as in force",()=>{
 const g=start();g.run(`G.ex.ord.push({id:99,nm:"Impose emergency tariffs (+5 points for two years)",l:"F",by:0,q:G.n.q,st:"active",refs:[]})`);assert.equal(g.run("ordInForce('tariff',null)"),true);
});
test("the sources are recorded",()=>{const t=fs.readFileSync("docs/research/tariff-orders.md","utf8");for(const x of[/19\/2132/,/150 days/,/Learning_Resources/,/opened 2026-12-30/])assert.match(t,x)});
