"use strict";
const assert=require("node:assert/strict");
const H=require("./ch151-save-helpers.cjs");

async function economyRecord(){
 const profile=await H.freshCtx("economy-record");
 try{
  const page=profile.ctx.pages()[0]||await profile.ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.setViewportSize({width:1280,height:720});
  await page.goto(H.ORIGIN);await H.ready(page);await H.startCareer(page,{...H.CFG,sd:42});
  await page.evaluate(()=>{G.n.q=12;G.n.hist=[[4,1,2,3,4,5],[7,1,3,4,5,6],[11,1,4,5,6,7]];tab="Economy";render()});
  const table=page.locator(".cp-econ .trend-table");
  await table.locator("summary").click();
  for(const [width,height] of [[1280,720],[1440,900]]){
   await page.setViewportSize({width,height});await H.settle(page);
   assert.deepEqual(await table.locator("tbody th").allTextContents(),["Q4 2029","Q4 2028","Q1 2028"]);
   const state=await table.evaluate(el=>{
    const date=el.querySelector("tbody th"),data=el.querySelector("tbody td"),main=document.querySelector(".shell > .main");
    return {left:getComputedStyle(date).textAlign,nowrap:getComputedStyle(data).whiteSpace,
      tableFits:el.scrollWidth<=el.clientWidth+1,mainFits:main.scrollWidth<=main.clientWidth+1};
   });
   assert.deepEqual(state,{left:"left",nowrap:"nowrap",tableFits:true,mainFits:true});
  }
  assert.match(await page.locator(".cp-econ").innerText(),/previous recorded quarter/);
  assert.deepEqual(errors,[]);
 }finally{await profile.ctx.close();await H.removeOwnedProfile(profile.dir)}
}
async function senateRecord(){
 const profile=await H.freshCtx("senate-record");
 try{
  const page=profile.ctx.pages()[0]||await profile.ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(H.ORIGIN);await H.ready(page);await H.startCareer(page,{...H.CFG,sd:42});
  await page.evaluate(()=>{
   const ids=members("USS").map(m=>m.id),q=dt(),b=mkB("Conference record QA",[{t:"tax",k:"inc",d:1}],G.me,h0());
   Object.assign(b,{id:999999,org:"USS",ch:"USS",st:"law",why:"",rc:[{q,ch:"USS",kind:"conference report",y:50,n:50,p:0,nv:0}],rcl:{ch:"USS",kind:"conference report",y:ids.slice(0,50),n:ids.slice(50),p:[],nv:[]},hist:[{q,ch:"USS",ev:"conference vote",t:"Conference report adopted by the U.S. Senate: Yeas 50, Nays 50. The Vice President voted Yea to break the tie."}]});
   G.done.unshift(b);CHVO=pch();CHV="USS";tab="Legislature";
  });
  for(const [width,height] of [[1280,720],[1440,900]])for(const variant of ["A","B"]){
   await page.setViewportSize({width,height});
   await page.evaluate(v=>{window.__LG_FORCE_VARIANT__=v;render()},variant);
   await H.settle(page);
   const division=page.locator(".lgx-division"),note=division.locator(".rollcall-tiebreak");
   await note.scrollIntoViewIfNeeded();
   assert.match(await note.innerText(),/Vice President voted Yea to break the tie/);
   assert.deepEqual(await division.locator(".lgx-vote-total b").allTextContents(),["50","50","0","0"]);
   assert.ok(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().height>24));
   const record=page.locator("details.lgx-record-all");
   await record.locator("summary").first().click();
   const history=record.locator(".lgx-res").filter({hasText:"Conference record QA"}).first().locator("details").first();
   await history.locator("summary").click();
   const partyNote=history.locator(".rollcall-party-note");
   await partyNote.scrollIntoViewIfNeeded();
   assert.match(await partyNote.innerText(),/Affiliations reflect available records, not a historical party snapshot/);
   assert.ok(await partyNote.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().height>24));
  }
  assert.deepEqual(errors,[]);
 }finally{await profile.ctx.close();await H.removeOwnedProfile(profile.dir)}
}
H.runSuite({schema:"republic.desktop-record-accuracy/1",scenarios:{economyRecord,senateRecord}})
 .catch(error=>{console.error(error);process.exitCode=1});
