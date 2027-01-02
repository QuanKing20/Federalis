"use strict";
// Committees are as large as real ones. Sources: docs/research/committee-sizes.md (opened 2026-12-30).
const test=require("node:test"),assert=require("node:assert/strict"),{newGame}=require("./desktop-hourly-harness.js");
const all=(g,c)=>JSON.parse(g.run(`JSON.stringify(G.cm.${c}.map(C=>({id:C.id,n:C.mem.length,maj:C.mem.map(who).filter(m=>m.p===G.ld.${c}.maj).length,uniq:new Set(C.mem).size,chair:C.mem.includes(C.chair),me:C.mem.includes(0)})))`));
test("Congress has the committee sizes of the 119th Congress (CRS R40478 and RL34752)",()=>{
 const g=newGame("OH","D",5),n=c=>Object.fromEntries(all(g,c).map(x=>[x.id,x.n]));
 assert.deepEqual(n("USH"),{fin:45,lab:37,edu:63,hlt:54,inf:67,hou:54});
 assert.deepEqual(n("USS"),{fin:27,lab:23,edu:29,hlt:23,inf:19,hou:24})});
test("a state committee is near the real sizes of four chambers, and never a third of a large one",()=>{
 const g=newGame("OH","D",5),z=(id,n)=>g.run(`cmSize("SH","${id}",${n})`);
 for(const [n,lo,hi] of[[31,7,11],[38,7,11],[110,11,17],[150,18,31]]){const v=z("hlt",n);assert.ok(v>=lo&&v<=hi,`${n} members: ${v}`)}
 for(const [n,lo,hi] of[[31,9,15],[38,8,18],[110,15,29],[150,20,35]]){const v=z("fin",n);assert.ok(v>=lo&&v<=hi,`finance, ${n} members: ${v}`)}
 assert.equal(z("hlt",400),26)});
test("the majority always has more than half of a committee, and the player always has a seat",()=>{
 for(const st of["OH","NH","NE","AK","MN"])for(const p of["D","R"]){const g=newGame(st,p,5);
  for(const c of["SH","SS","USH","USS"]){const L=all(g,c);
   for(const x of L){assert.ok(x.maj*2>x.n,`${st} ${c} ${x.id}: ${x.maj} of ${x.n}`);assert.equal(x.uniq,x.n);assert.ok(x.chair)}
   if(g.run("pch()")===c){assert.ok(L.some(x=>x.me),`${st}: the player sits somewhere`);
    g.run("setPcm(0,'hou')");assert.ok(all(g,c).find(x=>x.id==="hou").me,"a request is granted")}}}
 const g=newGame("OH","D",5);assert.equal(g.run("cmMaj(20,.505)"),11)});
test("forming committees again keeps every chair, and every committee can be read by name",()=>{
 const g=newGame("PA","R",5);g.run("for(let i=0;i<5;i++)tick()");
 const c=()=>g.run("JSON.stringify(CHALL.map(c=>G.cm[c].map(C=>[C.chair,C.rank])))"),a=c();g.run("CHALL.forEach(organize)");assert.equal(c(),a);
 const h=g.run("LGX.render('A')"),m=/Members \((\d+)\)/g;assert.ok([...h.matchAll(m)].length>=6,"a member list on every committee")});

test("a career saved with the old, larger committees opens unchanged and gets the real sizes when a new chamber sits",()=>{
 const g=newGame("OH","D",5),c=()=>g.run("JSON.stringify(CHALL.map(c=>G.cm[c].map(C=>[C.id,C.chair,C.rank,C.mem])))");
 g.run("tick();tick();for(const c of CHALL)for(const C of G.cm[c]){const M=members(c).map(m=>m.id),n=Math.ceil(M.length/3);for(const id of M)if(C.mem.length<n&&!C.mem.includes(id))C.mem.push(id)}");
 const old=c(),snap=g.run("JSON.stringify(saveSnap())");assert.equal(all(g,"USH")[0].n,145);
 const h=newGame("TX","R",7);assert.equal(h.run("loadText("+JSON.stringify(snap)+")"),true);
 assert.equal(h.run("JSON.stringify(CHALL.map(c=>G.cm[c].map(C=>[C.id,C.chair,C.rank,C.mem])))"),old,"nothing moves on loading");
 h.run("render=function(){};for(let i=0;i<8;i++)tick()");assert.deepEqual(all(h,"USH").map(x=>x.n),[45,37,63,54,67,54])});
