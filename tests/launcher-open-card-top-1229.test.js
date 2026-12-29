"use strict";
// A card opened from a list stands with its top clear of the upper bar, never under it.
const test=require("node:test"),assert=require("node:assert/strict");let chromium=null;try{chromium=require("playwright").chromium}catch(e){}
const {openLauncher}=require("./helpers/launcher.js");
test("launcher: an opened story shows its own top, at every size",{skip:chromium?false:"playwright is not installed",timeout:120000},async()=>{
 const l=await openLauncher(),b=await chromium.launch();try{const p=await b.newPage();await p.goto(l.url);await p.waitForFunction(()=>typeof newGame==="function"&&SB.ready);
  await p.evaluate(()=>{newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"citizen",age:44,se:"safe"});G.intro=0;MN.on=0;for(let i=0;i<4;i++)tick();EN=null;QREP=null;G.mm=[];render()});
  for(const[width,height]of[[1440,900],[1280,720],[1138,613]]){await p.setViewportSize({width,height});const ids=await p.evaluate(async()=>{G.mm=[];tab="Stories";render();await new Promise(r=>setTimeout(r,500));return[...document.querySelectorAll("main.view article[data-sid]")].map(e=>e.dataset.sid)});assert.ok(ids.length>1);
   for(const id of ids.slice(0,4)){const r=await p.evaluate(async id=>{sxOpenFile(+id);await new Promise(r=>setTimeout(r,1700));const c=[...document.querySelectorAll("main.view [data-sid]")].find(x=>x.dataset.sid===id&&x.getBoundingClientRect().height);return[c.getBoundingClientRect().top,document.querySelector(".top").getBoundingClientRect().bottom]},id);
    assert.ok(r[0]>=r[1]-1,`${width}x${height} story ${id}: the card starts at ${r[0]}, the bar ends at ${r[1]}`)}}
 }finally{await b.close();await l.close()}});
