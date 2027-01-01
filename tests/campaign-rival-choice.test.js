"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {newGame}=require("./desktop-hourly-harness.js");

for(const leader of ["D","R"])test("independent targets the leading "+leader+" nominee in the same Ohio race",()=>{
  const {run}=newGame("OH","D",311);
  run(`for(let i=0;i<4;i++){G.inbox=[];tick(1)}
    G.inbox=[];globalThis.race=G.camp;
    race.depth=0;
    race.ind={...G.leg[3],p:"I"};
    race.cs[race.ind.id]={...race.cs[G.me.id],nid:1,cash:80,gnd:0,fav:0};
    race.cs[race.nom.R.id].cash=0; race.cs[race.nom.${leader==="D"?"R":"D"}.id].fav=-30;
    race.cs[race.nom.${leader}.id].fav=50`);
  const other=leader==="D"?"R":"D";
  assert.equal(run("race.ph"),"gen");
  assert.ok(run(`shareOf(race,{poll:1}).V.${leader}>0.5`));
  const fav=p=>run(`race.cs[race.nom.${p}.id].fav`);
  const before=fav(other);
  run("aiAct(race,.3)");
  assert.equal(run("race.cs[race.ind.id].st"),"attack");
  assert.ok(fav(leader)<50);
  assert.equal(fav(other),before);
});

test("opponent choice respects ties, two-party races and a leading independent",()=>{
  const {run}=newGame("OH","D",311);
  const targets=run(`(()=>{
    const D={p:"D"},R={p:"R"},I={p:"I"},C={nom:{D,R},ind:I};
    const target=(c,V)=>campaignAttackTarget(C,c,{V})?.p||null;
    const tied={D:.45,R:.45,I:.10},ahead={D:.30,R:.25,I:.45};
    const result=[target(I,tied),target(D,ahead),target(R,ahead)];
    C.ind=null;
    return JSON.stringify([...result,target(D),target(R)]);
  })()`);
  assert.deepEqual(JSON.parse(targets),[null,"I","I","R","D"]);
});
