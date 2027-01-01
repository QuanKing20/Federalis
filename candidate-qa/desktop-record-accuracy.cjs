"use strict";
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const root=require("node:path").resolve(__dirname,"../desktop-preview");
const app=require(root+"/tools/runtime-profile/launch.cjs").start(root,{desktop:true,testPort:49393});
async function settle(page){
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
}
async function setup(page){
 await page.goto(app.url);
 await page.waitForFunction(()=>typeof newGame==="function" && SB.ready);
 await page.evaluate(()=>{
  newGame({st:"OH",pt:"D",sd:42,se:"comp",nm:"Record QA",start:"office",pri:["edu","hlt"]});
  MN.on=0;G.intro=0;PRO=null;render();
 });
}
async function economyRecord(browser){
 const ctx=await browser.newContext();
 try{
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.setViewportSize({width:1280,height:720});
  await setup(page);
  await page.evaluate(()=>{G.n.q=12;G.n.hist=[[4,1,2,3,4,5],[7,1,3,4,5,6],[11,1,4,5,6,7]];tab="Economy";render()});
  const table=page.locator(".cp-econ .trend-table");
  await table.locator("summary").click();
  for(const [width,height] of [[1280,720],[1440,900]]){
   await page.setViewportSize({width,height});await settle(page);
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
 }finally{await ctx.close()}
}
async function senateRecord(browser){
 const ctx=await browser.newContext();
 try{
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await setup(page);
  await page.evaluate(()=>{
   const ids=members("USS").map(m=>m.id),q=dt(),b=mkB("Conference record QA",[{t:"tax",k:"inc",d:1}],G.me,h0());
   Object.assign(b,{id:999999,org:"USS",ch:"USS",st:"law",why:"",rc:[{q,ch:"USS",kind:"conference report",y:50,n:50,p:0,nv:0}],rcl:{ch:"USS",kind:"conference report",y:ids.slice(0,50),n:ids.slice(50),p:[],nv:[]},hist:[{q,ch:"USS",ev:"conference vote",t:"Conference report adopted by the U.S. Senate: Yeas 50, Nays 50. The Vice President voted Yea to break the tie."}]});
   G.done.unshift(b);CHVO=pch();CHV="USS";tab="Legislature";
  });
  for(const [width,height] of [[1280,720],[1440,900]])for(const variant of ["A","B"]){
   await page.setViewportSize({width,height});
   await page.evaluate(v=>{window.__LG_FORCE_VARIANT__=v;render()},variant);
   await settle(page);
   const division=page.locator(".lgx-division"),note=division.locator(".rollcall-tiebreak");
   await note.scrollIntoViewIfNeeded();
   assert.match(await note.innerText(),/Vice President voted Yea to break the tie/);
   assert.deepEqual(await division.locator(".lgx-vote-total b").allTextContents(),["50","50","0","0"]);
   assert.ok(await note.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().height>24));
  }
  assert.deepEqual(errors,[]);
 }finally{await ctx.close()}
}
(async()=>{
 await app.listen();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.FEDERALIS_BROWSER||undefined});
  await economyRecord(browser);
  console.log("PASS economy record at two sizes");
  await senateRecord(browser);
  console.log("PASS Senate record at two sizes and both layouts");
 }finally{
  if(browser)await browser.close();
  app.server.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1});
