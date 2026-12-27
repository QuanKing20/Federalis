"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
const setup=()=>{const run=runtime(ROOT);run('render=()=>{};newGame({st:"OH",pt:"D",ix:-40,se:"comp",sd:861271,nm:"Cache tester",age:40});comebacks("D","USH","OH");who(1);lookOf(G.leg[1]);pfPick.memo.set("fixture",{});');return run;};
test("legacy durable exit releases derived career references only after save succeeds",()=>{
 const run=setup(),before=run("saveText()");
 assert.ok(run("CBCM.g===G && IX.size>0 && lkCache.size>0 && pfPick.memo.size>0"));
 run("sv=()=>false");assert.equal(run("mnExit()"),false);assert.equal(run("saveText()"),before);
 assert.ok(run("CBCM.g===G && IX.size>0 && lkCache.size>0"));
 run("let savedExit; sv=()=>{savedExit=saveText();return true}");assert.equal(run("mnExit()"),true);
 assert.equal(run("savedExit"),before);assert.ok(run("G===null && IX===null && CBCM.size===0 && CBCM.g===undefined && lkCache.size===0 && pfPick.memo.size===0"));
 assert.ok(run("loadText(savedExit)"));assert.equal(run("saveText()"),before);
});
test("IndexedDB exit awaits durability and preserves all caches on failure",async()=>{
 const run=setup(),before=run("saveText()");
 run("SB.enabled=true;saveBrowserWrite=async()=>false");assert.equal(await run("saveBrowserExit()"),false);
 assert.equal(run("saveText()"),before);assert.ok(run("CBCM.g===G && IX.size>0 && lkCache.size>0"));
 run("let stored;saveBrowserWrite=async()=>{stored=saveText();return true}");
 assert.equal(await run("saveBrowserExit()"),true);assert.equal(run("stored"),before);
 assert.ok(run("G===null && IX===null && CBCM.size===0 && lkCache.size===0 && pfPick.memo.size===0"));
 assert.ok(run("loadText(stored)"));assert.equal(run("saveText()"),before);
});
test("derived appearances stay deterministic under a strict bounded cache",()=>{
 const run=setup(),before=run("saveText()");
 assert.ok(run('(()=>{const m={id:999000,nm:"John Example"};const old=JSON.stringify(lookOf(m));for(let i=0;i<9000;i++)lookOf({id:1000000+i,nm:"John Example"});return lkCache.size===LK_CACHE_LIMIT&&JSON.stringify(lookOf(m))===old&&lkCache.size===LK_CACHE_LIMIT})()'));
 assert.equal(run("saveText()"),before);
 assert.equal(run("lookOf({P:1,app:{sk:5}}).sk"),5);
 assert.equal(run("lookOf({ap2:{sk:7}}).sk"),7);
});

