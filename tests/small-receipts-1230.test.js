"use strict";
// Found by playing ten quarters after a lost election, 2026-12-30.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
test("a group writes one letter at a time, and another group may still write", () => {
  const g = newGame("OH", "D", 5); g.run('render=function(){};G.inbox=[];ecnPost("Manufacturing","lab","lay",1,"Workers are laid off.");ecnPost("Hospitality","lab","lay",2,"Workers are laid off.")');
  assert.equal(g.run('G.inbox.filter(i=>i.k=="ecn").length'), 1); g.run('ecnPost("Construction","rea","lay",3,"Builders are laid off.")'); assert.equal(g.run('G.inbox.filter(i=>i.k=="ecn").length'), 2);
  g.run('inboxAct(G.inbox.find(i=>i.g=="lab").id,"ign");ecnPost("Hospitality","lab","lay",2,"Workers are laid off.")'); assert.equal(g.run('G.inbox.filter(i=>i.k=="ecn"&&i.g=="lab").length'), 2, "once answered, the group may write again");
});
test("a letter that only informs is not answered as if it were a debate", () => {
  const g = newGame("OH", "D", 5); g.run('render=function(){};G.inbox=[];for(const key of ["open2030","deb7"])post("camp",{key,sub:"info",t:"T",body:"B",opts:[{id:"ok",l:"Noted"}]});G.inbox.slice().forEach(i=>inboxAct(i.id,"ok"))');
  assert.equal(g.run('G.inbox.find(i=>i.key=="open2030").res'), "Noted."); assert.match(g.run('G.inbox.find(i=>i.key=="deb7").res'), /^Noted\. The exchange/);
});
test("staying out of a story is told as a choice, not as the button's name again", () => {
  const g = newGame("OH", "D", 5); g.run('render=function(){};G.off=-1;syncSeat();G.n.q=8;G.inbox=[];STY.spe.mk();');
  const r = g.run('(()=>{const s=G.sx.st.find(x=>x.k=="spe");for(let i=0;i<3&&!G.inbox.some(i=>i.sid==s.id||/Special election/.test(i.t));i++)tick(1);const it=G.inbox.find(i=>/Special election/.test(i.t)&&i.st=="open");if(!it)return"no card";inboxAct(it.id,"ign");return it.res})()');
  assert.equal(r, "You chose “Stay out of it.”");
});
