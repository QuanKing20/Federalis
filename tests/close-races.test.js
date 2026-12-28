"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {newGame}=require("./harness");

function presidential() {
  const g=newGame("OH","R",121);
  g.run(`
    G.run="pres";G.camp=null;ensureCamp();render=()=>{};
    const race=G.camp,meState=cs(race,G.me);
    race.ph="gen";race.nom.R=G.me;race.nom.D=race.hop.D[0];
    race.ind=race.hop.R.find(c=>c!==G.me);
  `);
  return g;
}

test("three-way ad targets compare the buyer against the strongest other ballot line",()=>{
  const g=presidential();
  g.run(`
    const polls={OH:{D:45,R:44,I:11},AZ:{D:30,R:35,I:35},TX:{D:40,R:19,I:41}};
    pollOf=(C,o)=>({estimate:polls[o.st]||{D:65,R:30,I:5}});
    const plan=adTargets(race);
  `);
  assert.equal(g.run("plan(G.me)[0]"),"AZ");
  assert.equal(g.run("plan(race.ind)[0]"),"AZ");
  assert.equal(g.run("plan(race.nom.D)[0]"),"OH");
  g.run("polls.AZ={D:90,R:6,I:4}");
  assert.equal(g.run("plan(G.me)[0]"),"AZ","simultaneous buys see the same snapshot");
  assert.equal(g.run("adTargets(race)(G.me)[0]"),"OH");
});

test("private polling improves the manager's information without sharpening opponents' polls",()=>{
  const g=presidential();
  g.run(`
    const options={st:"OH",dl:G.S.OH.lean,publicPoll:true};
    const before=JSON.stringify(pollOf(race,options).estimate);
    HQ().pol=1;HQ().mgr=1;race.rev=2;
  `);
  assert.ok(g.run("JSON.stringify(pollOf(race,options).estimate)===before"));
  assert.ok(g.run("pollOf(race).moe<pollOf(race,options).moe"));
  assert.ok(g.run("presPoll(race).close.every(([id],i)=>adTargets(race,false)(G.me)[i]===id)"));
});

test("the manager targets the projected battlegrounds and keeps the existing budget split",()=>{
  const g=presidential();
  g.run(`
    G.cash=1000;HQ().mgr=1;
    cs(race,race.nom.D).cash=0;cs(race,race.ind).cash=0;
    const expected=presPoll(race).close.map(x=>x[0]);
    blitz(race);
  `);
  assert.ok(g.run("expected.every(id=>race.sa[id].c0>0)&&Object.keys(race.sa).length===8"));
  assert.ok(g.run("Math.abs(meState.ad*totPop()*2.5-350)<1e-7"));
  assert.ok(g.run("meState.sp===1000&&G.cash===0"));
});

test("the same spend has equal national reach while concentrated ads still help locally",()=>{
  const g=presidential();
  g.run(`
    meState.nid=40;
    const national=buyAds(race,G.me,20,"nat"),nid=meState.nid;
    meState.nid=40;meState.ad=0;
    const small=buyAds(race,G.me,20,"VT"),smallNid=meState.nid;
    meState.nid=40;
    const large=buyAds(race,G.me,20,"CA");
  `);
  assert.ok(g.run("nid===smallNid&&nid===meState.nid&&national===large&&national===small"));
  assert.ok(g.run("race.sa.VT.c0>race.sa.CA.c0&&meState.ad===0"));
});

test("election night ranks actual pluralities and only flags a state that changes the winner",()=>{
  const g=presidential();
  g.run(`
    const result={maj:270,ev:{D:275,R:263,I:0},st:{
      VT:{w:"D",sh:63,V:{D:.411,R:.410,I:.179}},
      AZ:{w:"D",sh:55,V:{D:.471,R:.450,I:.079}},
      CA:{w:"I",sh:50,V:{D:.33,R:.22,I:.45}}
    }};
  `);
  assert.match(g.run("closestResults(result.st)[0]"),/^VT /);
  assert.match(g.run("pivotalState(race,result)"),/7 more electoral votes.*Arizona.*2.1 points/);
  assert.equal(g.run("pivotalState(race,{...result,cont:{}})"),"");
  assert.equal(g.run("pivotalState(race,{...result,ev:{R:240}})"),"");
  assert.equal(g.run("race.ind=G.me;pivotalState(race,{...result,ev:{I:269}})"),"");
});
