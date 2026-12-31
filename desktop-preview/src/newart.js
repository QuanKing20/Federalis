"use strict";
// The new angular portraits, batch by batch (docs/research/new-portraits.md). The regular game ships no NEW_PORTRAITS list, so nothing below changes a single picture there.
// The test version (tools/new-portraits/build.js) adds assets/portraits-new/index.js:
//   {done:[ids drawn in the final style], stand:[ids shown by an earlier drawing until theirs is done], labels:{id:{h,g,f}}, total}
// Display only: who owns which face, saves and the seeded random stream are never touched, and a picture that is missing falls back to the same person's painting.
const NA=typeof NEW_PORTRAITS!=="undefined"&&NEW_PORTRAITS&&NEW_PORTRAITS.done.length?NEW_PORTRAITS:null;
const NA_ROOT="assets/portraits-new/",naDone=new Set(NA?NA.done:[]),naAll=new Set(NA?[...NA.done,...NA.stand,...(NA.judges||[])]:[]);
const naOn=()=>!!NA,naHas=id=>naAll.has(id);
// What the new drawing shows, where it differs from the painting. h: hair, skin and color as in CW_LOOKS; g: glasses; f: first age with facial hair, or null for none.
const naLab=id=>NA&&NA.labels[id]||{};
const naGlasses=e=>{const g=naLab(e.i).g;return g===undefined?!!e.gl:!!g};
const naFacial=(e,age)=>{const f=naLab(e.i).f;return f===undefined?!!e.fh:f!==null&&pfBandOf(age)>=pfBandOf(f)};
// The finished people lead the wall, and lead the group of faces they belong to.
const naFirst=L=>{if(!NA)return;const has=x=>naDone.has(x.split(":")[0]),by=(a,b)=>b[1]-a[1]||a[2]-b[2];
 const R=L.map((r,i)=>{const m=r.split(" ").map((x,j)=>[x,+has(x),j]).sort(by);return[m.map(x=>x[0]).join(" "),m[0][1],i]}).sort(by);L.splice(0,L.length,...R.map(r=>r[0]))};
