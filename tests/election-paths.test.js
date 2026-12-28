"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./harness");

function contest(party="D",k="pres",independent=false) {
  const g=newGame("OH",party,42);
  g.run(`
    render=()=>{};G.run="${k}";G.camp=null;
    if(${independent})G.me.aff="I";
    ensureCamp();
    const race=G.camp,player=cs(race,G.me);
  `);
  return g;
}

test("preparation gives at most 0.6 primary points and does not change general polling directly",()=>{
  const g=contest();
  g.run(`
    const prepPrimaryScore=()=>pScore(race,G.me,G.me.p),before=prepPrimaryScore();
    const general=()=>shareOf(race,{poll:1}).sh;
    race.nom.D=G.me;const initial=general();G.cap=5;
    prepDebate();prepDebate();prepDebate()
  `);
  assert.ok(g.run("Math.abs(prepPrimaryScore()-before-.6)<1e-9"));
  assert.ok(g.run("player.prep===2&&G.cap===3&&general()===initial"));
});

test("a contested primary distributes publicity by vote share and only round winners get momentum",()=>{
  const g=contest();
  g.run(`
    const candidates=race.hop.D;
    for(const c of candidates)cs(race,c).nid=20;
    primStage(race);
    const rounds=race.prim.D.rounds;
    const dropped=candidates.find(c=>c.id===rounds[0].drop[0]);
    const first=rounds[0].res.find(r=>r.id===dropped.id);
  `);
  assert.ok(g.run("Math.abs(cs(race,dropped).nid-20-6*first.sh/100)<1e-9"));
  assert.ok(g.run("!cs(race,dropped).momentum&&cs(race,race.nom.D).momentum>0"));
});

for(const party of ["D","R"]) {
  test(party+" primary defector keeps targeted advertising on the independent line",()=>{
    const g=contest(party);
    g.run(`
      const rival=race.hop[G.me.p].find(c=>c!==G.me);
      player.nid=50;player.fav=-50;player.gnd=0;
      cs(race,rival).end=20;
      buyAds(race,G.me,UNT("pres","OH"),"OH");
      primResolve(race);
    `);
    assert.equal(g.run("race.out"),"primary");
    g.run(`
      G.cash=1e5;race.hist=[[0,70]];
      campAct({sub:"ind"},"yes");
      const poll=()=>shareOf(race,{st:"OH",poll:1});
      const stock=race.sa.OH,withAd=poll();
      race.sa.OH={};const without=poll();race.sa.OH=stock;
    `);
    assert.ok(g.run("race.ind===G.me&&race.hist.length===0"));
    assert.ok(g.run("withAd.V.I>without.V.I&&withAd.sh===without.sh"));
    assert.ok(g.run("rivals(race).length===2&&!withAd.P.some(x=>x[0]==='Experience')"));
    g.run("decayStock(race)");
    assert.ok(g.run("poll().V.I>without.V.I&&poll().V.I<withAd.V.I"));
  });

  test(party+" caucus independent sees their own record, debate and poll",()=>{
    const g=contest(party,"seat",true);
    g.run(`
      primStage(race);player.nid=75;player.gnd=50;
      const poll=()=>shareOf(race,{poll:1}),before=poll();
      G.yrs=10;player.fav+=10;player.end=1;const improved=poll();
      const seed=R;debateRun(race);const first=player.deb;
      R=seed;player.prep=2;debateRun(race);
    `);
    assert.ok(g.run("improved.V.I>before.V.I&&before.sh===improved.sh"));
    assert.ok(g.run("player.deb>first"));
    assert.ok(g.run("vE().includes(shN(pollOf(race).estimate.I))"));
    assert.match(g.run("vE()"),/Independent campaign/);
  });
}

test("independent presidential projection uses state pluralities and excludes the caucus party's wins",()=>{
  const g=contest("D","pres",true);
  g.run(`
    primStage(race);
    pollOf=(_,o)=>({estimate:o.st==="OH"?{D:31,R:33,I:36}:{D:55,R:40,I:5}});
    const projection=presPoll(race)
  `);
  assert.ok(g.run("projection.ev===ev(G.S.OH)&&projection.tossups===projection.ev"));
  assert.equal(g.run("projection.close[0][1]"),36);
  assert.ok(g.run("projection.nat>5&&projection.nat<36"));
});

test("primary guidance follows the current deficit and disappears on the independent line",()=>{
  const g=contest();
  g.run(`
    const rival=race.hop.D.find(c=>c!==G.me);
    player.nid=4;cs(race,rival).end=3;cs(race,rival).nid=95;
  `);
  assert.match(g.run("vE()"),/You trail .*Prepare for the debate/);
  g.run("player.prep=2");
  assert.match(g.run("vE()"),/Seek endorsements/);
  const other=contest("R","pres",true);
  assert.doesNotMatch(other.run("vE()"),/You trail|Your own standing in the primary/);
});

test("legacy party advertising and new targeted buys coexist and decay together",()=>{
  const g=contest();
  g.run(`
    race.sa.OH={D:3,R:4,I:0};
    buyAds(race,G.me,UNT("pres","OH"),"OH");
    const other=race.hop.D.find(c=>c!==G.me);
  `);
  assert.equal(g.run('stateAds(race.sa.OH,G.me,"D")'),4);
  assert.equal(g.run('stateAds(race.sa.OH,other,"D")'),3);
  g.run("decayStock(race)");
  assert.equal(g.run('stateAds(race.sa.OH,G.me,"D")'),2);
});

test("all three poll estimates remain bounded and sum to 100",()=>{
  const g=contest("D","pres",true);
  assert.ok(g.run(`Object.keys(G.S).every(st=>{
    const p=pollOf(race,{st,dl:G.S[st].lean}).estimate;
    return Object.values(p).every(n=>n>=0&&n<=100)&&Math.abs(p.D+p.R+p.I-100)<1e-9;
  })`));
});
