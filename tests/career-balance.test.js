"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

function reported() {
  const g = newGame();
  g.run(`
    G.bills=[];lbills=()=>{};
    TXT="Raise sales tax by 0.2 points";an();intro();
    const bill=G.bills[0];
    for(const c of CHALL)members(c).forEach(m=>{
      if(!m.P){m.p="D";m.ideo=bi(bill.p);m.loy=1;m.rel=0}
    });
    IX=null;CHALL.forEach(organize);
    tick(1);
    inboxAct(G.inbox.find(i=>i.k==="hear"&&i.bill===bill.id).id,"staff");
    tick(1);
  `);
  assert.equal(g.run("bill.st"),"calendar");
  return g;
}

test("strong testimony support allows markup and announced votes in both chambers before term expiry", () => {
  const g=reported();
  assert.equal(g.run("bill.hist.at(-1).ev"),"markup");
  g.run("tick(1)");
  assert.equal(g.run("bill.fv"),4);
  assert.ok(g.run("bill.att<.3"));
  g.run("tick(1)");
  assert.equal(g.run("bill.ch"),"SS");
  g.run("tick(1);tick(1);tick(1)");
  assert.equal(g.run("bill.st"),"exec");
  assert.equal(g.run("bill.hist.filter(e=>e.ev==='passage').length"),2);
});

test("the momentum of a committee report expires if no vote is arranged", () => {
  const g=reported();
  g.run("bill.att=0;tick(1)");
  assert.equal(g.run("bill.idle"),1);
  assert.ok(!g.run("bill.fv"));
});

test("an incumbent keeps local visibility without stacking it on existing recognition", () => {
  const g=newGame();
  g.run("ensureCamp()");
  assert.ok(g.run("G.camp.cs[0].nid>=42"));
  g.run("G.camp=null;G.me.nid=80;ensureCamp()");
  assert.equal(g.run("G.camp.cs[0].nid"),80);
});

test("a novice opponent and a veteran impose different experience costs", () => {
  const g=newGame();
  g.run(`ensureCamp();const race=G.camp;
    race.nom.D=G.me;race.nom.R=race.hop.R[0];
    const xp=years=>{race.nom.R.yrs=years;return termsOf(race,{poll:1}).x.P.find(t=>t[0]==="Experience")[1]}`);
  assert.ok(g.run("xp(0)>xp(10)&&xp(0)<0"));
  assert.equal(g.run("xp(10)"),g.run("xp(30)"));
});

test("opponents pay once for actual advertising and field purchases", () => {
  for(const k of ["seat","pres"])for(const style of ["ground","air","frontrunner","attack"]){
    const g=newGame();
    const delta=g.run(`(()=>{
      const race=buildContest("${k}",2028),c=race.hop.R[0],s=cs(race,c);
      race.hop={D:[G.me],R:[c]};s.st="${style}";s.cash=100;
      const seed=R;aiAct(race,0);const available=s.cash;
      s.cash=100;R=seed;aiAct(race,.2);
      return s.sp>0&&s.sp<=Math.round(.2*available)+1e-8?Math.abs(s.cash+s.sp-available):Infinity;
    })()`);
    assert.ok(delta<1e-8,k+" "+style);
  }
});

test("winning a primary round gives momentum only in that race", () => {
  const g=newGame();
  g.run(`const race=buildContest("pres",2028);
    const prior=new Map([...race.hop.D,...race.hop.R].map(c=>[c,c.mo]));
    primStage(race)`);
  assert.ok(g.run("cs(race,race.nom.D).momentum>0"));
  assert.ok(g.run("[...prior].every(([c,mo])=>c.mo===mo)"));
});

test("an old seat invitation cannot discard a different active campaign", () => {
  const g=newGame();
  g.run(`G.off=-1;syncSeat();G.run="pres";ensureCamp();
    const invitation=post("run",{yr:2028}),race=G.camp;
    inboxAct(invitation.id,"yes");genOut()`);
  assert.equal(g.run("G.run"),"pres");
  assert.ok(g.run("G.camp===race&&race.k==='pres'"));
  assert.equal(g.run("invitation.st"),"expired");
  assert.ok(!g.run("G.inbox.some(i=>i.k==='run'&&i.st==='open')"));
});
