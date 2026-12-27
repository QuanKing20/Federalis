"use strict";
// Intentional gameplay transition from exact #974, independently reproduced in four seeded
// 120-quarter careers with and without reload. This is not a general divergence allowance.
// The actual political corrections are covered by their targeted regressions; these pins
// verify deterministic replay, not the correctness of arbitrary new political outcomes.
const crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const BASE="498563467e59d4e6af5bc33b238b980c89a700170561c331e5ef0ce0bb1f7d3d";
const CURRENT="d7deeed26fe6cda44514c2c1f3dddf84bdfa45907afd21a2444656b6692449ae";
const STATES=Object.freeze({
  "OH": [
    "2742eb90f1a1a88de122a71a481996880f617d740e10cc1eb27a1f8f99557529",
    "cbfc90289dd4ab8718ef231c6e88dcef7bd5842c7c305cebefc4096813a02c9a"
  ],
  "TX": [
    "e2ebaf5d18646a1b5e9951bfac9700655d66ab6d80fd70c9a6ad3cbe58a6185c",
    "4dace35d31f6ead45bd4af84e1dd2ecc0d0e0d326fe89c03be72cbc9791fa5c4"
  ],
  "PA": [
    "731f0868865b4b67e62e06901f639bce645de4325fc1bf3b2738ff3d0085b516",
    "6385a7f0bbdc561a8e1c89665cf0bb1cfc3c53043081d6daf2271674253bd368"
  ],
  "CA": [
    "fd2a22bb86922874714f3294db118113db2117fd1ceaaaa093e387b3f5959359",
    "fb5f1ac4d74cc6fe4d5d9bc47a95f4d636afba7baad0a3d5ecbfdaf3ddd50407"
  ]
});
function runtimeDigest(root){
 const hash=crypto.createHash("sha256"),html=fs.readFileSync(path.join(root,"index.html"));
 hash.update(html);
 const files=[...html.toString().matchAll(/src="(src\/[^"]+\.js)"/g)].map(m=>m[1]);
 for(const file of files){const bytes=fs.readFileSync(path.join(root,file));hash.update(file+"\0"+bytes.length+"\0");hash.update(bytes)}
 return hash.digest("hex");
}
const recognizes=(base,current)=>base===BASE&&current===CURRENT;
function gameplayParity(base,current,baseDigest,currentDigest,st,resume){
 if(!recognizes(baseDigest,currentDigest)||!Object.hasOwn(STATES,st)||typeof resume!=="boolean")return null;
 if(base.st!==st||current.st!==st||base.resume!==resume||current.resume!==resume)return null;
 const [before,after]=STATES[st];
 return base.hash===before&&current.hash===after?"exact reviewed gameplay transition":null;
}
module.exports={runtimeDigest,recognizes,gameplayParity,BASE,CURRENT,STATES};
