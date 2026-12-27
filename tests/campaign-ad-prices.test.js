"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

function race(st="CA",k="pres"){
  const g=newGame(st,"R",159);
  g.run(`
    render=()=>{}; G.run="${k}"; G.camp=null; ensureCamp();
    const C=G.camp, me=G.me, s=cs(C,me), opp=C.hop.D[0];
    C.nom={D:opp,R:me}; C.ph="gen"; C.ind=null; opp.sc=1;
    const offer=(sub,tier)=>{adOffer(C,opp,{sub,opts:[]},tier,"Buy");return G.inbox.at(-1)};
  `);
  return g;
}

for(const st of ["CA","VT"])for(const [sub,tier] of [["gaf",0],["atk",1]]){
  test(st+" "+sub+" quotes and charges the headquarters national price once",()=>{
    const g=race(st);
    g.run(`const item=offer("${sub}",${tier}), cost=adAmt(C,${tier},"nat");
      G.cash=cost;const before=cs(C,opp).fav`);
    assert.equal(g.run("item.price"),g.run("cost"));
    assert.ok(g.run('item.opts[0].l.includes("$"+cost+"k")'));
    g.run("inboxAct(item.id,'ad');inboxAct(item.id,'ad')");
    assert.equal(g.run("G.cash"),0);
    assert.equal(g.run("s.sp"),g.run("cost"));
    assert.equal(g.run("s.ad"),g.run("cost/(2.5*totPop())"));
    if(sub==="gaf")assert.ok(g.run("Math.abs(before-cs(C,opp).fav-s.ad*6*.9)<1e-9"));
  });
}

test("old prompts use live prices and an unaffordable ad buys no exposure",()=>{
  const g=race();
  g.run(`const cost=adAmt(C,0,"nat"); G.cash=cost-1; campAct({sub:"gaf"},"ad")`);
  assert.equal(g.run("s.sp"),0);
  assert.equal(g.run("G.cash"),g.run("cost-1"));
  g.run('G.cash=cost;campAct({sub:"gaf"},"ad")');
  assert.equal(g.run("s.sp"),g.run("cost"));
});

test("a pending ad cannot charge a different race or target a replacement opponent",()=>{
  const g=race();
  g.run(`G.cash=1000; const item=offer("gaf",0);C.nom.D=C.hop.D.find(x=>x!==opp)||{id:99999};
    campAct(item,"ad"); const response=offer("atk",1);G.camp=buildContest("seat",2028);campAct(response,"ad")`);
  assert.equal(g.run("G.cash"),1000);
  assert.equal(g.run("s.sp+cs(G.camp,me).sp"),0);
});

test("a local ad keeps its local price",()=>{
  const g=race("CA","seat");
  assert.equal(g.run('offer("atk",1).price'),g.run("Math.round(TIERS[1]*UNT('seat','CA'))"));
});

test("presidential rivals attack with the reach they actually purchased this quarter",()=>{
  for(const st of ["CA","VT"]){
    const g=race(st);
    g.run(`const rival=cs(C,opp);rival.st="attack";rival.cash=800;rival.sp=500;
      me.sc=1;s.fav=0;aiAct(C,.2)`);
    assert.ok(g.run("rival.sp>500"));
    assert.ok(g.run("Math.abs(s.fav+6*.9*(rival.sp-500)/(2.5*totPop()))<1e-9"));
  }
});

test("the inbox compares current funds with the ad and field prices",()=>{
  const g=race();
  g.run('const item=offer("gaf",0);item.t="Ad";item.body="Test";G.cash=item.price-1');
  assert.match(g.run("itemH(item)"),/need \$1k more/);
  g.run("G.cash+=10");
  assert.match(g.run("itemH(item)"),/leaves \$9k.*field option/);
  g.run("G.cash+=adAmt(C,1,'nat')");
  assert.doesNotMatch(g.run("itemH(item)"),/field option/);
});

test("an expired attack only penalizes its original campaign",()=>{
  for(const switchRace of [false,true]){
    const g=race();
    g.run(`const item=offer("atk",1);item.due=G.n.q;
      if(${switchRace})G.camp=buildContest("seat",2028);
      const active=cs(G.camp,me);active.fav=0;expireInbox()`);
    assert.equal(g.run("item.st"),"expired");
    assert.equal(g.run("active.fav"),switchRace?0:-4);
  }
});

test("staff highlight restraint only when research reveals a likely backlash",()=>{
  const g=race();
  g.run(`opp.sc=0;opp.ideo=0;opp.yrs=4;opp.cash=50;C.dl=0;C.rev=0;HQ().pol=0;
    const prompt=()=>{adOffer(C,opp,{sub:"gaf",opts:[{id:"high"}]},0,"Buy");return G.inbox.at(-1)}`);
  assert.equal(g.run("prompt().opts[0].id"),"ad");
  g.run("C.rev=1;const warning=prompt()");
  assert.equal(g.run("warning.opts.map(o=>o.id).join()"),"high,ad");
  assert.match(g.run("warning.why"),/backlash/);
  g.run("C.rev=0;HQ().pol=1");
  assert.equal(g.run("prompt().opts[0].id"),"high");
  g.run("opp.sc=1");
  assert.equal(g.run("prompt().opts[0].id"),"ad");
});
