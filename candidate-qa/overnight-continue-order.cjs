"use strict";
// Real desktop controls in disposable storage. Change only the browser clock.
const assert=require("node:assert/strict"),path=require("node:path");
const {chromium}=require("playwright"),{start}=require("../desktop-preview/tools/runtime-profile/launch.cjs");
const wizard={"actions": [["click", "button[onclick=\"mnNew()\"]"], ["click", "button[data-g=\"pid\"][data-v=\"unique05\"]"], ["click", "#wnext"], ["fill", "#ng-nm", "Explorer North"], ["fill", "#ng-age", "40"], ["click", "#wnext"], ["click", "#wnext"], ["click", "#wnext"], ["click", "button[data-g=\"start\"][data-v=\"office\"]"], ["select", "#ng-st", "OH"], ["click", "#wnext"], ["fill", "#ng-sd", "173"], ["click", "#wnext"]], "config": {"home": "OH", "off": 0, "name": "Explorer North", "age": 40, "pid": "unique05", "q": 0}};
const idle=p=>p.waitForFunction(()=>SB.ready&&!SB.pending&&!SB.busy);
async function saveManual(p,slot){
 await p.getByRole("button",{name:"Main menu",exact:true}).click();
 await p.waitForFunction(()=>MN.on);
 await p.getByRole("button",{name:/^(Save & load|Save game)/}).first().click();
 const expected=await p.evaluate(()=>saveText());
 await p.locator("button[onclick=\"sv('"+slot+"')\"]").click();
 await idle(p);
 const stored=await p.evaluate(async key=>(await SB.store.read(key))?.text,slot);
 assert.equal(stored===expected,true,"manual record must match the state at the Save click");
 await p.keyboard.press("Escape");
 await p.waitForFunction(()=>!MN.on);
 return expected;
}
async function resume(p){
 await p.reload();
 await idle(p);
 const selected=await p.evaluate(()=>bestSlot()[0]);
 await p.getByRole("button",{name:/^Continue/}).first().click();
 await idle(p);
 return {selected,q:await p.evaluate(()=>G.n.q)};
}
async function exercise(browser,game,rollback){
 const ctx=await browser.newContext({viewport:{width:1440,height:900}});
 try{
  const errors=[];
  ctx.on("weberror",e=>errors.push(e.error().message));
  const p=await ctx.newPage();
  p.setDefaultTimeout(8000);
  const t=Date.parse("2026-12-19T14:00:00Z"),earlier=t-3600000;
  await p.clock.setFixedTime(new Date(t));
  await p.goto(game.origin+"/");
  await idle(p);
  assert.equal(await p.evaluate(()=>saveWorkerEnabled()),!rollback);
  for(const [action,selector,value] of wizard.actions){
   const l=p.locator(selector);
   if(action==="click")await l.click();
   else if(action==="fill")await l.fill(value);
   else if(action==="select")await l.selectOption(value);
   else throw Error(action);
  }
  await idle(p);
  await p.waitForFunction(()=>G?.n?.q===0&&!MN.on);
  const q0=await saveManual(p,"1");
  assert.equal(JSON.parse(q0).G.n.q,0);
  await p.clock.setFixedTime(new Date(earlier));
  await p.locator('button[onclick="nq(1)"]').click();
  await idle(p);
  const q1=await p.evaluate(()=>saveText());
  assert.notEqual(q0,q1);
  assert.deepEqual(await p.evaluate(()=>[SB.metas[1].ts,SB.metas.A.ts]),[t,earlier]);
  assert.deepEqual(await resume(p),{selected:"A",q:1});
  assert.equal(await p.evaluate(()=>saveText())===q1,true);
  // A manual save at the identical time must now outrank autosave.
  assert.equal(await saveManual(p,"2")===q1,true,"tied manual record must be the exact Q1 state");
  assert.deepEqual(await p.evaluate(()=>[SB.metas.A.ts,SB.metas[2].ts]),[earlier,earlier]);
  assert.deepEqual(await resume(p),{selected:"2",q:1});
  assert.equal(await p.evaluate(()=>saveText())===q1,true);
  assert.equal(await p.evaluate(async()=> (await SB.store.read("1")).text)===q0,true,"slot 1 must still match the exact original Q0 write");
  assert.deepEqual(errors,[]);
  console.log(rollback?"Rollback":"Worker","clock correction and tie restored latest slot, original Q0 preserved");
 }finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.FEDERALIS_BROWSER||process.env.CHROMIUM_EXECUTABLE});
 try{
  for(const rollback of [false,true]){
   const game=start(path.resolve(__dirname,"../desktop-preview"),{desktop:true,testPort:47861,ui:!rollback,worker:!rollback});
   await game.listen();
   try{await exercise(browser,game,rollback)}
   finally{await new Promise(done=>game.server.close(done))}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
