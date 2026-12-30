"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const load=require("../tools/qa/play/preview-load").previewLoader();

// Controlled allocator stress, not a natural career: #1163 concentrates Dana draws on Robin.
// Seed 338 makes 72 Dana/Robin draws for only 69 available surnames.
test("new-career name allocation keeps 1,500 generated people distinct without new random draws",()=>{
 const g=load();
 const result=JSON.parse(g.run("JSON.stringify((()=>{G={fnm:1,me:{nm:'Dana Whitfield'},leg:[]};R=338;const seen=new Set(),duplicates=[],clashes=[];for(let i=0;i<1500;i++){const nm=newName(),key=nm.toLowerCase();if(seen.has(key))duplicates.push(nm);if(nm.split(' ')[0]==='Dana'||surOf({nm})==='whitfield')clashes.push(nm);seen.add(key);G.leg.push({nm})}return {duplicates,clashes,count:seen.size,rng:R}})())"));
 assert.deepEqual(result,{duplicates:[],clashes:[],count:1500,rng:1434267754});
});

test("exhaustion fallback respects name kind, excluded surnames, legacy flag and deterministic replay",()=>{
 const g=load();
 const result=JSON.parse(g.run("JSON.stringify((()=>{G={fnm:1,me:{nm:'Dana Whitfield'},leg:LN.filter(n=>n!=='Whitfield').map(n=>({nm:'Robin '+n}))};R=42;const saved=JSON.stringify(G),avoid=new Set(['walker']),first=freeName('Robin','Walker',avoid);G=JSON.parse(saved);const replay=freeName('Robin','Walker',avoid);delete G.fnm;const legacy=freeName('Robin','Walker',avoid);G={fnm:1,me:{nm:'Dana Whitfield'},leg:[]};return {first,replay,legacy,ordinary:freeName('Robin','Walker',avoid),kind:FEMN.has(first.split(' ')[0]),rng:R}})())"));
 assert.deepEqual(result,{first:"Elena Nguyen",replay:"Elena Nguyen",legacy:"Robin Walker",ordinary:"Robin Nguyen",kind:true,rng:42});
});

for(const cfg of [{st:"OH",pt:"D",sd:338,nm:"Dana Whitfield",start:"citizen",age:40},{st:"TX",pt:"R",sd:43,nm:"Marcus Bell",start:"organizer",age:40}])test(cfg.st+" "+cfg.start+" natural first-quarter name/save replay",()=>{
 const g=load();
 g.run("render=()=>{};newGame(__qaData);G.intro=0;G.mm=[]",cfg);
 const saved=g.run("saveText()");
 const action=()=>JSON.parse(g.run("JSON.stringify((()=>{G.mm=[];tick(1);const taken=namesTaken(),nm=newName();return {q:G.n.q,off:G.off,flag:G.fnm,roster:[...taken].sort(),nextName:nm,collision:taken.has(nm.toLowerCase()),rng:R}})())"));
 const first=action();
 assert.equal(first.q,1);
 assert.equal(first.flag,1);
 assert.equal(first.collision,false);
 assert.equal(g.run("loadText(__qaData)",saved),true);
 assert.deepEqual(action(),first);
});
