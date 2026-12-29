"use strict";
// Four faults the reviewer saw on screen: the wrong state under a news story, job titles half in small letters, a primary with no rivals, a covered title on Press.
const test=require("node:test"),assert=require("node:assert/strict"),load=require("../tools/qa/play/preview-load").previewLoader();let chromium=null;try{chromium=require("playwright").chromium}catch(e){}
const start=o=>{const g=load();g.run(`render=()=>{};newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"${o||"office"}",age:44,se:"safe"});G.intro=0;MN.on=0;tick(1)`);return g};
test("job titles keep their capitals, common words do not",()=>{const g=start();const s=r=>g.run(`relLine(Object.assign({},members("SH")[3],{nm:"Ana Ruiz"}),${JSON.stringify(r)})`);
 assert.match(s("Secretary of Transportation"),/Ana Ruiz: Secretary of Transportation/);assert.match(s("Attorney General"),/Ana Ruiz: Attorney General/);assert.match(s("Neighborhood organizer"),/Ana Ruiz: neighborhood organizer/);});
test("a primary with nobody else in it reads as settled on every screen",()=>{const g=start();g.run("globalThis.CC={k:'seat',hop:{D:[{}],R:[{}]}}");assert.equal(g.run("nomSure(CC)"),true);assert.equal(g.run("CC.hop.D.push({}),nomSure(CC)"),false);assert.equal(g.run("nomSure({k:'pres',hop:{D:[{}]}})"),false);
 for(const f of ["hq.js","raceview.js"])for(const l of require("fs").readFileSync(__dirname+"/../desktop-preview/src/"+f,"utf8").split("\n"))if(/"Win the nomination"/.test(l))assert.match(l,/nomSure\(/,f);});
test("launcher: the state under a story is the one the headline names, and the Press title is clear of the tabs",{skip:chromium?false:"playwright is not installed",timeout:90000},async()=>{const {openLauncher}=require("./helpers/launcher.js"),l=await openLauncher(),b=await chromium.launch();
 try{const p=await b.newPage({viewport:{width:778,height:745}});await p.goto(l.url);await p.waitForFunction(()=>typeof newGame==="function"&&SB.ready);await p.evaluate(()=>{newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"citizen",age:44,se:"safe"});G.intro=0;MN.on=0;tick();tick();EN=null;QREP=null;G.mm=[];tab="News";render()});await p.waitForTimeout(600);
  const of=(h,t)=>p.evaluate(([h,t])=>newsState([h],[t]),[h,t]);
  assert.equal(await of("Harbor Hospitality picks Texas","It weighed Delaware and Texas for the plant."),"TX");assert.equal(await of("Treaty ally asks for American forces","Officials in Washington are split."),null);
  assert.equal(await of("2030 census moves House seats","North Carolina and Texas gain; Ohio loses one."),null);assert.equal(await of("Six governors are voted out","Rhode Island and Maine change hands."),null);
  assert.equal(await of("Atlas Hospitality leaves Illinois for Texas",""),null);assert.equal(await of("West Virginia raises pay",""),"WV");assert.equal(await of("Arkansas opens a mine",""),"AR");assert.equal(await of("Plant to close","The plant in Kansas employs 900."),"KS");
  const [t,n]=await p.evaluate(()=>{const h=[...document.querySelectorAll("h1,h2")].find(e=>/Newspapers and polls/.test(e.textContent)),r=document.createRange();r.selectNodeContents(h);return[r.getBoundingClientRect(),document.querySelector(".mp-nav").getBoundingClientRect()].map(r=>({l:r.left,r:r.right,t:r.top,b:r.bottom}))});
  assert.ok(t.b<=n.t+1||t.r<=n.l,"the title ends at "+t.b+", the tabs start at "+n.t);
 }finally{await b.close();await l.close()}});
