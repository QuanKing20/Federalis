"use strict";
// Synthetic, deterministic natural career; no player saves, no state promotion,
// no extra dependencies or network access. The fixture is not part of the
// 1,000-case qualification; it exists for populated desktop screenshot review.
const path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const {Bot}=require("../qa/play/bot"),{STRATEGIES}=require("../qa/play/strategies"),{previewLoader}=require("../qa/play/preview-load");
const {plan:careerPlan}=require("../qa/quality/desktop-campaign.cjs");
const {plan,captureVisualAtlas}=require("./visual-capture.cjs");
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
function fixtures(root){
 const spec=careerPlan("full").find(x=>x.id===208),strategy=STRATEGIES[spec.strategy];
 assert.equal(strategy.controlled,false);
 const bot=new Bot({st:spec.st,pt:spec.pt,sd:spec.sd,start:strategy.start,se:strategy.se||"comp",age:strategy.age},{label:"desktop/"+spec.id,controlled:false,load:previewLoader(root)});
 const results=[];
 for(let i=0;i<40;i++){
  strategy.quarter(bot,i);bot.tick();
  if(bot.q===16||bot.q===40){
   const save=bot.g.run("saveText()"),office=bot.state().off;
   results.push({spec,quarter:bot.q,office,sha256:sha(save),save});
  }
  assert.equal(bot.errors.length,0,"natural fixture strategy error");
  assert.equal(bot.q,i+1,"natural fixture quarter progression");
 }
 assert.deepEqual(results.map(x=>x.quarter),[16,40]);
 assert.deepEqual(results.map(x=>x.office),[-1,2],"natural fixture must exercise both citizen and presidential views");
 return results;
}
// Natural headless play can retain milestone dialogs which a human would
// dismiss. Prepare an exact expected view-only change, never promote a
// player or edit political data. The original save remains separately pinned.
function viewPreparation(save){
 const data=JSON.parse(save),g=data.G;
 assert.ok(g&&Array.isArray(g.mm),"fixture moment queue missing");
 assert.ok(g.intro===0||g.intro===1,"fixture briefing flag invalid");
 const moments=g.mm.map(m=>m.k),briefing=!!g.intro;
 g.mm=[];g.intro=0;
 return {expectedSave:JSON.stringify(data),moments,briefing};
}
// Importing an all-off simulation save into the desktop profile activates the
// existing portrait allocator. Derive the expected bytes independently in the
// headless loader, and prove that only the two intentional new fields differ.
function assertPortraitMigration(raw,migrated){
 const before=JSON.parse(raw),after=JSON.parse(migrated);
 assert.ok(!Object.hasOwn(before.G,"pf75")&&!Object.hasOwn(before.G,"cat102"),"fixture already migrated");
 assert.equal(after.G.cat102,1,"desktop portrait catalog not activated");
 assert.equal(after.G.pf75?.v,1,"desktop portrait allocation missing");
 assert.equal(after.G.pf75.init,1);
 assert.ok(Object.keys(after.G.pf75.m).length>0,"empty desktop portrait map");
 delete after.G.pf75;delete after.G.cat102;
 assert.equal(sha(JSON.stringify(after)),sha(JSON.stringify(before)),"portrait migration changed unrelated career state");
}
function profilePreparation(root,save,query){
 const g=previewLoader(root)();
 g.ctx.location.search=query;
 assert.equal(g.run("loadText(__qaData)",save),true,"independent profile import failed");
 const observed=g.run("({on:p75On(),error:P75.err,stats:pid75Stats()})");
 assert.equal(observed.on,true,"desktop portrait allocator inactive");
 assert.equal(observed.error,null,"desktop portrait allocation failed");
 assert.equal(observed.stats.gaps,0,"desktop portrait allocation gaps");
 const migrated=g.run("saveText()");
 assertPortraitMigration(save,migrated);
 return {migrated,sha256:sha(migrated),migrationFields:["G.pf75","G.cat102"]};
}
async function prepareMatureCareer(page,H,root,{save,...fixture}){
 const preparedFixture={...fixture,rawSha256:fixture.sha256};
 const profile=profilePreparation(root,save,await page.evaluate(()=>location.search));
 const preparation=viewPreparation(profile.migrated);
 Object.assign(preparedFixture,{migratedSha256:profile.sha256,migrationFields:profile.migrationFields,sha256:sha(preparation.expectedSave),dismissedMoments:preparation.moments,briefingDismissed:preparation.briefing});
 const observed=await page.evaluate(text=>{
  if(!loadText(text))throw Error(msg||"could not load natural career fixture");
  MN.on=0;MNU=0;tab="Office";PRO=null;render();
  return {quarter:G.n.q,office:G.off};
 },save);
 assert.deepEqual(observed,{quarter:fixture.quarter,office:fixture.office});
 await H.settle(page);
 const imported=await page.evaluate(()=>saveText());
 assertPortraitMigration(save,imported);
 assert.equal(sha(imported),profile.sha256,"browser portrait migration differs from independent simulation");
 for(const key of preparation.moments){
  assert.equal(await page.evaluate(()=>G.mm[0]?.k),key,"unexpected milestone dialog");
  await page.locator('.mm button[onclick="mmNext()"]').click();
  await H.settle(page);
 }
 assert.equal(await page.evaluate(()=>G.mm.length),0,"milestone queue not dismissed");
 if(preparation.briefing){
  await page.locator('button[aria-label="Close the first-day briefing"]').click();
  await H.settle(page);
 }
 assert.equal(sha(await page.evaluate(()=>saveText())),preparedFixture.sha256,"dialog dismissal changed unrelated career state");
 return preparedFixture;
}
async function captureMatureVisualAtlases(p,H,root,dir,inventory){
 const results=fixtures(root);
 for(const data of results){
  const {save,...fixture}=data;
  const widths=fixture.quarter===16?[[1280,720]]:[[1280,720],[1440,900]];
  const preparedFixture={...fixture,rawSha256:fixture.sha256};
  await captureVisualAtlas(p,H,path.join(dir,"mature-q"+fixture.quarter),inventory,{
   specs:plan(widths,false),fixture:preparedFixture,
   startCareer:async page=>Object.assign(preparedFixture,await prepareMatureCareer(page,H,root,data))
  });
 }
}
module.exports={fixtures,viewPreparation,assertPortraitMigration,profilePreparation,prepareMatureCareer,captureMatureVisualAtlases};
