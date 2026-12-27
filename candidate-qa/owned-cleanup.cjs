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
// Native START-REPUBLIC.cmd is a wrapper: killing cmd.exe alone leaves the
// foreground Node server holding inherited pipes. Terminate only this exact
// spawned QA process tree (never a process name or system-wide search).
function releaseHandles(c){c.stdout?.destroy();c.stderr?.destroy();c.stdin?.destroy();c.unref()}
async function stopOwnedTree(c,ms=4000,platform=process.platform,runner=require('node:child_process').spawnSync){
 if(!c)return;
 if(platform!=="win32"){try{await stopOwnedChild(c,ms)}finally{if(exited(c))releaseHandles(c)}return}
 if(exited(c)){releaseHandles(c);return}
 if(!Number.isSafeInteger(c.pid)||c.pid<=0||c.pid===process.pid)throw Error("Invalid owned QA launcher PID");
 const wait=waitExit(c,ms);let result;
 try{const taskkill=require("node:path").win32.join(process.env.SystemRoot||"C:\\Windows","System32","taskkill.exe");result=runner(taskkill,["/PID",String(c.pid),"/T","/F"],{stdio:"ignore",timeout:ms,windowsHide:true})}catch{}
 const stopped=await wait;releaseHandles(c);
 if(!stopped||result?.status!==0)throw Error("Owned QA launcher tree did not exit cleanly");
}
async function closeHttpServer(server,ms=4000){
 if(!server?.listening)return;
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Owned QA HTTP server did not close")),ms);
  server.close(e=>{clearTimeout(timer);if(e&&e.code!=="ERR_SERVER_NOT_RUNNING")reject(e);else resolve()});
  server.closeIdleConnections?.();server.closeAllConnections?.();
 });
}
module.exports={stopOwnedChild,stopOwnedTree,closeHttpServer,waitExit};
