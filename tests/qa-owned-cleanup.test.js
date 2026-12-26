"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),cp=require("node:child_process"),http=require("node:http"),net=require("node:net"),{EventEmitter}=require("node:events");
const {stopOwnedChild,closeHttpServer}=require("../candidate-qa/owned-cleanup.cjs");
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
