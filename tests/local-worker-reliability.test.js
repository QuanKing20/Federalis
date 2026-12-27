"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const board=require("../tools/republic-inbox.cjs"),resource=require("../tools/local-workers/resource.cjs"),ai=require("../tools/local-workers/critique.cjs"),{sha}=require("../tools/local-workers/core.cjs");
const row=(id,body)=>({id,body,user:{login:"QuanKing20"},created_at:"t",updated_at:"t"});
test("one fresh GitHub pagination reads all pages, never treats stale or edited comments as authorization",()=>{
 const request=row(1,"R1 chatgpt localqa example REQUEST CHECK #1 abc"),ack=row(2,"R1 localqa chatgpt example ACK checking");
 let calls=0;const tasks=board.read(args=>{calls++;assert.deepEqual(args,["repos/QuanKing20/Republic/issues/856/comments?per_page=100","--paginate","--slurp"]);return [[request],[{...ack,id:3,updated_at:"changed"},request],[ack]]});
 assert.equal(calls,1);assert.equal(tasks.get("example").status,"ACK");
 assert.throws(()=>board.read(()=>[[request],[{...request,body:"R1 chatgpt localqa example CANCEL edited"}]]),/changed-during-read/);
 assert.throws(()=>board.read(()=>[request]),/invalid-response/);
 assert.throws(()=>board.read(()=>[]),/invalid-response/);
 assert.throws(()=>board.read(()=>[[{body:"bad"}]]),/invalid-response/);
});
test("GitHub failures distinguish DNS, credentials, access, rate limit, timeout and missing CLI without leaking raw errors",()=>{
 for(const [p,reason] of [[{status:1,stderr:"lookup api.github.com: no such host SECRET"},"dns"],[{status:1,stderr:"HTTP 401: bad credentials SECRET"},"auth"],[{status:1,stderr:"HTTP 403 SECRET"},"access"],[{status:1,stderr:"HTTP 429: rate limit SECRET"},"rate-limit"],[{status:null,error:{code:"ETIMEDOUT"}},"timeout"],[{status:null,error:{code:"ENOENT"}},"cli-missing"],[{status:1,stderr:"connection refused SECRET"},"connection"]]){
  assert.equal(board.failure(p),reason);assert.throws(()=>board.gh(["user"],undefined,()=>p),e=>e.message.includes(`[${reason}]`)&&!e.message.includes("SECRET"));
 }
 assert.throws(()=>board.gh(["user"],undefined,()=>({status:0,stdout:"not json"})),/invalid-response/);
 assert.deepEqual(board.gh(["user"],undefined,()=>({status:0,stdout:'{"login":"owner"}'})),{login:"owner"});
});
test("resource guards defer when RAM or GPU is pressured and support systems without NVIDIA",()=>{
 const mib=1024*1024;
 assert.equal(resource.memoryReady(800*mib).reason,"memory-pressure");
 assert.equal(resource.inferenceReady(800*mib,()=>{throw Error("must not probe GPU")}).reason,"memory-pressure");
 assert.equal(resource.inferenceReady(3500*mib,()=>({status:0,stdout:"640\r\n"})).reason,"vram-pressure");
 assert.ok(resource.inferenceReady(3500*mib,()=>({status:0,stdout:"6000\n"})).ok);
 assert.ok(resource.inferenceReady(3500*mib,()=>({status:1,stderr:"missing"})).ok);
});
test("deferred AI preserves real cached observations; incomplete advice is discarded, not invented",async()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),"republic-worker-guard-"));
 try{
  const rows=["Office-1440","People-1280"].map(file=>{const b=Buffer.from(file);fs.writeFileSync(path.join(folder,file+".png"),b);return {visual:{file,hash:sha(b),quality:"clear",issues:[]}}});
  const model="qwen3-vl:8b-instruct";fs.writeFileSync(path.join(folder,"vision-progress.json"),JSON.stringify({"Office-1440":{hash:rows[0].visual.hash,model,observation:"Office summary"}}));
  let called=0;const request=async(url)=>{called++;return url.endsWith("tags")?{json:async()=>({models:[{name:model}]})}:url.endsWith("show")?{json:async()=>({capabilities:["vision"]})}:{json:async()=>({response:JSON.stringify({location:"People roster",observation:"Names remain visible",problem:"Unpaired suggestion",fix:""})})}};
  let status=await ai.critique(rows,folder,request,10000,()=>({ok:false,reason:"vram-pressure"}));assert.equal(called,0);assert.equal(status.state,"deferred");assert.equal(status.reviewed,1);assert.deepEqual(status.pending,["People-1280"]);
  status=await ai.critique(rows,folder,request,10000,()=>({ok:true}));assert.equal(called,3);assert.equal(status.state,"complete");assert.equal(status.reviewed,2);assert.equal(status.errors["advice-discarded"],1);assert.ok(rows[1].visual.observation.includes("Names remain visible"));assert.equal(rows[1].visual.advice,undefined);
  const saved=JSON.parse(fs.readFileSync(path.join(folder,"vision-progress.json")));assert.ok(saved["People-1280"].observation);assert.equal(saved["People-1280"].advice,undefined);
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
});
test("preview snapshots request only absent unique Git blobs",()=>{
 const {missingObjects}=require("../tools/local-workers/worker.cjs");const a="a".repeat(40),b="b".repeat(40),c="c".repeat(40);
 assert.deepEqual(missingObjects([a,b,c,b],a+"\r\n"+c+"\n"),[b]);assert.deepEqual(missingObjects([a],a),[]);assert.throws(()=>missingObjects([a],"bad"),/Invalid/);
});
test("in-place updater preserves existing reports/dependencies and fails before writing if any source is missing",()=>{
 const {replaceWorkerFiles,withUpdateLock}=require("../tools/local-workers/manage.cjs"),folder=fs.mkdtempSync(path.join(os.tmpdir(),"republic-worker-update-"));
 try{const src=path.join(folder,"src"),dst=path.join(folder,"dst"),state=path.join(dst,"worker-data");for(const d of [path.join(src,"tools"),path.join(dst,"tools"),path.join(dst,"node_modules"),state])fs.mkdirSync(d,{recursive:true});
 const f="tools/run.cjs";fs.writeFileSync(path.join(src,f),"new");fs.writeFileSync(path.join(dst,f),"old");fs.writeFileSync(path.join(state,"report.json"),"evidence");fs.writeFileSync(path.join(dst,"node_modules","sentinel"),"kept");
 assert.throws(()=>replaceWorkerFiles(src,dst,[f,"tools/missing.cjs"]));assert.equal(fs.readFileSync(path.join(dst,f),"utf8"),"old");assert.throws(()=>replaceWorkerFiles(src,dst,["tools/../escape.cjs"]),/Invalid/);
 assert.equal(withUpdateLock(state,()=>{assert.ok(fs.existsSync(path.join(state,"running.lock")));return replaceWorkerFiles(src,dst,[f])}),1);assert.ok(!fs.existsSync(path.join(state,"running.lock")));assert.equal(fs.readFileSync(path.join(dst,f),"utf8"),"new");assert.equal(fs.readFileSync(path.join(state,"report.json"),"utf8"),"evidence");assert.equal(fs.readFileSync(path.join(dst,"node_modules","sentinel"),"utf8"),"kept");
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
});

test("vision defers mid-scan, rejects unsupported cache metadata, and identifies recapture needs",async()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),"republic-worker-recapture-"));
 try{
 const rows=["Office-1440","People-1280","State-1440"].map(file=>{const b=Buffer.from(file);fs.writeFileSync(path.join(folder,file+".png"),b);return {visual:{file,hash:sha(b),quality:"clear",issues:[]}}});
 fs.writeFileSync(path.join(folder,"vision-progress.json"),JSON.stringify({"Office-1440":{hash:rows[0].visual.hash,model:"unsupported-model",observation:"not verified"}}));
 let calls=0,checks=0;const request=async url=>url.endsWith("tags")?{json:async()=>({models:[{name:"qwen3-vl:8b-instruct"}]})}:url.endsWith("show")?{json:async()=>({capabilities:["vision"]})}:(calls++,{json:async()=>({response:JSON.stringify({location:"Region",observation:"Clear",problem:"",fix:""})})});
 let status=await ai.critique(rows,folder,request,10000,()=>({ok:false,reason:"memory-pressure"}));assert.equal(status.reviewed,0);
 status=await ai.critique(rows,folder,request,10000,()=>++checks<=2?{ok:true}:{ok:false,reason:"vram-pressure"});assert.equal(calls,1);assert.equal(status.state,"deferred");assert.equal(status.reviewed,1);assert.equal(status.pending.length,2);assert.equal(status.reason,"vram-pressure");
 fs.writeFileSync(path.join(folder,"State-1440.png"),"tampered");status=await ai.critique(rows,folder,request,10000,()=>({ok:true}));assert.equal(status.reviewed,2);assert.equal(status.state,"recapture-required");assert.deepEqual(status.pending,["State-1440"]);assert.deepEqual(status.recapture,["State-1440"]);
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
});

