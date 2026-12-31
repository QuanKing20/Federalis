"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {boot,career,adv,settle}=require("../../tools/qa/screens/lib");

test("Gallery keeps federal figures legible, archive warnings distinct and event headings clear", {timeout:180000},async t=>{
  const s=await boot(), p=s.p;
  t.after(()=>s.close());
  await career(p,"legislator");
  await adv(p,3);
  for(const width of [1440,1280]){
    await p.setViewportSize({width,height:width===1440?900:720});
    await p.evaluate(()=>{MN.on=0;G.mm=[];QREP=null;tab="Economy";render();ESUB="fed";render()});
    await settle(p);
    const box=p.locator(".fiscal-balance:visible").first();
    t.diagnostic(await p.evaluate(()=>[tab,ESUB,document.querySelector("main")?.innerText.slice(0,120)]));
    await box.waitFor({state:"visible"});
    assert.ok(await box.evaluate(el=>{
      const bg=getComputedStyle(el).backgroundImage;
      return bg.includes("255, 250, 240")&&[...el.querySelectorAll("h3,small,b,p")].every(n=>{
        const rgb=getComputedStyle(n).color.match(/\d+/g).slice(0,3).map(Number);
        return Math.max(...rgb)<110;
      }) && el.scrollWidth<=el.clientWidth+1;
    }));
    assert.ok(await p.locator(".peer-purpose").isVisible());
    await p.evaluate(()=>{tab="Office";moment("law-test","Signed into law","The Family Support Act is law",[["Final vote","62 to 37"]]);render()});
    await settle(p);
    const mark=await p.locator(".mmh .folio-mark").boundingBox();
    assert.ok(mark);
    assert.equal(await p.locator(".mmh-t").evaluate((el,m)=>{
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        if(!walker.currentNode.textContent.trim())continue;
        const r=document.createRange();r.selectNodeContents(walker.currentNode);
        for(const b of r.getClientRects())if(b.left<m.x+m.width&&b.right>m.x&&b.bottom>m.y&&b.top<m.y+m.height)return true;
      }
      return false;
    },mark),false);
    await p.evaluate(()=>{G.mm=[];MN.on=1;MN.v="load";MN.importError="Storage is full.";render()});
    await settle(p);
    assert.ok(await p.locator(".load-note").isVisible());
    assert.ok(await p.locator(".mn").evaluate(el=>getComputedStyle(el).backgroundImage.includes("archive.png")));
  }
  assert.deepEqual(s.errs,[]);
});
