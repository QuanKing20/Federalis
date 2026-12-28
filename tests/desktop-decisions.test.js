"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {desktop} = require("./support/desktop");

function industry(){
  const g=desktop();
  g.run(`
    G.off=1;
    const slump=sxMake("sec",G.home,{},{k:"mfg",i:1,jobs:6100,aid:0});
    const cashAndJobs=()=>JSON.stringify([sxRes(G.home),h0().ec.ind[1].f,G.pub]);
    const advanceSlump=()=>{G.n.q+=4;STY.sec.step(slump)};
  `);
  return g;
}

for(const choice of ["decline","expire","restored"]){
  test("unfunded sector aid cannot be renewed after "+choice,()=>{
    const {run}=industry();
    if(choice==="decline")run('STY.sec.act(slump,"none")');
    if(choice==="expire")run('STY.sec.auto(slump)');
    if(choice==="restored")run('slump.d.aid=-1;slump.stg=1;slump.pend=1;slump.due=1');
    else run("advanceSlump()");
    const before=run("cashAndJobs()");
    assert.equal(run("sxAskOf(slump)"),null);
    assert.equal(run('STY.sec.act(slump,"ext")'),false);
    assert.equal(run("cashAndJobs()"),before);
    run("G.n.q+=7;STY.sec.step(slump)");
    assert.equal(run("slump.open"),0);
  });
}

for(const [choice,price] of [["tax",61],["train",37]]){
  test(choice+" assistance shows and charges the same rounded amount on renewal",()=>{
    const {run}=industry();
    run(`const before=sxRes(G.home);STY.sec.act(slump,"${choice}");advanceSlump()`);
    assert.equal(Math.round(run("before-sxRes(G.home)")),price);
    assert.ok(run("sxAskOf(slump).opts[0].l.includes(sxM("+price+"))"));
    run('STY.sec.act(slump,"ext")');
    assert.equal(Math.round(run("before-sxRes(G.home)")),2*price);
    assert.equal(run("slump.open"),0);
    const after=run("cashAndJobs()");
    assert.equal(run('STY.sec.act(slump,"ext")'),false);
    assert.equal(run("cashAndJobs()"),after);
  });
}

test("a thin reserve cannot be overdrawn by rounding a retraining bill up",()=>{
  const {run}=industry();
  run("h0().res=36.7/h0().pop");
  assert.ok(run('sxAskOf(slump).opts.find(o=>o.id==="train").lock'));
  const before=run("cashAndJobs()");
  assert.equal(run('STY.sec.act(slump,"train")'),false);
  assert.equal(run("cashAndJobs()"),before);
});

test("governor calls follow succession without rewriting the original cast",()=>{
  const {run}=desktop();
  run(`
    const previousGovernor=sxGov("NY"),successor=sxGov("PA");
    const crisis=sxMake("sec","NY",{g:{k:"p",id:previousGovernor.id}},{k:"mfg"});
    previousGovernor.out={how:"died",q:0};successor.now="Governor of NY";
    G.sx.gv.NY=successor.id;
    const oldHistory=JSON.stringify(previousGovernor);
    G.cap=2;sxOther(crisis.id,"call");
  `);
  assert.equal(run("G.cap"),1);
  assert.equal(run("JSON.stringify(previousGovernor)"),run("oldHistory"));
  assert.equal(run("crisis.cast.g.id"),run("previousGovernor.id"));
  assert.ok(run("crisis.log.at(-1).t.includes(successor.nm)"));
});

test("a vacant governor's office cannot take a call or consume a slot",()=>{
  const {run}=desktop();
  run(`const govStory=sxMake("sec","NY",{g:{id:sxGov("NY").id}},{k:"mfg"});
    sxGov("NY").gz=1;G.cap=2;sxOther(govStory.id,"call")`);
  assert.equal(run("G.cap"),2);
  assert.equal(run("govStory.act.length"),0);
  assert.equal(run("sxOtherGov(govStory)"),null);
});

test("only the president gets personal approval changes for authorizing or extending deployments",()=>{
  const {run}=desktop();
  run(`
    const mission=sxMake("frc",G.home,{},{dq:0,wp:1,sev:1,c:1,seek:1});
    G.n.q=2;
    const countForeign=()=>G.pub.filter(x=>x.k==="foreign").length;
    const initialReadiness=frInit().rd;
    for(const off of [-1,0,1,3,4,5]){G.off=off;mission.d.wp=1;wpStep(mission);wpAuthorize(mission)}
  `);
  assert.equal(run("countForeign()"),0);
  assert.ok(run("frInit().rd<initialReadiness"));
  run("G.off=2;mission.d.wp=1;wpStep(mission);wpAuthorize(mission)");
  assert.equal(run("countForeign()"),2);
});

