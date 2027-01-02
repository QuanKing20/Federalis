"use strict";
// What the Sign or Veto card tells a President or governor must match what the decision does.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const bills = sd => { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"Gov QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){};G.off=1;syncSeat();setExec("gov",G.me)`);
  const out = []; for (let i = 0; i < 24; i++) { g.run("G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)"); for (const r of J(g, `G.bills.filter(b=>b.st=="exec"&&b.lvl!="F").map(b=>{const x=bx(bv(b,b.fin)).gs,ks=Object.keys(G.grp),r0=ks.map(k=>G.grp[k].rel=0),h=signH(b),t=deskSides(b),v=deskVotes(b).map(r=>r.ok);deskEcho(b,true);const m=ks.map(k=>G.grp[k].rel);ks.forEach(k=>G.grp[k].rel=0);return{t,req:!!b.req,ov:ovProj(b),v,h,up:ks.filter((k,i)=>m[i]>0).map(k=>GNAME(k)),dn:ks.filter((k,i)=>m[i]<0).map(k=>GNAME(k))}})`)) out.push(r); } return out; };
test("the groups named for and against a bill are the ones that move, and a near override is told as it stands", () => {
  let named = 0, enough = 0, short = 0; for (let sd = 80; sd < 96 && !(named > 5 && enough && short); sd++) for (const r of bills(sd)) {
    const [f, a] = [/For it: ([^.]*)\./.exec(r.t), /Against it: ([^.]*)\./.exec(r.t)].map(x => x ? x[1] : "");
    for (const g of r.up) { named++; assert.ok(f.includes(g.replace(/^The /, "")), g + " | " + r.t); } for (const g of r.dn) { named++; assert.ok(a.includes(g.replace(/^The /, "")), g + " | " + r.t); }
    if (!r.up.length && !r.dn.length) assert.equal(r.t, ""); else assert.ok(r.h.includes("sgn-g"));
    if (r.ov === "close") { if (r.v.every(Boolean)) { enough++; assert.match(r.h, /just enough votes to override/); } else { short++; assert.match(r.h, /a few votes short of an override/); } } }
  assert.ok(named > 5 && enough + short > 0, `named ${named}, enough ${enough}, short ${short}`);
});
test("approving a rule of the department you promised to work on counts as acting on it", () => {
  const g = load(); g.run('newGame({st:"PA",pt:"D",sd:7,nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};G.off=2;syncSeat();setExec("pres",G.me);tick(1)');
  const r = J(g, `(()=>{const a={l:"F",k:"hlt",q:G.n.q};const n=adrKept(a);const mk=ag=>mkOrder("F",{nm:"Rule: x "+ag,doc:"ultra",key:"reg",P:()=>[{t:"reg",d:-.4,len:16,o:1}],proc:1,ag,dir:.5,kind:"rule",g:[]});mk("com");const c=adrKept(a);mk("hlt");return[n,c,adrKept(a)]})()`); assert.deepEqual(r, [false, false, true]);
});
