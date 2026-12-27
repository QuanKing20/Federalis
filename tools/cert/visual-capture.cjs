"use strict";
// Screenshot evidence is collected only after the timing tests. It never
// changes the shipped runtime, and the fixture's save must remain identical.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const WIDTHS=[[1280,720],[1440,900]];
const ROUTES=[["Office","Office"],["Stories","Stories"],["People","People"],["Elections","Elections"],["Chamber","Legislature"],["Drafting","Draft"],["Laws","Laws"],["Executive","Executive"],["Courts","Courts"],["Justice","Justice"],["Nation","State"],["Economy","Economy"],["Energy","Energy"],["Press","News"],["History","History"]];
const sha=bytes=>crypto.createHash("sha256").update(bytes).digest("hex");
function plan(widths=WIDTHS,variants=true){return widths.flatMap(([width,height])=>ROUTES.flatMap(([label,screen])=>(label==="Chamber"&&variants?["default","A","B"]:["default"]).map(variant=>({width,height,label,screen,variant,file:`${width}x${height}-${label.toLowerCase()}-${variant}.png`}))));}
function validateRows(rows,expected=plan()){assert.equal(rows.length,expected.length);for(let i=0;i<expected.length;i++){const e=expected[i],r=rows[i];for(const k of Object.keys(e))assert.equal(r[k],e[k],`${e.file}: ${k}`);assert.match(r.sha256,/^[a-f0-9]{64}$/);assert.ok(r.bytes>0);assert.equal(r.observedScreen,e.screen);assert.equal(r.observedWidth,e.width);assert.equal(r.observedHeight,e.height);if(e.variant!=="default")assert.equal(r.observedVariant,e.variant,`${e.file}: variant did not render`);}}
function assertVisualGeometry(rows){
 for(const r of rows){assert.equal(r.overflowDocument,0,`${r.file}: document horizontal overflow`);assert.equal(r.overflowMain,0,`${r.file}: main horizontal overflow`);assert.deepEqual(r.unloadedVisibleImages,[],`${r.file}: unloaded visible artwork`);assert.deepEqual(r.decodeFailures,[],`${r.file}: visible artwork decode failures`);assert.deepEqual(r.relationshipClipping,[],`${r.file}: relationship map clipping`);}
}
// Loaded metadata does not prove asynchronous image decoding is painted.
// Await only visible images for evidence capture, not the shipped runtime or timing gates.
async function decodeVisibleArtwork(p){
 return p.evaluate(async()=>{
  const visible=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&getComputedStyle(el).visibility!=="hidden"};
  const imgs=[...document.images].filter(visible),failures=[];
  let timer;try{await Promise.race([Promise.all(imgs.map(async i=>{try{await i.decode()}catch(e){failures.push({src:i.getAttribute("src"),error:String(e)})}})),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("visible artwork decode timed out")),10000)})])}finally{clearTimeout(timer)}
  return {count:imgs.length,failures};
 });
}
function relationshipClipping(){
 const svg=document.querySelector(".cp-circle svg");if(!svg)return [];
 const v=svg.viewBox.baseVal;
 return [...svg.querySelectorAll(".cp-n foreignObject,.cp-n text")].flatMap(el=>{const r=el.getBBox();return r.x<v.x-.5||r.y<v.y-.5||r.x+r.width>v.x+v.width+.5||r.y+r.height>v.y+v.height+.5?[{tag:el.tagName,text:el.textContent,box:{x:r.x,y:r.y,width:r.width,height:r.height}}]:[]});
}
async function captureVisualAtlas(p,H,dir,inventory,{specs=plan(),startCareer=H.startCareer,fixture=null}={}){
 fs.mkdirSync(dir,{recursive:true});
 await startCareer(p);const before=await p.evaluate(()=>saveText());
 if(fixture)assert.equal(sha(before),fixture.sha256,"natural career save changed upon browser load");
 const rows=[];let size="",lastLabel="";
 for(const spec of specs){
  const {width,height,label,variant,file}=spec,k=`${width}x${height}`;
  if(k!==size){await p.setViewportSize({width,height});size=k;lastLabel="";}
  if(label!==lastLabel){await p.locator(`nav .nv[aria-label="${label}"]`).click();lastLabel=label;}
  if(label==="Chamber")await p.evaluate(v=>{if(v==="default")delete window.__LG_FORCE_VARIANT__;else window.__LG_FORCE_VARIANT__=v;render()},variant);
  if(label==="Drafting")await p.evaluate(()=>{delete window.__LG_FORCE_VARIANT__});
  await H.settle(p);await p.evaluate(()=>document.fonts.ready);
  const decoded=await decodeVisibleArtwork(p);await H.settle(p);
  const clipped=await p.evaluate(relationshipClipping);
  // Record rather than conceal layout concerns. The screenshot remains
  // available even when a reviewer sees overflow or unloaded visible art.
  const observed=await p.evaluate(()=>{
   const root=document.querySelector("main.view"),main=document.querySelector(".shell > .main");
   const visible=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&getComputedStyle(el).visibility!=="hidden"};
   const overflowMain=main?Math.max(0,main.scrollWidth-main.clientWidth):null;
   const overflowDetails=overflowMain>1&&root?[...root.querySelectorAll("*")].map(el=>{
    const r=el.getBoundingClientRect(),cs=getComputedStyle(el),edge=main.getBoundingClientRect().left+main.clientWidth;
    const selector=el.tagName.toLowerCase()+(el.id?"#"+el.id:"")+(typeof el.className==="string"?el.className.trim().split(/\s+/).filter(Boolean).map(c=>"."+c).join(""):"");
    return {selector,right:Math.round(r.right),excess:Math.round(r.right-edge),width:Math.round(r.width),height:Math.round(r.height),top:Math.round(r.top),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,minWidth:cs.minWidth,whiteSpace:cs.whiteSpace,overflowX:cs.overflowX,text:el.textContent?.trim().slice(0,120)};
   }).filter(r=>r.width>0&&r.height>0&&(r.excess>1||r.scrollWidth-r.clientWidth>1)).sort((a,b)=>Math.max(b.excess,b.scrollWidth-b.clientWidth)-Math.max(a.excess,a.scrollWidth-a.clientWidth)).slice(0,35):[];
   return {overflowDetails,observedScreen:root?.dataset.screen,observedWidth:innerWidth,observedHeight:innerHeight,observedVariant:root?.querySelector(".lgx-a")?"A":root?.querySelector(".lgx-b")?"B":null,overflowDocument:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),overflowMain,visibleImages:[...document.images].filter(visible).length,unloadedVisibleImages:[...document.images].filter(i=>visible(i)&&(!i.complete||i.naturalWidth===0)).map(i=>({src:i.getAttribute("src"),alt:i.alt}))};
  });
  const bytes=await p.screenshot({path:path.join(dir,file),animations:"disabled"});
  rows.push({...spec,...observed,decodeFailures:decoded.failures,relationshipClipping:clipped,sha256:sha(bytes),bytes:bytes.length});
 }
 validateRows(rows,specs);const after=await p.evaluate(()=>saveText());
 const manifest={schema:"republic.desktop-visual-atlas/1",inventory,fixtureSaveSha256:sha(before),saveUnchanged:before===after,...(fixture?{fixture}:{}),rows};
 fs.writeFileSync(path.join(dir,"manifest.json"),JSON.stringify(manifest,null,2));
 assert.ok(manifest.saveUnchanged,"viewing the atlas changed the fixture save");
 assertVisualGeometry(rows);
 return manifest;
}
module.exports={plan,validateRows,assertVisualGeometry,decodeVisibleArtwork,relationshipClipping,captureVisualAtlas};