test("only a working manager improves other field programs, regardless of order",()=>{
  const {run}=desktop({start:"organizer"});
  run(`
    const programOutput=(state,first)=>{
      const team=crewS(),manager=crewMk("vet","press"),worker=crewMk("fri","fund");
      worker.sk=.83;worker.m.birthYear=1990;manager.m.birthYear=state==="retired"?1952:1985;
      manager.rest=state==="rest"?1:0;
      manager.fat=state==="exhausted"?6.25:state==="tired"?6.24:0;
      if(state==="deceased")manager.m.out={how:"died",q:0};
      team.ld=state==="missing"?[worker]:first?[manager,worker]:[worker,manager];
      team.cm=state==="none"?0:manager.m.id;
      let amount;const before=crewYield;
      crewYield=(l,f)=>{if(l===worker)amount=f;return "Test"};
      try{crewQuarter()}finally{crewYield=before}
      return amount
    };
    const solo=programOutput("none",false);
  `);
  assert.ok(run("solo>0"));
  for(const first of [true,false]){
    for(const state of ["missing","retired","rest","exhausted","deceased"]){
      assert.equal(run(`programOutput("${state}",${first})`),run("solo"),state);
    }
    for(const state of ["active","tired"]){
      assert.equal(run(`programOutput("${state}",${first})`),run("solo*1.15"));
    }
  }
});

function forum(){
  const g=desktop({start:"citizen"});
  g.run(`
    G.cash=100;G.me.gr.sig=5000;setRun("seat");
    const race=G.camp;
    race.nom.D=G.me;race.nom.R=race.hop.R[0];race.ph="gen";
    const debate=STY.gre.mk(),opponent=who(debate.d.oid);
    const forumState=()=>JSON.stringify([R,race.cs[0],G.me.fav,G.me.nid,opponent,debate.open]);
  `);
  return g;
}

for(const [scenario,change] of [
  ["died",'opponent.out={how:"died",q:0}'],
  ["left the ballot","race.nom.R=null"],
  ["missing","debate.d.oid=9999999"],
  ["self","debate.d.oid=G.me.id"]
]){
  test("candidate forum cannot target an invalid opponent ("+scenario+")",()=>{
    const {run}=forum();
    run(change);
    const before=run("forumState()");
    assert.ok(run('STY.gre.ask(debate).opts.find(o=>o.id==="hit").lock'));
    assert.equal(run('STY.gre.act(debate,"hit")'),false);
    assert.equal(run("forumState()"),before);
    assert.ok(run('STY.gre.act(debate,"pos")'));
  });
}
test("candidate forum still allows a challenge to a live rival",()=>{
  const {run}=forum();
  assert.ok(!run('STY.gre.ask(debate).opts.find(o=>o.id==="hit").lock'));
  assert.ok(run('STY.gre.act(debate,"hit")'));
  assert.equal(run("debate.open"),0);
});

test("letting renewal lapse closes the offer even on the next quarter's story scan",()=>{
  const {run}=industry();
  run(`
    STY.sec.act(slump,"train");advanceSlump();sxAsk(slump);
    const renewal=G.inbox.find(it=>it.sid===slump.id&&it.k==="sx");
    const priorReserves=sxRes(G.home);
    G.n.q=renewal.due;expireInbox();
    G.n.q++;sxAsk(slump);inboxAct(renewal.id,"ext");
  `);
  assert.equal(run("renewal.st"),"expired");
  assert.match(run("renewal.res"),/ended on schedule/);
  assert.equal(run("slump.open"),0);
  assert.equal(run("openI().some(it=>it.sid===slump.id&&it.k==='sx')"),false);
  assert.equal(run("sxRes(G.home)"),run("priorReserves"));
});

test("exhausted volunteers cannot answer the press or be sent to a neighborhood meeting",()=>{
  const {run}=desktop({start:"organizer"});
  run(`
    const fieldTeam=crewS(),press=crewMk("fri","press"),alternate=crewMk("fri","door");
    press.fat=7;fieldTeam.ld=[press];fieldTeam.riv={m:alternate.m,str:3};
    const pressFile={d:{kd:"forum"}},meetingFile={d:{kd:"fight",pk:"edu"}};
    const button=(s,id)=>crewAsk(s).opts.find(o=>o.id===id);
    const oldStrength=fieldTeam.riv.str;
  `);
  assert.ok(run('button(pressFile,"pr").lock'));
  assert.ok(run('button(meetingFile,"send").lock'));
  assert.equal(run('crewAct(pressFile,"pr")'),false);
  assert.equal(run('crewAct(meetingFile,"send")'),false);
  assert.equal(run("fieldTeam.riv.str"),run("oldStrength"));
  run("fieldTeam.ld.push(alternate)");
  assert.equal(run('button(meetingFile,"send").l'),"Send "+run("alternate.m.nm"));
  run("press.fat=0");
  assert.ok(!run('button(pressFile,"pr").lock'));
});
