"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),cp=require("node:child_process"),http=require("node:http"),net=require("node:net"),{EventEmitter}=require("node:events");
const {stopOwnedChild,stopOwnedTree,closeHttpServer}=require("../candidate-qa/owned-cleanup.cjs");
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

test("Windows CMD wrapper shutdown targets only exact owned process tree before releasing inherited handles",async()=>{
 const c=new EventEmitter(),calls=[];c.pid=45678;c.exitCode=c.signalCode=null;c.stdout={destroy:()=>calls.push("stdout")};c.stderr={destroy:()=>calls.push("stderr")};c.unref=()=>calls.push("unref");c.kill=()=>{throw Error("must not kill only wrapper")};
 await stopOwnedTree(c,50,"win32",(file,args,opts)=>{calls.push(require("node:path").win32.basename(file),args);assert.match(file,/System32[\\/]taskkill\.exe$/i);assert.equal(opts.timeout,50);assert.equal(opts.windowsHide,true);queueMicrotask(()=>{c.exitCode=0;c.emit("exit")});return {status:0}});
 assert.deepEqual(calls,["taskkill.exe",["/PID","45678","/T","/F"],"stdout","stderr","unref"]);
});
test("Windows failed exact-tree cleanup is bounded and fail-closed",async()=>{
 const c=new EventEmitter();c.pid=45679;c.exitCode=c.signalCode=null;c.unref=()=>{};await assert.rejects(stopOwnedTree(c,15,"win32",()=>({status:1})),/tree did not exit/);assert.equal(c.listenerCount("exit"),0);
});
