"use strict";
// Targeted real-browser diagnosis of the Q16 citizen History overflow.
// CSS probes are temporary in the disposable browser only, never shipped.
// A later source fix must be verified without injected CSS.
const H=require("../../candidate-qa/ch151-save-helpers.cjs");
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {fixtures,prepareMatureCareer}=require("./mature-visual-fixture.cjs");
const {decodeVisibleArtwork,relationshipClipping}=require("./visual-capture.cjs");
const root=path.resolve(process.argv[2]||"desktop-preview"),out=path.resolve(process.argv[3]||"history-layout-probe");
function layout(){
 const main=document.querySelector(".shell > .main"),root=document.querySelector("main.view"),edge=main.getBoundingClientRect().left+main.clientWidth;
 const selector=el=>el.tagName.toLowerCase()+(el.id?"#"+el.id:"")+(typeof el.className==="string"?el.className.trim().split(/\s+/).filter(Boolean).map(x=>"."+x).join(""):"");
 const rows=[...root.querySelectorAll("*")].map(el=>{const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return {selector:selector(el),parent:el.parentElement?selector(el.parentElement):null,right:Math.round(r.right),left:Math.round(r.left),width:Math.round(r.width),height:Math.round(r.height),top:Math.round(r.top),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,excess:Math.round(r.right-edge),display:cs.display,minWidth:cs.minWidth,whiteSpace:cs.whiteSpace,overflowX:cs.overflowX,text:el.textContent?.trim().slice(0,120)}}).filter(r=>r.width>0&&r.height>0&&(r.excess>1||r.scrollWidth-r.clientWidth>1)).sort((a,b)=>Math.max(b.excess,b.scrollWidth-b.clientWidth)-Math.max(a.excess,a.scrollWidth-a.clientWidth));
 return {overflowMain:main.scrollWidth-main.clientWidth,overflowDocument:document.documentElement.scrollWidth-document.documentElement.clientWidth,edge,mainWidth:main.clientWidth,screen:root.dataset.screen,rows:rows.slice(0,35)};
}
const probes=[
 ["side",'.history-report .ch70-side{grid-template-columns:minmax(0,1fr)}.history-report .ch70-side>.c{min-width:0}'],
 ["rows",'.history-report .row{min-width:0;flex-wrap:wrap}.history-report .row>*{min-width:0;max-width:100%}'],
 ["ledger",'.history-report .ch70-ev>*{min-width:0;overflow-wrap:anywhere}.history-report .ch70-ev{grid-template-columns:minmax(0,74px) minmax(0,84px) minmax(0,1fr)}'],
 ["roll-call",'.history-report #vrl,.history-report #vrl .vr,.history-report #vrl .vr>*{min-width:0;max-width:100%;overflow-wrap:anywhere}.history-report #vrl .vr{white-space:normal}'],
 ["grid",'.history-report .ch70-grid{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}.history-report .ch70-grid>*{min-width:0}'],
 ["all-constraints",'.history-report .ch70-side{grid-template-columns:minmax(0,1fr)}.history-report .ch70-side>.c,.history-report .row,.history-report .row>*,.history-report .ch70-ev>*,.history-report #vrl,.history-report #vrl .vr,.history-report #vrl .vr>*{min-width:0;max-width:100%;overflow-wrap:anywhere}.history-report .row{flex-wrap:wrap}']
];
async function run(){
 const app=require(path.join(root,"tools/runtime-profile/launch.cjs")).start(root,{desktop:true,testPort:49530});
 let profile;
 fs.mkdirSync(out,{recursive:true});
 try{
  await app.listen();profile=await H.freshCtx("history-probe");const p=profile.ctx.pages()[0]||await profile.ctx.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(String(e)));await p.goto(app.origin+"/");await H.ready(p);await H.startCareer(p);
  const data=fixtures(root),fixture=await prepareMatureCareer(p,H,root,data[0]);
  await p.setViewportSize({width:1280,height:720});await p.locator('nav .nv[aria-label="History"]').click();await H.settle(p);
  const before=await p.evaluate(layout);assert.equal(before.screen,"History");assert.equal(await p.evaluate(()=>G.n.q),16);
  await p.evaluate(()=>{const main=document.querySelector(".shell > .main");const target=document.querySelector(".ch70-grid");if(target)main.scrollTop=target.offsetTop-90});
  await H.settle(p);await p.screenshot({path:path.join(out,"history-below-fold.png"),animations:"disabled"});
  const candidates=[];
  for(const [name,css]of probes){
   await p.addStyleTag({content:css});await H.settle(p);
   const observed=await p.evaluate(layout);candidates.push({name,css,overflowMain:observed.overflowMain,overflowDocument:observed.overflowDocument,rows:observed.rows.slice(0,8)});
   await p.evaluate(text=>{const s=[...document.querySelectorAll("style")].find(x=>x.textContent===text);if(!s)throw Error("probe style missing");s.remove()},css);await H.settle(p);
   assert.equal((await p.evaluate(layout)).overflowMain,before.overflowMain,"probe did not restore original layout");
  }
  assert.equal(H.sha(await p.evaluate(()=>saveText())),fixture.sha256,"layout probe changed career save");
  assert.deepEqual(errors,[]);
  const result={inventory:app.receipt.hash,fixture,before,candidates,saveUnchanged:true};
  fs.writeFileSync(path.join(out,"history-probe.json"),JSON.stringify(result,null,2));console.log(JSON.stringify({overflow:before.overflowMain,offenders:before.rows.slice(0,8),candidates:candidates.map(({name,overflowMain})=>({name,overflowMain}))}));
  assert.equal(before.overflowMain,0,"mature History must fit without injected CSS");
  assert.equal(before.overflowDocument,0,"mature History document overflow");
  // Compare the immediate frame to a decoded frame for the populated People
  // and Courts screens. This distinguishes asset identity errors from paint lag.
  const portraits=[];
  for(const d of data){
   const f=await prepareMatureCareer(p,H,root,d);
   for(const route of ["People","Courts"]){
    await p.locator(`nav .nv[aria-label="${route}"]`).click();await H.settle(p);
    const stem=`q${f.quarter}-${route.toLowerCase()}`;
    const metadata=await p.evaluate(()=>[...document.querySelectorAll("main.view .cpf img")].map(i=>({src:i.getAttribute("src"),id:i.closest(".cpf")?.dataset.pid,complete:i.complete,naturalWidth:i.naturalWidth,decoding:i.decoding,loading:i.loading,box:i.getBoundingClientRect().toJSON()})));
    assert.ok(metadata.length>0,"expected populated bounded portraits");
    assert.ok(metadata.every(i=>i.decoding==="sync"&&i.loading==="lazy"),"bounded portrait paint hints must ship in the actual runtime");
    await p.screenshot({path:path.join(out,stem+"-immediate.png"),animations:"disabled"});
    const decoded=await decodeVisibleArtwork(p);await H.settle(p);
    await p.screenshot({path:path.join(out,stem+"-decoded.png"),animations:"disabled"});
    const clipped=await p.evaluate(relationshipClipping);
    portraits.push({quarter:f.quarter,route,metadata,decoded,clipped});
    fs.writeFileSync(path.join(out,"portrait-paint-probe.json"),JSON.stringify(portraits,null,2));
    assert.deepEqual(decoded.failures,[]);assert.deepEqual(clipped,[]);
   }
   assert.equal(H.sha(await p.evaluate(()=>saveText())),f.sha256);
  }
  fs.writeFileSync(path.join(out,"portrait-paint-probe.json"),JSON.stringify(portraits,null,2));
 }finally{app.server.close();app.server.closeAllConnections();if(profile){await profile.ctx.close();await H.removeOwnedProfile(profile.dir)}}
}
run().catch(e=>{console.error(e);process.exitCode=1});
