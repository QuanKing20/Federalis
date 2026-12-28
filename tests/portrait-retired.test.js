"use strict";
// The owner removed these six identities (portrait review, December 2026). No shipped catalog may offer them again.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..","desktop-preview");
const RETIRED=["studio0015","studio0017","studio0018","studio0019","studio0024","studio0028"];
const CATALOGS=["assets/portraits/index.js","assets/portraits/overlay-catalog.js","src/ch102-art-catalog.js","src/chamber-ch57-catalog.js"];
test("retired portraits are in no desktop catalog",()=>{
  for(const f of CATALOGS){const s=fs.readFileSync(path.join(root,f),"utf8");
    assert.ok(/"?i"?\s*:\s*"/.test(s),f+" no longer looks like a catalog");
    for(const id of RETIRED)assert.ok(!s.includes('"'+id+'"'),id+" is still in "+f);}
});