test("resident model credit is restricted to the exact warmed local model with separate GPU headroom",async()=>{
 const model="qwen3-vl:8b-instruct",mib=1024*1024,probe=()=>({ok:false,reason:"vram-pressure",vramMiB:1800,freeMiB:4000});let calls=0;
 const request=async()=>{calls++;return {json:async()=>({models:[{name:model,size_vram:4400*mib}]})}};
 assert.ok((await resource.inferenceForModel(model,request,probe)).ok);assert.equal(calls,1);
 assert.equal((await resource.inferenceForModel(undefined,request,probe)).ok,false);assert.equal(calls,1);
 assert.equal((await resource.inferenceForModel(model,request,()=>({...probe(),vramMiB:624}))).ok,false);assert.equal(calls,1);
 for(const models of [[{name:"qwen3-vl:4b",size_vram:4400*mib}],[{name:model,size_vram:4400*mib,remote_host:"elsewhere"}],[{name:model,size_vram:4400*mib},{name:"other"}]])assert.equal((await resource.inferenceForModel(model,async()=>({json:async()=>({models})}),probe)).ok,false);
});
test("local developer advisory does not submit source to an unverified remote alias",async()=>{
 const {suggest}=require("../tools/local-workers/worker.cjs");let submitted=0;
 const result=await suggest("unused","diff",async url=>url.endsWith("tags")?{json:async()=>({models:[{name:"qwen3.5:9b"}]})}:url.endsWith("show")?{json:async()=>({remote_model:"cloud",capabilities:["completion"]})}:(submitted++,{json:async()=>({response:"unexpected"})}));
 assert.equal(result,"no verified local model");assert.equal(submitted,0);
});

