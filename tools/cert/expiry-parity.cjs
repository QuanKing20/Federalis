"use strict";
// Exact one-time transition allowed by #940. No projection on other source
// pairs; candidate continuations always compare their full raw save hashes.
const crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
const LEGACY="7b418b4de9dc20bc09ddf75fab8776ed9b50e78b0125db3c59b84a7c0d0dd4a9";
const FIXED="016ca46694cdec303afedd0ddaccb264867352b761bbbfd62e3fa1f68ad895c2";
const exactTransition=(base,current)=>base===LEGACY&&current===FIXED;
const sourceHash=root=>hash(fs.readFileSync(path.join(root,"src/world.js")));
// Remove only the deterministic new age-expiry receipt on lapsed obligations.
// If any unrelated field (including RNG, history, inbox or any other end
// field) differs, the legacy hash remains different and the gate fails.
function expiryProjection(text){
 const data=JSON.parse(text),ends=[];
 for(const o of data.G.ob||[]){
  if(o.st==="lapsed"&&Number.isInteger(o.q)&&o.end===o.q+25&&o.end<=data.G.n.q){
   ends.push({id:o.id,q:o.q,end:o.end});delete o.end;
  }
 }
 return {hash:hash(JSON.stringify(data)),ends};
}
function parity(base,current,allowExpiry){
 if(base.hash===current.hash)return "exact";
 if(allowExpiry&&current.expiryProjection?.ends?.length&&current.expiryProjection.hash===base.hash)return "exact #940 expiry-end transition";
 return null;
}
module.exports={hash,sourceHash,exactTransition,expiryProjection,parity,LEGACY,FIXED};