function draftFixture(run){run(`TTL="School Funding Act";TXT="Spend $400 million on education. Raise the income tax by 0.5 points.";an();dfSave();formerQuery="example";formerPage=2`);assert.ok(run("DR&&DR.A&&DR.B&&DR.rng.lo&&DR.rng.hi&&G.drafts.length"))}
for(const idb of [false,true])test(`${idb?"IndexedDB":"legacy"} exit releases draft desk only after durable write; saved draft survives`,async()=>{
 const run=setup();draftFixture(run);const before=run("saveText()"),draft=run("JSON.stringify(G.drafts)"),projection=run("JSON.stringify(DR)");
 if(idb)run("SB.enabled=true;saveBrowserWrite=async()=>false");else run("sv=()=>false");assert.equal(await run(idb?"saveBrowserExit()":"mnExit()"),false);
 assert.equal(run("JSON.stringify(DR)"),projection);assert.equal(run("formerQuery"),"example");assert.equal(run("saveText()"),before);
 if(idb)run("let disk;saveBrowserWrite=async()=>{disk=saveText();return true}");else run("let disk;sv=()=>{disk=saveText();return true}");
 assert.equal(await run(idb?"saveBrowserExit()":"mnExit()"),true);assert.equal(run("disk"),before);assert.ok(run("DR===null&&formerQuery===''&&formerPage===0"));assert.equal(run("loadText(disk)"),true);assert.equal(run("JSON.stringify(G.drafts)"),draft);assert.equal(run("saveText()"),before);
});
test("idle save serializer release never terminates pending jobs or disables future workers",async()=>{const run=setup();
 run("let killed=0;SBWorker={terminate(){killed++}};SB.pending=1");assert.equal(run("saveWorkerIdleRelease()"),false);assert.equal(run("killed"),0);
 run("SB.pending=0;SBWorkerPending.set(1,{worker:SBWorker})");assert.equal(run("saveWorkerIdleRelease()"),false);assert.equal(run("killed"),0);
 run("SBWorkerPending.clear()");assert.equal(run("saveWorkerIdleRelease()"),true);assert.ok(run("SBWorker===null&&killed===1&&!SB.workerUnavailable"));
 run("SB.enabled=true;SBWorker={terminate(){killed++}};saveBrowserWrite=async()=>false");assert.equal(await run("saveBrowserExit()"),false);assert.ok(run("G&&SBWorker&&killed===1"));
 run("saveBrowserWrite=async()=>true");assert.equal(await run("saveBrowserExit()"),true);assert.ok(run("G===null&&SBWorker===null&&killed===2&&!SB.workerUnavailable"));
});

test("Economy and Courts use weak career identity while preserving tab choice on same career and resetting on replacement",()=>{
 const run=setup();run("vEc();vCt()");assert.ok(run("ESUA instanceof WeakRef&&ESUA.deref()===G&&CTA instanceof WeakRef&&CTA.deref()===G"));assert.equal(run("ESUB"),"st");assert.equal(run("CTV"),"S");
 run('ESUB="fed";CTV="F";vEc();vCt()');assert.equal(run("ESUB"),"fed");assert.equal(run("CTV"),"F");const before=run("saveText()");
 run("let oldEco=ESUA,oldCourt=CTA;let disk=saveText();loadText(disk);vEc();vCt()");assert.ok(run("ESUA!==oldEco&&CTA!==oldCourt&&ESUA.deref()===G&&CTA.deref()===G"));assert.equal(run("ESUB"),"st");assert.equal(run("CTV"),"S");assert.equal(run("saveText()"),before);
});

