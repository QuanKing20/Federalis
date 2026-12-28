"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

function ushIncumbent() {
  const g = newGame("CA", "R", 159);
  g.run(`(()=>{
    G.bills=[];lbills=()=>{};
    const c="USH", t=members(c).find(m=>m.st==G.home&&m.p==G.me.p)||members(c).find(m=>m.st==G.home);
    if(!t) throw new Error("no U.S. House seat in this state");
    seatPlayer(c,t);G.off=4;G.run="seat";IX=null;syncSeat();refreshDist();G.camp=null;ensureCamp();
  })()`);
  return g;
}

test("a sitting U.S. House member's re-election campaign uses U.S. House scale, title and federal environment", () => {
  const g = ushIncumbent();
  assert.equal(g.run("G.camp.k"), "seat", "the automatic re-election campaign keeps its seat alias");
  assert.equal(g.run("G.camp.ch"), "USH");
  assert.equal(g.run("RK(G.camp)"), "ush");
  assert.equal(g.run("KN[RK(G.camp)]"), "U.S. House");
  assert.equal(g.run("adAmt(G.camp,1,'nat')"), g.run("Math.round(TIERS[1]*UNT('ush',G.camp.st))"));
  assert.notEqual(g.run("adAmt(G.camp,1,'nat')"), g.run("Math.round(TIERS[1]*UNT('seat',G.camp.st))"));
  assert.equal(g.run("hqQuote('mgr',G.camp).salary"), g.run("Math.round(HQN.mgr[2]*Math.max(1,FS.ush*.6)*1000)/1000"));
  // The national party in power, not the governor's party, shapes a federal race.
  const diff = g.run(`(()=>{
    G.gov.p="D";G.n.pp="R";const a=shareOf(G.camp,{poll:1}).sh;
    G.gov.p="R";const b=shareOf(G.camp,{poll:1}).sh;
    return Math.abs(a-b);
  })()`);
  assert.ok(diff < 1e-9, "the governor's party must not change a U.S. House election");
  const title = g.run(`(()=>{
    const C=G.camp,me=G.me;
    C.nom.R=me;C.nom.D=C.hop.D.find(x=>x!==me)||C.hop.D[0];C.ind=null;
    const r={D:C.nom.D,R:C.nom.R,I:null,w:"R",winner:me,V:{D:.45,R:.55,I:0},sh:55,
      bl:[{k:"u",w:.4,D:45},{k:"s",w:.4,D:45},{k:"r",w:.2,D:45}]};
    C.res=r;
    return mkNight(C,[],{SH:{ev:[]}},C.yr,[]).title;
  })()`);
  assert.equal(title, `${g.run("G.camp.yr")} U.S. House election`);
});

test("a constituent pledge can be kept by filing a bill, and a private lapse is not a public betrayal scandal", () => {
  const g = newGame("CA", "R", 159);
  const kept = g.run(`(()=>{
    G.pub=[];G.rep={k:0,b:0};
    G.con=[{id:1,nm:"Rosa",town:"Erie",job:"nurse",iss:"inf",mood:0}];
    G.dl=[{k:"pledge",by:"me",mid:0,cid:1,iss:"inf",t:"act on roads for Rosa",q:G.n.q,due:G.n.q+6,st:"open"}];
    G.bills=[];lbills=()=>{};G.cap=9;G.bud=99999;
    TXT="Spend $80 million on roads.";an();intro();pledgesDue();
    return {st:G.dl[0].st,rep:G.rep.k,bills:G.bills.length};
  })()`);
  assert.ok(kept.bills > 0);
  assert.equal(kept.st, "kept", "filing a bill on the issue fulfils the promise to act");
  assert.equal(kept.rep, 1);

  const lapsed = g.run(`(()=>{
    G.pub=[];G.rep={k:0,b:0};G.bills=[];G.done=[];
    G.con[0].mood=0;
    G.dl=[{k:"pledge",by:"me",mid:0,cid:1,iss:"edu",t:"act on education for Rosa",q:G.n.q,due:G.n.q,st:"open"}];
    const a0=appr();pledgesDue();
    return {st:G.dl[0].st,b:G.rep.b,mood:G.con[0].mood,betray:(G.pub||[]).filter(e=>e.k==="betray").length,a0,a1:appr()};
  })()`);
  assert.equal(lapsed.st, "broken");
  assert.equal(lapsed.b, 1);
  assert.equal(lapsed.mood, -2, "the constituent still remembers the broken promise");
  assert.equal(lapsed.betray, 0, "a private constituent promise is not a public scandal");
  assert.equal(lapsed.a1, lapsed.a0, "breaking one private promise does not move public approval");
});

test("a delivered platform promise is not penalized every year", () => {
  const g = newGame("OH", "D", 4);
  const out = g.run(`(()=>{
    G.pub=[];G.inbox=[];G.plat=["edu"];
    G.me.acc=[{iss:["edu"],t:"Schools Investment Act"}];
    G.n.q=3;const a0=appr();platTick();
    return {a0,a1:appr(),neg:(G.pub||[]).filter(e=>e.k==="platform"&&e.w<0).length,nag:(G.inbox||[]).filter(i=>/slipping/.test(i.t||"")).length};
  })()`);
  assert.equal(out.neg, 0);
  assert.equal(out.nag, 0);
  assert.equal(out.a1, out.a0);
  // without a delivered law, an ignored platform still costs approval (existing rule)
  const ignored = g.run(`(()=>{G.pub=[];G.me.acc=[];G.inbox=[];G.n.q=7;const a0=appr();platTick();return {a0,a1:appr(),neg:(G.pub||[]).filter(e=>e.k==="platform"&&e.w<0).length}})()`);
  assert.ok(ignored.neg > 0);
  assert.ok(ignored.a1 < ignored.a0);
});
