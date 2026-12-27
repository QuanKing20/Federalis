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
async function captureMatureVisualAtlases(p,H,root,dir,inventory){
 const results=fixtures(root);
 for(const {save,...fixture} of results){
  const widths=fixture.quarter===16?[[1280,720]]:[[1280,720],[1440,900]];
  await captureVisualAtlas(p,H,path.join(dir,"mature-q"+fixture.quarter),inventory,{
   specs:plan(widths,false),fixture,
   startCareer:async page=>{
    const observed=await page.evaluate(text=>{
     if(!loadText(text))throw Error(msg||"could not load natural career fixture");
     MN.on=0;MNU=0;tab="Office";PRO=null;render();
     return {quarter:G.n.q,office:G.off};
    },save);
    assert.deepEqual(observed,{quarter:fixture.quarter,office:fixture.office});
    await H.settle(page);
   }
  });
 }
}
module.exports={fixtures,captureMatureVisualAtlases};
