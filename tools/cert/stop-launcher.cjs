"use strict";
const cp=require("node:child_process"),path=require("node:path");
const {stopOwnedChild}=require("../../candidate-qa/owned-cleanup.cjs");

// Only the extracted Windows package test starts a batch wrapper. Its Node
// server inherits both pipes. Waiting for the wrapper's exit alone can hang
// the runner and leave the next save test unable to bind the fixed origin.
async function stopLauncher(child,{platform=process.platform,run=cp.execFileSync,ms=5000}={}){
 if(!child)return;
 if(platform!=="win32")return stopOwnedChild(child);
 const exited=child.exitCode!=null||child.signalCode!=null;
 // Never target a PID once the wrapper has exited. Its inherited pipes
 // may still be live, even though the wrapper has emitted exit.
 if(exited&&[child.stdout,child.stderr].every(s=>!s||s.closed))return;
 if(!exited&&(!Number.isSafeInteger(child.pid)||child.pid<=0))throw Error("Missing launcher PID");
 const tool=path.win32.join(process.env.SystemRoot||"C:\\Windows","System32","taskkill.exe");
 let timer,done;
 const closed=new Promise((resolve,reject)=>{
  done=resolve;
  child.once("close",done);
  timer=setTimeout(()=>reject(Error("Launcher pipes did not close")),ms);
 });
 try{
  if(!exited)run(tool,["/pid",String(child.pid),"/t","/f"],{stdio:"ignore",windowsHide:true,timeout:ms});
  await closed;
 }catch(error){
  clearTimeout(timer);
  // Do not leave the harness waiting on pipes if Windows refuses cleanup.
  child.stdout?.destroy();child.stderr?.destroy();
  await stopOwnedChild(child);
  throw error;
 }finally{
  clearTimeout(timer);child.removeListener("close",done);
 }
}
module.exports={stopLauncher};
