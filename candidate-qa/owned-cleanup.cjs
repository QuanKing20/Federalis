"use strict";
// QA only. Stop the exact child/server that the harness created, never search for or kill unrelated processes.
function exited(c){return c.exitCode!=null||c.signalCode!=null}
function waitExit(c,ms){
 if(exited(c))return Promise.resolve(true);
 return new Promise(resolve=>{
  let timer;const done=ok=>{clearTimeout(timer);c.removeListener("exit",onExit);resolve(ok)};
  const onExit=()=>done(true);c.once("exit",onExit);timer=setTimeout(()=>done(exited(c)),ms);
  if(exited(c))done(true);
 });
}
async function stopOwnedChild(c,ms=4000){
 if(!c||exited(c))return;
 let wait=waitExit(c,ms);try{c.kill("SIGTERM")}catch{};
 if(await wait)return;
 wait=waitExit(c,ms);try{c.kill("SIGKILL")}catch{};
 if(await wait)return;
 // A sandbox can reject process termination. Close only our own handles and
 // fail the gate instead of leaving the harness blocked after a green receipt.
 c.stdout?.destroy();c.stderr?.destroy();c.stdin?.destroy();c.unref();
 throw Error("Owned QA launcher did not exit after bounded termination attempts");
}
async function closeHttpServer(server,ms=4000){
 if(!server?.listening)return;
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Owned QA HTTP server did not close")),ms);
  server.close(e=>{clearTimeout(timer);if(e&&e.code!=="ERR_SERVER_NOT_RUNNING")reject(e);else resolve()});
  server.closeIdleConnections?.();server.closeAllConnections?.();
 });
}
// A Windows Chromium child may leave a temporary profile file locked briefly
// after ctx.close(). Retry only transient removal errors, on our disposable
// ch151 profile, and fail closed if removal still cannot be completed.
async function removeOwnedProfile(dir,{remove=require("node:fs").promises.rm,delay=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 const path=require("node:path"),os=require("node:os"),root=path.resolve(os.tmpdir()),target=path.resolve(dir);
 if(path.dirname(target)!==root||!path.basename(target).startsWith("ch151-"))throw Error("Not a disposable QA profile: "+target);
 for(let attempt=0;;attempt++){
  try{await remove(target,{recursive:true,force:true});return}
  catch(e){
   if(attempt>=8||!["EBUSY","EPERM","ENOTEMPTY","EMFILE","ENFILE"].includes(e.code))throw e;
   await delay(100*(attempt+1));
  }
 }
}
module.exports={stopOwnedChild,closeHttpServer,waitExit,removeOwnedProfile};
