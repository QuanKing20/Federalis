"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const root = require("node:path").resolve(process.argv[2]);
const { start } = require(root + "/tools/runtime-profile/launch.cjs");
const queries = ["vote","veto","campaign","filing","budget","ballot access","polls","term limits","filing deadline","approval","save","amendment","election night"];
async function inspect(p, width) {
  await p.waitForFunction(() => SB.ready);
  await p.evaluate(w => {
    newGame({st:"OH",sd:1219,pt:"D",nm:"Test"});
    if (w <= 1440) { stSet("sc",150,true); stSet("ts",140,true); }
    G.intro=0; render();
  }, width);
  await p.keyboard.press("h");
  const box=p.locator("#gq"), list=p.locator("#gl");
  await box.waitFor();
  const before=await p.evaluate(()=>saveText());
  for (const q of queries) {
    await box.fill(q);
    const first=await list.locator(".gi").first().getAttribute("data-id");
    await box.press("Enter");
    assert.equal(await p.evaluate(()=>GCUR), first, q);
    assert.equal(await p.evaluate(()=>document.activeElement.id),"gq");
  }
  assert(await p.locator(".drawer.gdw").evaluate(e=>e.getBoundingClientRect().left>=-1 && e.getBoundingClientRect().right<=innerWidth+1));
  assert(await list.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  for(const [q,target] of [["save","faq"],["vote","proc-count"],["filing   deadline","cit-ballot"],["ballot-access","cit-ballot"],["election night","campaign"]]){
    await box.fill(q);
    await box.press("Enter");
    assert.equal(await p.evaluate(()=>GCUR),target,q);
    if(q==="save") assert.equal(await p.locator("#gb details[open]").filter({hasText:"How do I save?"}).count(),1);
  }
  await box.fill("a");
  await list.evaluate(e=>e.scrollTop=800);
  await box.fill("budget");
  assert.equal(await list.evaluate(e=>e.scrollTop),0);
  await list.locator(".gi").nth(1).click();
  assert.equal(await list.locator(".gi.on").getAttribute("data-id"),await p.evaluate(()=>GCUR));
  await box.fill("<img src=x onerror=alert(1)>");
  assert.equal(await list.locator("img").count(),0);
  assert(await list.locator("[role=status]").isVisible());
  await box.fill("");
  assert.equal(await list.locator(".gcd").count(),await p.evaluate(()=>GCAT.length));
  assert.equal(await p.evaluate(()=>saveText()),before);
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.FEDERALIS_BROWSER || process.env.CHROMIUM_EXECUTABLE});
  try {
    for(const rollback of [false,true]){
      const game=start(root,{desktop:true,testPort:49398,ui:!rollback,worker:!rollback});
      await game.listen();
      try {
        for (const [width,height] of [[1280,720],[1440,900],[1920,1080]]){
          const p=await browser.newPage({viewport:{width,height}}), errors=[];
          p.on("pageerror",e=>errors.push(e.message));
          p.setDefaultTimeout(8000);
          try {
            await p.goto(game.url);
            await inspect(p,width);
            assert.deepEqual(errors,[]);
            console.log("PASS",width,{rollback});
          } finally { await p.close(); }
        }
      } finally { await new Promise(r=>game.server.close(r)); }
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
