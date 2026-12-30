"use strict";
// Presses the answers on every kind of card that a career brings. "Send Congress a bill" on the President's agenda card once did nothing at all, and no test noticed (2026-12-30).
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const START = { leg: "", gov: 'setExec("gov",G.me,"defeated");G.me.tm=1;G.off=1;syncSeat();exStale();officeStaffing();', pres: 'setExec("pres",G.me,"defeated");G.me.tm=1;G.off=2;syncSeat();exStale();officeStaffing();', out: "G.off=-1;syncSeat();" };
const PRESS = `JSON.stringify((()=>{const out=[],tried=new Set(),all=()=>JSON.stringify([G.inbox.map(x=>[x.st,x.res,(x.opts||[]).length]),G.news.length,G.cash,G.bud,G.cap,G.S[G.home].res,G.sx.st.map(s=>[s.d,s.act.length]),tab]);
for(let k=0;k<30;k++){const i=G.inbox.find(i=>i.st=="open"&&(i.opts||[]).some(o=>!tried.has(i.id+o.id)));if(!i)break;const O=i.opts.filter(o=>!tried.has(i.id+o.id)),L=O[KK++%O.length];tried.add(i.id+L.id);
tab="Office";msg="";const a=all();let e="";try{inboxAct(i.id,L.id)}catch(x){e=x.message}out.push([i.t,L.l,e?"error: "+e:a===all()&&!msg?"nothing happened":""]);tab="Office"}return out})())`;
for (const k of Object.keys(START)) test("every answer pressed does something or says why not: " + k, () => {
  let n = 0; const bad = [];
  for (const [st, pt, sd] of [["MI", "D", 21], ["PA", "D", 25], ["OH", "R", 30], ["CA", "D", 23]]) { const g = newGame(st, pt, sd); g.run(`render=function(){};window.scrollTo=()=>{};${START[k]}globalThis.KK=${sd * 7 + 3}`);
    for (let q = 0; q < 10; q++) { g.run("if(G.en)enClose();G.mm=[];tick(1);if(G.en)enClose();G.mm=[]"); for (const r of JSON.parse(g.run(PRESS))) { n++; if (r[2]) bad.push(st + sd + " " + r.join(" | ")); } } }
  assert.deepEqual(bad, []); assert.ok(n >= 40, "answers pressed: " + n);
});
