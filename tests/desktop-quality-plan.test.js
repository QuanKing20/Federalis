"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {plan,select,passed,validReceipt,summary}=require("../tools/qa/quality/desktop-campaign.cjs");
test("milestone plan crosses all 50 states, both parties and ten natural play styles",()=>{
 const cases=plan("full");
 assert.equal(cases.length,1000);assert.equal(new Set(cases.map(c=>c.sd)).size,1000);
 assert.equal(new Set(cases.map(c=>c.st)).size,50);
 assert.equal(new Set(cases.map(c=>[c.st,c.pt,c.strategy].join("/"))).size,1000);
 assert.ok(cases.every(c=>c.quarters===48));
 const all=Array.from({length:10},(_,i)=>select(cases,i+"/10")).flat();
 assert.equal(new Set(all.map(c=>c.id)).size,1000);assert.equal(all.length,1000);
 assert.equal(plan("smoke").length,4);
 assert.throws(()=>select(cases,"10/10"));assert.throws(()=>plan("unknown"));
});
test("incomplete, stale and failed receipts can never satisfy the milestone gate",()=>{
 const cases=plan("smoke"),spec=cases[0],r={endQ:4,errors:0,invariants:[],roundtrip:true,saveSha:"a".repeat(64),high:0,findings:[],quarterSamples:4,quarterP95Ms:10};
 assert.ok(passed(spec,r));assert.ok(!passed(spec,{...r,roundtrip:false}));assert.ok(!passed(spec,{...r,endQ:3}));assert.ok(!passed(spec,{...r,findings:[{sev:"high"}]}));
 const receipt={schema:1,source:"a",spec,result:r};assert.ok(validReceipt(receipt,spec,"a"));assert.ok(!validReceipt(receipt,spec,"b"));assert.ok(!validReceipt(receipt,cases[1],"a"));
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"republic-quality-"));
 try{
  fs.writeFileSync(path.join(temp,"case-0000.json"),JSON.stringify(receipt));
  const partial=summary(temp,cases,"a");assert.equal(partial.green,1);assert.equal(partial.missing.length,3);assert.equal(partial.complete,false);
  for(const c of cases.slice(1))fs.writeFileSync(path.join(temp,"case-"+String(c.id).padStart(4,"0")+".json"),JSON.stringify({...receipt,spec:c}));
  assert.equal(summary(temp,cases,"a").complete,true);
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
});