function executiveFixture(run){
 run(`MN.on=0;setExec("gov",G.me,"defeated");G.off=1;tab="Executive";ST.exg="a";xgRender("a")`);
 assert.ok(run(`XGCAREER instanceof WeakRef&&XGCAREER.deref()===G&&Object.keys(XGLAZY).length>0`));
}
for(const idb of [false,true])test(`${idb?"IndexedDB":"legacy"} exit releases Executive deferred builders only after durable save`,async()=>{
 const run=setup();executiveFixture(run);const before=run("saveText()"),keys=run("JSON.stringify(Object.keys(XGLAZY))");
 if(idb)run("SB.enabled=true;saveBrowserWrite=async()=>false");else run("sv=()=>false");
 assert.equal(await run(idb?"saveBrowserExit()":"mnExit()"),false);assert.equal(run("saveText()"),before);assert.equal(run("JSON.stringify(Object.keys(XGLAZY))"),keys);
 if(idb)run("let saved;saveBrowserWrite=async()=>{saved=saveText();return true}");else run("let saved;sv=()=>{saved=saveText();return true}");
 assert.equal(await run(idb?"saveBrowserExit()":"mnExit()"),true);assert.equal(run("saved"),before);
 assert.ok(run("G===null&&XGCAREER===null&&Object.keys(XGLAZY).length===0&&Object.keys(XGV.open).length===0"));
 assert.ok(run("loadText(saved)"));assert.equal(run("saveText()"),before);
});
test("Executive lazy builders release on reveal, navigation, original view and career change; same-career preferences survive",()=>{
 const run=setup();executiveFixture(run);const before=run("saveText()");
 run(`let chosen=Object.keys(XGLAZY)[0], attr=chosen, body={innerHTML:"",getAttribute:()=>attr,setAttribute:(k,v)=>{attr=v}}, el={isConnected:true,open:true,querySelector:()=>body}; xgTog(chosen,el)`);
 assert.ok(run(`body.innerHTML.length>0&&attr===""&&XGLAZY[chosen]===undefined&&XGV.open[chosen]===true`));
 run(`XGV.tab="Cabinet";XGV.ag="edu";tab="Office";xgPrepareRender();el.isConnected=false;el.open=false;xgTog(chosen,el)`);
 assert.ok(run(`Object.keys(XGLAZY).length===0&&XGV.open[chosen]===true&&XGV.tab==="Cabinet"&&XGV.ag==="edu"`));
 run(`tab="Executive";xgRender("a");ST.exg="";xgPrepareRender()`);assert.ok(run(`Object.keys(XGLAZY).length===0&&XGV.open[chosen]===true`));
 assert.equal(run("saveText()"),before);run(`let disk=saveText();loadText(disk);ST.exg="a";tab="Executive";xgPrepareRender()`);
 assert.ok(run(`XGCAREER.deref()===G&&XGV.tab===null&&XGV.ag===null&&Object.keys(XGV.open).length===0&&Object.keys(XGLAZY).length===0`));
 assert.equal(run("saveText()"),before);
});

test("historical belief caches cap both deterministic arrays and preserve exact recalculated values",()=>{
 const run=setup(),before=run("saveText()"),rng=run("R");
 assert.ok(run(`(()=>{beliefCacheReset();const m={id:123456,ideo:.3,p:"I",ar:"farm",cat:"edu"};const p=JSON.stringify(posOf(m)),s=JSON.stringify(salOf(m));for(let i=0;i<9000;i++){const a={id:200000+i,ideo:(i%21-10)/10,p:i%3?"D":"I",ar:"town",cat:"hlt"};posOf(a);salOf(a)}if(PSC.size!==4096||SSC.size!==4096||PSC.has(String(m.id))||SSC.has(String(m.id)))return false;if(JSON.stringify(posOf(m))!==p||JSON.stringify(salOf(m))!==s)return false;const original=posOf(m),sal=salOf(m);m.ideo=-.8;m.cat="wel";return posOf(m)!==original&&salOf(m)!==sal&&JSON.stringify(posOf(m))===JSON.stringify(posOf0(m))&&JSON.stringify(salOf(m))===JSON.stringify(salOf0(m))&&PSC.size===4096&&SSC.size===4096})()`));
 assert.equal(run("saveText()"),before);assert.equal(run("R"),rng);
});
for(const idb of [false,true])test(`${idb?"IDB":"legacy"} failed save preserves belief caches and successful exit clears them`,async()=>{
 const run=setup();run('posOf(G.leg[1]);salOf(G.leg[1]);');const before=run("saveText()"),sizes=run("JSON.stringify([PSC.size,SSC.size])");
 if(idb)run("SB.enabled=true;saveBrowserWrite=async()=>false");else run("sv=()=>false");assert.equal(await run(idb?"saveBrowserExit()":"mnExit()"),false);assert.equal(run("JSON.stringify([PSC.size,SSC.size])"),sizes);assert.equal(run("saveText()"),before);
 if(idb)run("let stored;saveBrowserWrite=async()=>{stored=saveText();return true}");else run("let stored;sv=()=>{stored=saveText();return true}");assert.equal(await run(idb?"saveBrowserExit()":"mnExit()"),true);assert.equal(run("stored"),before);assert.ok(run("G===null&&PSC.size===0&&SSC.size===0"));
});
