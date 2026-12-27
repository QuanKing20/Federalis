"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const {runtimeDigest,recognizes,gameplayParity,BASE,CURRENT,STATES}=require("../tools/cert/gameplay-transition.cjs");
for(const st of Object.keys(STATES))for(const resume of [false,true])test("exact gameplay transition "+st+" "+resume,()=>{
 const [before,after]=STATES[st],a={st,resume,hash:before},b={st,resume,hash:after};
 assert.equal(gameplayParity(a,b,BASE,CURRENT,st,resume),"exact reviewed gameplay transition");
 assert.equal(gameplayParity(a,b,"bad",CURRENT,st,resume),null);
 assert.equal(gameplayParity(a,b,BASE,"bad",st,resume),null);
 assert.equal(gameplayParity({...a,hash:"bad"},b,BASE,CURRENT,st,resume),null);
 assert.equal(gameplayParity(a,{...b,hash:"bad"},BASE,CURRENT,st,resume),null);
 assert.equal(gameplayParity(a,{...b,hash:before},BASE,CURRENT,st,resume),null);
 assert.equal(gameplayParity(a,b,BASE,CURRENT,"XX",resume),null);
 assert.equal(gameplayParity(a,b,BASE,CURRENT,st,!resume),null);
 assert.equal(gameplayParity(a,b,BASE,CURRENT,st,undefined),null);
});
test("script digest binds script bytes and loader order, and rejects other pairs",()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),"gameplay-digest-"));
 try{
  fs.mkdirSync(path.join(root,"src"));const write=(name,text)=>fs.writeFileSync(path.join(root,name),text);
  write("src/a.js","const a=1;");write("src/b.js","const b=2;");write("index.html",'<script src="src/a.js"></script><script src="src/b.js"></script>');
  const original=runtimeDigest(root);write("src/b.js","const b=3;");assert.notEqual(runtimeDigest(root),original);write("src/b.js","const b=2;");
  write("index.html",'<script src="src/b.js"></script><script src="src/a.js"></script>');assert.notEqual(runtimeDigest(root),original);
  assert.equal(recognizes(original,CURRENT),false);assert.equal(recognizes(BASE,original),false);
 }finally{fs.rmSync(root,{recursive:true,force:true})}
});
