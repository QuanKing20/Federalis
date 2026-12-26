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
