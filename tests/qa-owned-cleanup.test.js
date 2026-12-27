"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),cp=require("node:child_process"),http=require("node:http"),net=require("node:net"),{EventEmitter}=require("node:events");
const {stopOwnedChild,closeHttpServer,removeOwnedProfile}=require("../candidate-qa/owned-cleanup.cjs");
test("only the launched QA process is terminated; already closed process is harmless",async()=>{
 const c=cp.spawn(process.execPath,["-e","setInterval(()=>{},1000)"],{windowsHide:true,stdio:["ignore","pipe","pipe"]});
 await new Promise((resolve,reject)=>{c.once("spawn",resolve);c.once("error",reject)});
 await stopOwnedChild(c,4000);assert.ok(c.exitCode!=null||c.signalCode!=null);await stopOwnedChild(c,100);
});
test("failure to stop the owned child is bounded and fails closed",async()=>{
 const c=new EventEmitter(),calls=[];c.exitCode=c.signalCode=null;c.kill=k=>calls.push(k);c.unref=()=>calls.push("unref");c.stdout={destroy:()=>calls.push("stdout")};
 await assert.rejects(stopOwnedChild(c,15),/did not exit/);assert.deepEqual(calls,["SIGTERM","SIGKILL","stdout","unref"]);assert.equal(c.listenerCount("exit"),0);
});
test("owned HTTP server closes even with a live keep-alive socket",async()=>{
 const s=http.createServer((req,res)=>{res.writeHead(200,{"Connection":"keep-alive"});res.end("ok")});await new Promise(r=>s.listen(0,"127.0.0.1",r));
 const socket=net.connect(s.address().port,"127.0.0.1");socket.on("error",()=>{});await new Promise(r=>socket.once("connect",r));
 socket.write("GET / HTTP/1.1\r\nHost: localhost\r\nConnection: keep-alive\r\n\r\n");await new Promise(r=>socket.once("data",r));
 await closeHttpServer(s,500);assert.equal(s.listening,false);socket.destroy();await closeHttpServer(s,100);
});

test("transient Windows profile locks are retried; actual cleanup still succeeds",async()=>{
 const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"ch151-cleanup-")),calls=[],delays=[];
 fs.writeFileSync(path.join(dir,"chrome_debug.log"),"test");
 await removeOwnedProfile(dir,{remove:async(target,options)=>{
  calls.push(target);assert.deepEqual(options,{recursive:true,force:true});
  if(calls.length<=2)throw Object.assign(Error("locked"),{code:"EBUSY"});
  await fs.promises.rm(target,options);
 },delay:async ms=>delays.push(ms)});
 assert.deepEqual(delays,[100,200]);assert.equal(calls.length,3);assert.equal(fs.existsSync(dir),false);
});
test("permanent profile cleanup failures stay red and unrelated paths are refused",async()=>{
 const os=require("node:os"),path=require("node:path");
 const dir=path.join(os.tmpdir(),"ch151-cleanup-permanent"),delays=[];let calls=0;
 await assert.rejects(removeOwnedProfile(dir,{remove:async()=>{calls++;throw Object.assign(Error("still locked"),{code:"EBUSY"})},delay:async ms=>delays.push(ms)}),/still locked/);
 assert.equal(calls,9);assert.equal(delays.reduce((a,b)=>a+b,0),3600);
 await assert.rejects(removeOwnedProfile(os.tmpdir(),{remove:async()=>assert.fail("must not remove")}),/Not a disposable/);
 await assert.rejects(removeOwnedProfile(dir,{remove:async()=>{throw Object.assign(Error("denied"),{code:"EACCES"})},delay:async()=>assert.fail("must not retry")}),/denied/);
});
