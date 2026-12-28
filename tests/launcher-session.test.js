"use strict";
// Launcher robustness: the packaged inventory must list every file the page needs (a missing entry was a silent 404 in the casting preview),
// a second start must explain itself and never touch saves, the status/stop endpoints must be safe, and the page must report a closed launcher.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),http=require("http");
const root=path.join(__dirname,"..","desktop-preview"),prof=path.join(root,"tools","runtime-profile");
const {start,INVENTORY_SHA}=require(path.join(prof,"launch.cjs")),D=require(path.join(prof,"desktop.cjs"));
const walk=(d,base=d)=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name),base):[path.relative(base,path.join(d,e.name)).split(path.sep).join("/")]);
test("inventory lists every file index.html loads and every shipped src and asset file",()=>{
 const inv=JSON.parse(fs.readFileSync(path.join(prof,"inventory.json"),"utf8")),html=fs.readFileSync(path.join(root,"index.html"),"utf8");
 const refs=[...html.matchAll(/(?:src|href)="((?:src|assets)\/[^"?#]+)"/g)].map(m=>m[1]);
 assert.deepEqual(refs.filter(f=>!(f in inv)),[],"loaded by index.html but not in inventory.json (it would 404 in the launcher)");
 const shipped=[...walk(path.join(root,"src")).map(f=>"src/"+f),...walk(path.join(root,"assets")).map(f=>"assets/"+f)].filter(f=>f!=="assets/scenes/accuracy.json"); // accuracy.json is a source note, not loaded by the game
 assert.deepEqual(shipped.filter(f=>!(f in inv)),[],"on disk but not in inventory.json: run node tools/qa/repin.js <file>");
 assert.ok("src/session.js" in inv);
});
function listen(){const g=start(root,{desktop:true,testPort:0});return g.listen().then(()=>g)}
const call=(port,route,{method="GET",headers={}}={})=>new Promise((res,rej)=>{const r=http.request({host:"127.0.0.1",port,path:route,method,headers},x=>{let b="";x.on("data",d=>b+=d);x.on("end",()=>res({status:x.statusCode,body:b}))});r.on("error",rej);r.end()});
test("status names the build; stop refuses pages and plain requests, and obeys the second launcher",async()=>{
 const g=start(root,{desktop:true,testPort:47931});await g.listen();
 try{
  const s=await call(47931,"/__republic/status",{headers:{host:"127.0.0.1:47931"}});assert.equal(s.status,200);assert.equal(JSON.parse(s.body).build,INVENTORY_SHA.slice(0,8));
  assert.equal((await call(47931,"/__republic/stop",{method:"POST"})).status,403,"no header");
  assert.equal((await call(47931,"/__republic/stop",{method:"POST",headers:{"x-republic-stop":"1",origin:"http://evil.example"}})).status,403,"web pages are refused");
  assert.equal((await call(47931,"/__republic/stop",{method:"GET",headers:{"x-republic-stop":"1"}})).status,404,"stop is POST only");
 }finally{g.server.close()}
});
test("a second start: same build is reused, an older one is switched only after a yes, and saves are never mentioned as moved",async()=>{
 const logs=[],log=s=>logs.push(s);
 const same=await D.handleBusy("abcd1234",{log,probeFn:async()=>({status:200,body:JSON.stringify({app:"republic",build:"abcd1234",stop:true})}),ask:async()=>assert.fail("must not ask"),stopOld:()=>assert.fail("must not stop")});
 assert.equal(same,"same");assert.match(logs.join("\n"),/already running/);
 logs.length=0;let up=true;const calls=[];
 const probeFn=async(route,o={})=>{calls.push((o.method||"GET")+" "+route);if(route.endsWith("/stop")){up=false;return{status:200,body:"stopping"}}return up?{status:200,body:JSON.stringify({app:"republic",build:"old00000",stop:true})}:null};
 assert.equal(await D.handleBusy("abcd1234",{log,probeFn,ask:async()=>false,stopOld:()=>false,wait:async()=>{}}),"declined");assert.ok(!calls.some(c=>/stop/.test(c)),"no stop without a yes");
 assert.match(logs.join("\n"),/NOT affected/);
 assert.equal(await D.handleBusy("abcd1234",{log,probeFn,ask:async()=>true,stopOld:()=>false,wait:async()=>{}}),"switched");assert.ok(calls.some(c=>c==="POST /__republic/stop"));
 // an older version has no status page: fall back to stopping its node.exe, and nothing else
 up=true;const oldProbe=async(route)=>route.includes("status")?(up?{status:404,body:""}:null):{status:404,body:""};
 assert.equal(await D.handleBusy("abcd1234",{log,probeFn:oldProbe,ask:async()=>true,stopOld:()=>{up=false;return true},wait:async()=>{}}),"switched");
 assert.equal(await D.handleBusy("abcd1234",{log,probeFn:async()=>({status:404,body:""}),ask:async()=>true,stopOld:()=>false,wait:async()=>{}}),"declined");
});
test("Windows fallback only ever stops a node.exe that listens on the game port",()=>{
 const net="  Proto  Local Address  Foreign Address  State  PID\r\n  TCP    127.0.0.1:47725   0.0.0.0:0   LISTENING   4321\r\n  TCP    0.0.0.0:3000   0.0.0.0:0   LISTENING   99\r\n";
 assert.equal(D.parseNetstat(net),4321);assert.equal(D.parseNetstat(net,3001),null);
 const ran=[];const mk=name=>(f,a)=>{ran.push(f);return f==="netstat"?net:f==="tasklist"?`"${name}","4321","Console","1","50,000 K"\r\n`:""};
 assert.equal(D.stopOldNode({platform:"win32",exec:mk("chrome.exe")}),false);assert.ok(!ran.includes("taskkill"));
 assert.equal(D.stopOldNode({platform:"win32",exec:mk("node.exe")}),true);assert.ok(ran.includes("taskkill"));
 assert.equal(D.stopOldNode({platform:"linux",exec:()=>assert.fail("not on linux")}),false);
});
test("the page reports a closed launcher, a different running build, and a page opened as a file",async t=>{
 let pw;try{pw=require("playwright")}catch(e){return t.skip("Playwright not installed")}
 const g=start(root,{desktop:true,testPort:47932});await g.listen();
 const b=await pw.chromium.launch();
 try{
  const p=await b.newPage();await p.goto("http://127.0.0.1:47932/");await p.waitForSelector("#rp-build",{state:"attached",timeout:8000});
  assert.match(await p.evaluate(()=>document.getElementById("rp-build").shadowRoot.textContent.replace(/^[^]*}/,"").trim()),/^Build [0-9a-f]{8}$/);
  g.server.close();g.server.closeAllConnections();
  await p.waitForSelector("#rp-down",{state:"attached",timeout:15000});assert.match(await p.evaluate(()=>document.getElementById("rp-down").shadowRoot.querySelector(".n").textContent),/game window was closed.*PLAY-REPUBLIC\.cmd/s);
  const f=await b.newPage();await f.goto("file://"+path.join(root,"index.html"));await f.waitForSelector("#rp-file",{state:"attached",timeout:8000});
  assert.match(await f.evaluate(()=>document.getElementById("rp-file").shadowRoot.querySelector(".n").textContent),/opened directly from the folder.*PLAY-REPUBLIC\.cmd/s);
 }finally{await b.close();try{g.server.close()}catch(e){}}
});
test("the background game ends by itself when no tab ever uses it, and leaves a plain trail",async t=>{
 const cp=require("child_process"),os=require("os"),{probe}=D;
 if(await probe("/__republic/status"))return t.skip("a game is already running on the fixed port");
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"rp-trail-")),log=path.join(dir,"launcher-log.txt");
 // Copy only the launcher, with a one-file inventory, so the child starts fast and writes its trail into a scratch folder.
 const prof2=path.join(dir,"tools","runtime-profile");fs.mkdirSync(prof2,{recursive:true});
 for(const f of ["launch.cjs","desktop.cjs"])fs.copyFileSync(path.join(prof,f),path.join(prof2,f));
 fs.writeFileSync(path.join(dir,"index.html"),"x");const crypto=require("crypto"),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
 const inv=JSON.stringify({"index.html":sha("x")},null,2)+"\n";fs.writeFileSync(path.join(prof2,"inventory.json"),inv);
 let l=fs.readFileSync(path.join(prof2,"launch.cjs"),"utf8").replace(/const INVENTORY_SHA="[0-9a-f]{64}"/,'const INVENTORY_SHA="'+sha(inv)+'"');fs.writeFileSync(path.join(prof2,"launch.cjs"),l);
 const child=cp.spawn(process.execPath,[path.join(prof2,"desktop.cjs"),"--serve"],{env:{...process.env,REPUBLIC_IDLE_MS:"1200"},stdio:"ignore"});
 const exited=new Promise(r=>child.once("exit",r));
 const code=await Promise.race([exited,new Promise(r=>setTimeout(()=>r("timeout"),15000))]);if(code==="timeout")child.kill();
 assert.equal(code,0,"it must end by itself");
 const text=fs.readFileSync(log,"utf8");assert.match(text,/started/);assert.match(text,/no game tab ever opened; ended on its own/);assert.match(text,/process ended \(code 0\)/);
});
