"use strict";
const {test}=require("node:test"), assert=require("node:assert/strict"),path=require("node:path");
const {chromium}=require("playwright");
test("Campaign reactions track actual changes only and respect manual mode", {timeout:120000},async t=>{
 const browser=await chromium.launch();
 t.after(()=>browser.close());
 const p=await browser.newPage();
 await p.evaluate(()=>{
  window.ST={music:1,musicVolume:55,soundtrack:"auto"};
  window.MN={on:0};window.tab="Elections";
  window.grSigNeed=()=>80;
  window.G={me:{nm:"Casey",p:"D",gr:{sig:33}},n:{q:2},run:"none"};
  window.played=[];
  const start=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(time){
    played.push(Math.round(69+12*Math.log2(this.frequency.value/440)));
    return start.call(this,time);
  };
 });
 await p.addScriptTag({path:path.resolve(__dirname,"../../desktop-preview/src/score.js")});
 await p.keyboard.press("Shift");
 const result=await p.evaluate(()=>{
  const collect=()=>{
    played.length=0;
    const before=JSON.stringify(G);
    syncScore();
    if(before!==JSON.stringify(G))throw Error("score mutated save");
    const notes=played.slice();
    played.length=0;syncScore();
    if(played.length)throw Error("duplicate response");
    return notes;
  };
  const log={};
  G.me.gr.sig=79;log.short=collect();
  G.me.gr.sig=81;log.petition=collect();
  G.me.gr.sig=82;log.extra=collect();
  const camp=k=>({k,fl:0,ph:"prim",nom:{},yr:2028});
  G.camp=camp("seat");G.run="seat";log.unfiled=collect();
  G.camp.fl=1;log.file=collect();
  G.camp=camp("uss");G.camp.fl=1;G.run="uss";log.switchRace=collect();
  G.camp.nom.D=G.me;G.camp.ph="gen";log.nominate=collect();
  G.camp=camp("seat");G.run="seat";G.camp.fl=1;collect();
  G.camp.out="primary";G.camp.ph="gen";log.concede=collect();
  G.camp=camp("seat");G.camp.fl=1;collect();
  G.run="none";G.camp=null;log.withdraw=collect();
  G.me.nr={missed:1,q:3};log.deadline=collect();
  ST.soundtrack="canvass";syncScore();
  G.camp=camp("uss");G.camp.fl=1;log.manual=collect();
  ST.soundtrack="auto";log.resume=collect();
  G={...G,camp:{...G.camp,ph:"gen",nom:{D:G.me}}};log.reload=collect();
  return log;
 });
 for(const key of ["short","extra","unfiled","manual","resume","reload"])assert.deepEqual(result[key],[],key);
 const cues=["petition","file","switchRace","nominate","concede","withdraw","deadline"];
 assert.deepEqual(cues.map(k=>result[k].length),[10,11,12,12,10,9,11]);
 assert.equal(new Set(cues.map(k=>JSON.stringify(result[k]))).size,7);
});
