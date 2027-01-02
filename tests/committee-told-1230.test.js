"use strict";
// Found while taking a Michigan bill through its committee by hand (2026-12-30).
const test=require("node:test"),assert=require("node:assert/strict"),{newGame}=require("./desktop-hourly-harness.js");
test("the quarter report says what the committee did before who followed whom",()=>{
 const g=newGame("MI","D",22);
 const x=g.run(`(()=>{const b=mkB("Fair Act",[{t:"sp",k:"edu",d:5}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);const s0=qrSnap();G.dig=[];
  log(b,b.ch,"markup","Markup: Education Committee voted 10–6 to report the bill to the floor. It now waits on the calendar until the chamber’s leaders set a floor vote.");
  log(b,b.ch,"whip","Rosa Sutter, Dwight Ibarra and Calvin Osei followed Dev Mbeki in support.");log(b,b.ch,"whip","Cliff Sutter and Mateo Mahoney followed Silas Ulrich in opposition.");
  G.n.q++;return qrOwn(s0,qrSnap()).L.map(o=>o.x).join("|")})()`);
 assert.match(x,/voted 10–6 to report/);assert.doesNotMatch(x,/followed/)});
test("a count taken before the chamber is elected again is never called settled",()=>{
 const g=newGame("OH","D",5);const k=q=>g.run(`(()=>{const o=G.n.q;G.n.q=${q};const b=G.bills.find(b=>b.sp.id>0)||mkB("X",[{t:"sp",k:"edu",d:5}],{id:1,p:"D"},h0(),1);try{return voteLook(b,"SH",{y:90,need:50,u:0}).k}finally{G.n.q=o}})()`);
 assert.equal(k(7),"close","Q4 2028, an election year");assert.equal(k(6),"pass");assert.equal(k(3),"pass","Q4 2027, no election")});
test("letters that came as a case are not called nobody writing",()=>{
 let t="";for(const sd of [22,23,24,25,26,27,28,29]){const g=newGame("MI","D",sd);for(let i=0;i<8&&!t;i++){g.run("G.mm=[];if(G.en)enClose();tick(1)");if(g.run(`G.off>=0&&sxOpen().some(s=>s.k==="con")&&!conWrote().length`))t=g.run("officeCaseH()")}if(t)break}
 assert.ok(t,"a letter that came as a case turns up in one of eight careers");assert.match(t,/written about a case/);
 const h=newGame("MI","D",22);assert.match(h.run("officeCaseH()"),/Nobody has written/);
 h.run("G.sx.st.push({id:9001,k:'con',open:1,cast:{}})");assert.equal(h.run("sxOpen().some(s=>s.k==='con')"),true);assert.match(h.run("officeCaseH()"),/one resident has written about a case/)});
