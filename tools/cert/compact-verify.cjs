"use strict";
// Verify offsets independently from the generated launcher. Reconstruct the
// byte boundaries from the checked-out runtime, never from the compact index.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const H=require("../../candidate-qa/ch151-save-helpers.cjs");
const source=path.resolve(__dirname,"../../desktop-preview"),profile="tools/runtime-profile/";
function compactState(root){
 const state=H.packageState(source);
 assert.ok(state.inventoryPinValid);assert.deepEqual(state.staleInventoryEntries,[]);
 const read=name=>fs.readFileSync(path.join(root,name));
 const raw=read(profile+"inventory.json");
 assert.equal(H.sha(raw),state.inventoryPin);
 const manifest=JSON.parse(raw);
 for(const file of ["START-REPUBLIC.cmd",profile+"desktop.cjs",...Object.keys(manifest).filter(k=>k.endsWith(".txt"))])
  assert.ok(read(file).equals(fs.readFileSync(path.join(source,file))),file);
 const fd=fs.openSync(path.join(root,"Republic.dat"),"r");
 try{
  let at=0;const buf=Buffer.alloc(1024*1024);
  for(const [file,digest] of Object.entries(manifest)){
   const size=fs.statSync(path.join(source,file)).size;
   const bytes=size<=buf.length?buf.subarray(0,size):Buffer.alloc(size);
   let n=0;
   while(n<size){
    const got=fs.readSync(fd,bytes,n,size-n,at+n);assert.ok(got,file);n+=got;
   }
   assert.equal(H.sha(bytes),digest,file);at+=size;
  }
  assert.equal(fs.fstatSync(fd).size,at);
 }finally{fs.closeSync(fd)}
 return state;
}
async function verifyHTTP(root){
 assert.equal(H.sha(fs.readFileSync(path.join(root,profile+"launch.cjs"))),fs.readFileSync(process.argv[3],"ascii").trim(),"generated launcher mismatch");
 compactState(root);
 const inv=JSON.parse(fs.readFileSync(path.join(source,profile+"inventory.json")));
 const api=require(path.join(root,profile+"launch.cjs")),app=api.start(root,{desktop:true,testPort:49547});
 await app.listen();
 try{
  const keys=Object.keys(inv);
  for(let i=0;i<keys.length;i+=6)await Promise.all(keys.slice(i,i+6).map(async file=>{
   const r=await fetch(app.origin+"/"+file.split("/").map(encodeURIComponent).join("/"));
   assert.equal(r.status,200,file);
   assert.equal(H.sha(Buffer.from(await r.arrayBuffer())),inv[file],file);
  }));
  for(const k of ["Republic.dat","tools/runtime-profile/launch.cjs"]){
   const r=await fetch(app.origin+"/"+k);assert.equal(r.status,404);await r.arrayBuffer();
  }
  console.log("Verified compact resources over HTTP",keys.length);
 }finally{app.server.close();app.server.closeAllConnections()}
}
module.exports={compactState};
if(require.main===module)verifyHTTP(path.resolve(process.argv[2])).catch(e=>{console.error(e);process.exitCode=1});
