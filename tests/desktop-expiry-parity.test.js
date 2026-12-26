"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {hash,expiryProjection,exactTransition,parity,LEGACY,FIXED}=require("../tools/cert/expiry-parity.cjs");
const base={app:"republic",v:1,G:{n:{q:30},ob:[{id:3,q:5,st:"lapsed"},{id:4,q:1,st:"kept",end:11}],inbox:[{id:8,st:"done"}]},R:55};
const receipt=obj=>({hash:hash(JSON.stringify(obj)),expiryProjection:expiryProjection(JSON.stringify(obj))});
test("only exact reviewed #940 source transition allows deterministic new lapse end",()=>{
 const fixed=structuredClone(base);fixed.G.ob[0].end=30;
 assert.equal(exactTransition(LEGACY,FIXED),true);
 assert.equal(exactTransition(FIXED,FIXED),false);
 assert.equal(exactTransition(LEGACY,"other"),false);
 assert.equal(parity(receipt(base),receipt(fixed),false),null);
 assert.equal(parity(receipt(base),receipt(fixed),true),"exact #940 expiry-end transition");
 assert.equal(parity(receipt(base),receipt(base),false),"exact");
 for(const mutate of [x=>x.R++,x=>x.G.inbox[0].st="open",x=>x.G.ob[0].end=29,x=>x.G.ob[0].st="kept",x=>x.G.ob[1].end=12,x=>x.G.n.q=29]){
  const wrong=structuredClone(fixed);mutate(wrong);assert.equal(parity(receipt(base),receipt(wrong),true),null);
 }
});
