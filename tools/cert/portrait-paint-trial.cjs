"use strict";
// Isolated diagnostic. The exact runtime package is never edited: a wrapper
// in a disposable browser changes only cpFace image loading hints.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{PNG}=require('pngjs');
const H=require('../../candidate-qa/ch151-save-helpers.cjs');
const {fixtures,prepareMatureCareer}=require('./mature-visual-fixture.cjs');
const {decodeVisibleArtwork,relationshipClipping}=require('./visual-capture.cjs');
const root=path.resolve(process.argv[2]||'desktop-preview'),out=path.resolve(process.argv[3]||'portrait-paint-trial');
const modes=['baseline','sync','eager-sync'];
const pin='18219645376a7b96bc8c2a78fc90008e10bb47f5bfdc077475bd7761c4d0f78c';
function variability(png,box){
 const x0=Math.max(0,Math.ceil(box.x+box.width*.25)),x1=Math.min(png.width,Math.floor(box.x+box.width*.75));
 const y0=Math.max(0,Math.ceil(box.y+box.height*.25)),y1=Math.min(png.height,Math.floor(box.y+box.height*.75));
 if(x1-x0<4||y1-y0<4)return null;
 const sums=[0,0,0],squares=[0,0,0];let n=0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(png.width*y+x)*4;for(let c=0;c<3;c++){const v=png.data[i+c];sums[c]+=v;squares[c]+=v*v}n++}
 return sums.reduce((s,v,c)=>s+Math.sqrt(Math.max(0,squares[c]/n-(v/n)**2)),0)/3;
}
function stats(rows){
 const median=xs=>{const a=[...xs].sort((x,y)=>x-y),i=Math.floor(a.length/2);return a.length?(a.length%2?a[i]:(a[i-1]+a[i])/2):null};
 const groups={};for(const mode of modes){const r=rows.filter(x=>x.mode===mode);groups[mode]={trials:r.length,portraits:r.reduce((n,x)=>n+x.portraits.length,0),initiallyBlank:r.reduce((n,x)=>n+x.portraits.filter(p=>p.wasBlank).length,0),stillBlankAfterDecode:r.reduce((n,x)=>n+x.portraits.filter(p=>p.decodedVariance<5).length,0),settledMedianMs:median(r.map(x=>x.settledMs)),settledMaxMs:Math.max(0,...r.map(x=>x.settledMs)),decodeMedianMs:median(r.map(x=>x.decodeMs)),patched:r.reduce((n,x)=>n+x.patched,0)}}return groups;
}
async function trial(app,d,mode,route,rep){
 const name=`q${d.quarter}-${route.toLowerCase()}-${mode}-${rep}`;
 const profile=await H.freshCtx(name);try{
  const p=profile.ctx.pages()[0]||await profile.ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.setViewportSize({width:1280,height:720});await p.goto(app.origin+'/');await H.ready(p);await H.startCareer(p);const f=await prepareMatureCareer(p,H,root,d);await p.evaluate(()=>document.fonts.ready);
  if(mode!=='baseline')await p.evaluate(m=>{if(typeof cpFace!=='function')throw Error('cpFace unavailable');const original=cpFace;window.__qaPaintCalls=0;cpFace=function(...args){return original.apply(this,args).replace(/<img\b[^>]*>/gi,tag=>{window.__qaPaintCalls++;let next=tag.replace(/\s+decoding\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,'');if(m==='eager-sync')next=next.replace(/\s+loading\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,'');return next.replace(/^<img\b/i,'<img decoding="sync" '+(m==='eager-sync'?'loading="eager" ':'')+'data-qa-paint="'+m+'"')})}},mode);
  const start=performance.now();await p.locator(`nav .nv[aria-label="${route}"]`).click();await H.settle(p);const settledMs=performance.now()-start;
  const metadata=await p.evaluate(()=>[...document.querySelectorAll('main.view .cpf img')].flatMap(i=>{const box=i.getBoundingClientRect();if(box.width<10||box.height<10||box.x<0||box.y<0||box.right>innerWidth||box.bottom>innerHeight)return [];return [{src:i.getAttribute('src'),id:i.closest('.cpf')?.dataset.pid,box:box.toJSON(),patch:i.dataset.qaPaint||null,decode:i.decoding,loading:i.loading}]}));
  assert.ok(metadata.length>0,'no visible portrait crop');if(mode!=='baseline')assert.ok(metadata.every(x=>x.patch===mode&&x.decode==='sync'&&(mode!=='eager-sync'||x.loading==='eager')),'candidate hint did not reach each measured portrait');
  const immediate=PNG.sync.read(await p.screenshot({path:path.join(out,name+'-immediate.png'),animations:'disabled'}));const d0=performance.now();const decoded=await decodeVisibleArtwork(p);await H.settle(p);const decodeMs=performance.now()-d0;
  const complete=PNG.sync.read(await p.screenshot({path:path.join(out,name+'-decoded.png'),animations:'disabled'}));const portraits=metadata.map(x=>{const initialVariance=variability(immediate,x.box),decodedVariance=variability(complete,x.box);assert.ok(initialVariance!==null&&decodedVariance!==null);return {...x,initialVariance,decodedVariance,wasBlank:initialVariance<5&&decodedVariance>=12}});
  assert.deepEqual(decoded.failures,[]);assert.ok(portraits.every(x=>x.decodedVariance>=5),'portrait still blank after decoding');assert.deepEqual(await p.evaluate(relationshipClipping),[]);assert.deepEqual(errors,[]);assert.equal(H.sha(await p.evaluate(()=>saveText())),f.sha256);return {quarter:f.quarter,route,mode,rep,settledMs,decodeMs,patched:metadata.filter(x=>x.patch===mode).length,portraits,saveUnchanged:true};
 }finally{await profile.ctx.close();await H.removeOwnedProfile(profile.dir)}
}
async function run(){
 fs.mkdirSync(out,{recursive:true});const app=require(path.join(root,'tools/runtime-profile/launch.cjs')).start(root,{desktop:true,testPort:49531});assert.equal(app.receipt.hash,pin);const rows=[];
 try{await app.listen();const data=fixtures(root);for(const rep of [0,1])for(const d of data)for(const route of ['People','Courts']){
  const order=rep===0?modes:[...modes].reverse();for(const mode of order){const r=await trial(app,d,mode,route,rep);rows.push(r);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({inventory:pin,rows,summary:stats(rows)},null,2));console.log(JSON.stringify({q:r.quarter,route,mode,rep,portraits:r.portraits.length,blank:r.portraits.filter(x=>x.wasBlank).length,settledMs:r.settledMs,decodeMs:r.decodeMs}));}
 }console.log(JSON.stringify({inventory:pin,summary:stats(rows)}));}finally{app.server.close();app.server.closeAllConnections()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
