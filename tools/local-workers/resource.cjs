"use strict";
const os=require("node:os"),fs=require("node:fs"),path=require("node:path"),{spawnSync}=require("node:child_process");
const MiB=1024*1024,MIN_FREE_MIB=1536,MIN_VRAM_MIB=4096;
function memoryReady(freeBytes=os.freemem()){
 const freeMiB=Math.floor(freeBytes/MiB);
 return Number.isFinite(freeMiB)&&freeMiB>=MIN_FREE_MIB?{ok:true,freeMiB}:{ok:false,reason:"memory-pressure",freeMiB};
}
function inferenceReady(freeBytes=os.freemem(),runner=spawnSync){
 const ram=memoryReady(freeBytes);if(!ram.ok)return ram;
 let gpu;try{gpu=runner("nvidia-smi",["--query-gpu=memory.free","--format=csv,noheader,nounits"],{encoding:"utf8",timeout:2000,windowsHide:true,shell:false})}catch{return ram}
 if(gpu.status!==0)return ram;
 const free=String(gpu.stdout||"").trim().split(/\r?\n/).filter(x=>/^\s*\d+\s*$/.test(x)).map(Number);
 if(!free.length)return ram;
 const vramMiB=Math.max(...free);
 return vramMiB>=MIN_VRAM_MIB?{...ram,vramMiB}:{...ram,ok:false,reason:"vram-pressure",vramMiB};
}
// Reserve the GPU for the local portrait pilot, including short scheduling gaps
// between ComfyUI frames. The optional marker can cover the whole pilot batch.
// Only fixed loopback ports are queried; a non-running ComfyUI is not an error.
const ART_COOLDOWN_MS=120000,ART_PORTS=[8189,8188];
async function artReady(request=fetch,stateDir=path.resolve(__dirname,"../../worker-data"),now=Date.now()){
 const marker=path.join(stateDir,"gpu-reserved"),cooldown=path.join(stateDir,"art-busy-until.json");
 if(fs.existsSync(marker))return {ok:false,reason:"portrait-gpu-reserved"};
 const active=await Promise.all(ART_PORTS.map(async port=>{
  try{
   const r=await request("http://127.0.0.1:"+port+"/queue",{redirect:"error",signal:AbortSignal.timeout(1000)});
   if(r.ok===false)return false;
   const q=await r.json();
   return Array.isArray(q?.queue_running)&&Array.isArray(q?.queue_pending)&&!!(q.queue_running.length||q.queue_pending.length);
  }catch{return false}
 }));
 if(active.some(Boolean)){
  try{fs.mkdirSync(stateDir,{recursive:true});fs.writeFileSync(cooldown,JSON.stringify({until:now+ART_COOLDOWN_MS}))}catch{}
  return {ok:false,reason:"comfyui-active"};
 }
 try{
  const until=JSON.parse(fs.readFileSync(cooldown,"utf8")).until;
  if(Number.isFinite(until)&&until>now&&until<=now+ART_COOLDOWN_MS)return {ok:false,reason:"comfyui-cooldown"};
 }catch{}
 // Re-check manual marker in case the art owner reserved the GPU during the probe.
 return fs.existsSync(marker)?{ok:false,reason:"portrait-gpu-reserved"}:{ok:true};
}
// Only reuse capacity occupied by the exact, already-active local model from this scan.
// Keep real headroom for tensors and other workloads; never credit unrelated or remote models.
async function inferenceForModel(model,request=fetch,probe=inferenceReady,artProbe=request===fetch?artReady:()=>({ok:true})){
 const art=await artProbe();if(!art.ok)return art;
 const ready=probe();if(ready.ok||ready.reason!=="vram-pressure"||!model||ready.vramMiB<1024)return ready;
 try{
  const vision=require('./vision.cjs');if(!vision.local({name:model}))return ready;
  const res=await request('http://127.0.0.1:11434/api/ps',{redirect:'error',signal:AbortSignal.timeout(2000)});if(res.ok===false)return ready;
  const data=await res.json(),models=data.models;if(!Array.isArray(models)||models.length!==1)return ready;
  const resident=models[0];if(!vision.local(resident)||resident.name!==model||!Number.isSafeInteger(resident.size_vram)||resident.size_vram<=0)return ready;
  const residentMiB=Math.floor(resident.size_vram/MiB);
  if(ready.vramMiB+residentMiB>=MIN_VRAM_MIB)return {...ready,ok:true,reason:undefined,residentMiB};
 }catch{}
 return ready;
}
module.exports={memoryReady,inferenceReady,inferenceForModel,artReady,ART_COOLDOWN_MS,MIN_FREE_MIB,MIN_VRAM_MIB};
