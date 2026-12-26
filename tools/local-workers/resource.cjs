"use strict";
const os=require("node:os"),{spawnSync}=require("node:child_process");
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
module.exports={memoryReady,inferenceReady,MIN_FREE_MIB,MIN_VRAM_MIB};
