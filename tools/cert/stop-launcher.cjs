"use strict";
const cp=require("node:child_process"),path=require("node:path");
const {stopOwnedChild}=require("../../candidate-qa/owned-cleanup.cjs");

// Only the extracted Windows package test starts a batch wrapper. Its Node
// server inherits both pipes. Waiting for the wrapper's exit alone can hang
// the runner and leave the next save test unable to bind the fixed origin.
async function stopLauncher(child,{platform=process.platform,run=cp.execFileSync,ms=5000}={}){
 if(!child||child.exitCode!=null||child.signalCode!=null)return;
 if(platform!=="win32")return stopOwnedChild(child);
 if(!Number.isSafeInteger(child.pid)||child.pid<=0)throw Error("Missing launcher PID");
 const tool=path.win32.join(process.env.SystemRoot||"C:\\Windows","System32","taskkill.exe");
 let timer,done;
 const closed=new Promise((resolve,reject)=>{
  done=resolve;
  child.once("close",done);
  timer=setTimeout(()=>reject(Error("Launcher pipes did not close")),ms);
 });
 try{
  run(tool,["/pid",String(child.pid),"/t","/f"],{stdio:"ignore",windowsHide:true,timeout:ms});
  await closed;
 }catch(error){
  // Do not leave the harness waiting on pipes if Windows refuses cleanup.
  child.stdout?.destroy();child.stderr?.destroy();
  await stopOwnedChild(child);
  throw error;
 }finally{
  clearTimeout(timer);child.removeListener("close",done);
 }
}
module.exports={stopLauncher};
