"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {plan,validateRows,assertVisualGeometry,captureVisualAtlas}=require("../tools/cert/visual-capture.cjs");
test("atlas plan covers 15 desktop routes at each size plus both Chamber variants",()=>{
 const p=plan();assert.equal(p.length,34);assert.equal(new Set(p.map(x=>x.file)).size,34);
 for(const width of [1280,1440]){const rows=p.filter(x=>x.width===width);assert.equal(rows.length,17);assert.equal(new Set(rows.map(x=>x.screen)).size,15);assert.deepEqual(rows.filter(x=>x.label==="Chamber").map(x=>x.variant),["default","A","B"])}
 const complete=p.map(x=>({...x,sha256:"a".repeat(64),bytes:100,observedScreen:x.screen,observedWidth:x.width,observedHeight:x.height,observedVariant:x.variant}));
 assert.doesNotThrow(()=>validateRows(complete));assert.throws(()=>validateRows(complete.slice(1)));assert.throws(()=>validateRows([{...complete[0],observedScreen:"History"},...complete.slice(1)]));
});
test("atlas writes exact screenshot bytes, records observations, and rejects changed saves",async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"republic-atlas-"));let screen="Office",size={width:1440,height:900},read=0,mutate=false,variant=null;
 const p={setViewportSize:async s=>size=s,locator:sel=>({click:async()=>{const label=sel.match(/aria-label="([^"]+)"/)[1];screen=plan().find(x=>x.label===label).screen}}),evaluate:async(fn,arg)=>{const source=String(fn);if(source.includes("saveText()"))return mutate&&++read>1?"changed":"save";if(source.includes("__LG_FORCE_VARIANT__")){variant=arg;return}if(source.includes("i.decode()"))return {count:1,failures:[]};if(source.includes("function relationshipClipping"))return [];if(source.includes("observedScreen"))return {observedScreen:screen,observedWidth:size.width,observedHeight:size.height,observedVariant:variant,overflowDocument:0,overflowMain:0,visibleImages:1,unloadedVisibleImages:[]}},screenshot:async({path:file})=>{const b=Buffer.from("png-fixture:"+file);fs.writeFileSync(file,b);return b}};
 const H={startCareer:async()=>{screen="Office";read=0},settle:async()=>{}};
 try{const m=await captureVisualAtlas(p,H,dir,"pin");assert.equal(m.rows.length,34);assert.equal(m.saveUnchanged,true);assert.equal(fs.readdirSync(dir).length,35);assert.equal(JSON.parse(fs.readFileSync(path.join(dir,"manifest.json"))).inventory,"pin");mutate=true;await assert.rejects(captureVisualAtlas(p,H,dir,"pin"),/changed the fixture save/)}finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test("mature fixture coverage is explicit and may not silently alter the imported save",async()=>{
 const specs=plan([[1280,720]],false);
 assert.equal(specs.length,15);
 assert.equal(specs.filter(x=>x.label==="Chamber").length,1);
 assert.equal(plan([[1280,720],[1440,900]],false).length,30);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"republic-mature-atlas-"));
 let started=false;
 const p={evaluate:async fn=>String(fn).includes("saveText()")?"different-save":null};
 const H={startCareer:async()=>{throw Error("new game not allowed")}};
 try{await assert.rejects(captureVisualAtlas(p,H,dir,"pin",{specs,fixture:{sha256:"0".repeat(64)},startCareer:async()=>{started=true}}),/changed upon browser load/);assert.equal(started,true);assert.equal(fs.readdirSync(dir).length,0)}finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test("natural mature view preparation permits only milestone and briefing dismissal",()=>{
 const {viewPreparation}=require("../tools/cert/mature-visual-fixture.cjs");
 const input={app:"republic",v:11,G:{off:2,n:{q:40},mm:[{k:"law7",title:"Passed law"},{k:"office2036pres",title:"Won presidency"}],intro:1,bills:[{t:"historic law"}],cash:20},R:123};
 const original=JSON.stringify(input),prep=viewPreparation(original);
 assert.deepEqual(prep.moments,["law7","office2036pres"]);assert.equal(prep.briefing,true);
 assert.deepEqual(JSON.parse(prep.expectedSave),{...input,G:{...input.G,mm:[],intro:0}});
 assert.equal(original,JSON.stringify(input));assert.throws(()=>viewPreparation('{"G":{"intro":1}}'),/moment queue missing/);
 const already=JSON.stringify({...input,G:{...input.G,mm:[],intro:0}});
 assert.equal(viewPreparation(already).expectedSave,already);
});
test("profile migration allows only new portrait metadata and rejects political or existing face changes",()=>{
 const {assertPortraitMigration}=require("../tools/cert/mature-visual-fixture.cjs");
 const raw={app:"republic",v:11,G:{off:2,n:{q:40},pf:{incumbent:1},cash:20,bills:[{t:"law"}]},R:123};
 const migrated={...raw,G:{...raw.G,pf75:{v:1,init:1,m:{person:2}},cat102:1}};
 const check=(a,b)=>assertPortraitMigration(JSON.stringify(a),JSON.stringify(b));
 assert.doesNotThrow(()=>check(raw,migrated));
 for(const change of [{cash:21},{off:-1},{pf:{incumbent:2}},{bills:[]}])assert.throws(()=>check(raw,{...migrated,G:{...migrated.G,...change}}),/unrelated career state/);
 assert.throws(()=>check(raw,{...migrated,R:124}),/unrelated career state/);
 assert.throws(()=>check(migrated,migrated),/already migrated/);
 assert.throws(()=>check(raw,raw),/catalog not activated/);
});

test("atlas fails closed on real overflow, unloaded art, or absent measurements",()=>{
 const row={file:"mature-q16/1280x720-history-default.png",overflowMain:0,overflowDocument:0,unloadedVisibleImages:[],decodeFailures:[],relationshipClipping:[]};
 assert.doesNotThrow(()=>assertVisualGeometry([row]));
 for(const v of [{overflowMain:109},{overflowDocument:1},{unloadedVisibleImages:[{src:"missing.webp"}]},{overflowMain:null},{decodeFailures:[{src:"bad.webp"}]},{relationshipClipping:[{tag:"text"}]}])assert.throws(()=>assertVisualGeometry([{...row,...v}]));
});
