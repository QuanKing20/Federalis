"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
test("groups can object to their sponsor without asking for a pledge",()=>{
  const g=load();
  g.run(`render=()=>{};newGame({st:"OH",pt:"D",sd:338,nm:"Dana Ford",start:"office",age:40,se:"comp"});
   G.intro=0;G.mm=[];G.inbox=[];G.bills=[];G.dl=[];
   const b1=mkB("Wages",parse("Raise the minimum wage by $3.",h0()).P,{id:0,p:G.me.p},h0(),G.bid++);
   fileBill(b1,"SH",false);b1.st="calendar";b1.ver.SH=b1.p;
   const oldRnd=rnd;rnd=()=>.1;try{genGrp()}finally{rnd=oldRnd}
   globalThis.letter=G.inbox.find(x=>x.k==="grp"&&x.bill===b1.id)`);
  assert.equal(g.run("letter.side"),-1);
  assert.match(g.run("letter.body"),/It is your bill/);
  assert.equal(g.run("letter.opts.map(o=>o.id).join()"),"hear,ign");
  g.run('inboxAct(letter.id,"pledge")');
  assert.equal(g.run('G.dl.length'),0);
  assert.equal(g.run('letter.st'),"open");
  const initial=g.run('G.grp[letter.g].rel');
  g.run('inboxAct(letter.id,"hear")');
  assert.equal(g.run('G.grp[letter.g].rel'),initial+1);
  assert.equal(g.run('G.dl.length'),0);
});