test("vision resume completes newest exact QA preview before old drafts and developer duplicates",async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"republic-vision-priority-"));
 try{
  const routes=["Office","Stories","People","Elections","Legislature","Draft","Laws","Executive","Courts","Justice","State","Economy","Energy","News","History"];
  const rev="a".repeat(40),stale="b".repeat(40);
  function create(n,layout,head=rev){
   const folder=path.join(dir,"reports",n+"-"+head,layout);
   fs.mkdirSync(folder,{recursive:true});
   const rows=routes.flatMap(route=>[1440,1280].map(width=>{
    const file=route+"-"+width,b=Buffer.from(n+layout+file);
    fs.writeFileSync(path.join(folder,file+".png"),b);
    return {route,width,count:0,visual:{file,hash:sha(b),issues:[],score:100,scores:{}}};
   }));
   fs.writeFileSync(path.join(folder,"inspection.json"),JSON.stringify({rows,info:{status:{state:"partial",reviewed:0},hard:0,count:0,counts:{},routes:[],change:null}}));
   return folder;
  }
  const old=create(923,"layout"),dev=create(956,"dev-layout"),latest=create(956,"layout"),moved=create(959,"layout",stale);
  const receipts=[],api={pull:()=>({state:"open",head:{sha:rev,repo:{full_name:"QuanKing20/Republic"}}}),receipt:(k)=>receipts.push(k)};
  let calls=0;
  const request=async url=>url.endsWith("tags")?{json:async()=>({models:[{name:"qwen3-vl:8b-instruct"}]})}:url.endsWith("show")?{json:async()=>({capabilities:["vision"]})}:(calls++,{json:async()=>({response:JSON.stringify({location:"Panel",observation:"Visible",problem:"",fix:""})})});
  const reviewed=folder=>JSON.parse(fs.readFileSync(path.join(folder,"inspection.json"))).info.status.reviewed;
  await ai.resume(dir,api,request);
  assert.equal(calls,30);assert.equal(reviewed(latest),30);assert.equal(reviewed(old),0);assert.equal(reviewed(dev),0);assert.equal(reviewed(moved),0);
  await ai.resume(dir,api,request);
  assert.equal(calls,60);assert.equal(reviewed(dev),30);assert.equal(reviewed(old),0);
  await ai.resume(dir,api,request);
  assert.equal(calls,90);assert.equal(reviewed(old),30);assert.equal(reviewed(moved),0);
  assert.match(receipts[0],/^vision-956-/);assert.match(receipts[1],/^dev-vision-956-/);assert.match(receipts[2],/^vision-923-/);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test("portrait GPU reservation wins over free VRAM and warm model credit, and bridges queue gaps",async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"republic-art-guard-"));let requests=[];
 try{
  const marker=path.join(dir,"gpu-reserved");fs.writeFileSync(marker,"pilot");
  const fake=async url=>{requests.push(url);return {json:async()=>({queue_running:[],queue_pending:[]})}};
  assert.equal((await resource.artReady(fake,dir,1000)).reason,"portrait-gpu-reserved");assert.equal(requests.length,0);fs.unlinkSync(marker);
  const busy=async url=>{requests.push(url);return {json:async()=>({queue_running:url.includes("8189")?[[1]]:[],queue_pending:[]})}};
  assert.equal((await resource.artReady(busy,dir,1000)).reason,"comfyui-active");assert.ok(requests.includes("http://127.0.0.1:8189/queue"));
  assert.equal((await resource.artReady(fake,dir,1001)).reason,"comfyui-cooldown");
  assert.ok((await resource.artReady(fake,dir,1000+resource.ART_COOLDOWN_MS+1)).ok);
  const offline=async()=>{throw Error("connection refused")};assert.ok((await resource.artReady(offline,dir,1000+resource.ART_COOLDOWN_MS+1)).ok);
  const pending=async()=>({json:async()=>({queue_running:[],queue_pending:[[1]]})});assert.equal((await resource.artReady(pending,dir,200000)).reason,"comfyui-active");
  let modelCalls=0,probes=0;
  const result=await resource.inferenceForModel("qwen3-vl:8b-instruct",async()=>{modelCalls++;return {}},()=>{probes++;return {ok:true}},()=>({ok:false,reason:"portrait-gpu-reserved"}));
  assert.equal(result.reason,"portrait-gpu-reserved");assert.equal(modelCalls,0);assert.equal(probes,0);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
