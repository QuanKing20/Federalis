"use strict";
// Normal desktop entrypoint for the qualified repository runtime. No git or browser changes.
const path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const {start,INVENTORY_SHA}=require("./launch.cjs");
function parseDesktopArgs(args){
 assert.ok(args.length===new Set(args).size&&args.every(x=>["--no-open","--rollback","--help","--serve","--foreground","--stop"].includes(x)),"Options: --no-open, --rollback, --help");
 return {noOpen:args.includes("--no-open"),rollback:args.includes("--rollback"),help:args.includes("--help"),serve:args.includes("--serve"),stop:args.includes("--stop"),foreground:args.includes("--foreground")};
}
function browserCommand(platform,url){
 // Open only the fixed local root, without shell-meaningful query arguments.
 assert.equal(url,"http://127.0.0.1:47725/","Unexpected desktop launch origin");
 if(platform==="win32")return {file:"cmd.exe",args:["/d","/s","/c",'start "" '+url],options:{windowsVerbatimArguments:true,windowsHide:true}};
 if(platform==="darwin")return {file:"open",args:[url],options:{}};
 if(platform==="linux")return {file:"xdg-open",args:[url],options:{}};
 throw Error("Unsupported automatic opener; open the printed local URL manually");
}
function openBrowser(url,{platform=process.platform,spawn=cp.spawn,warn=console.warn}={}){
 try{
  const c=browserCommand(platform,url),child=spawn(c.file,c.args,{...c.options,stdio:"ignore",detached:false});
  child.once("error",e=>warn("Could not open the browser: "+e.message+". Open "+url+" manually."));
  child.once("exit",code=>{if(code!==0)warn("Browser opener did not confirm success. Open "+url+" manually.")});
  child.unref();
 }catch(e){warn(e.message)}
}
function startDesktop(root,options){return start(root,{...options,desktop:true,trail:path.join(root,"launcher-log.txt")})}
// ---- A second start finds the fixed port taken: say what is running, and offer to switch without touching saves (saves live in the browser).
const PORT=47725;
function probe(route,{method="GET",headers={},port=PORT,timeout=1500,request=require("node:http").request}={}){
 return new Promise(resolve=>{
  const req=request({host:"127.0.0.1",port,path:route,method,headers,timeout},res=>{let b="";res.setEncoding("utf8");res.on("data",d=>{b+=d});res.on("end",()=>resolve({status:res.statusCode,body:b}))});
  req.on("timeout",()=>{req.destroy();resolve(null)});req.on("error",()=>resolve(null));req.end();
 });
}
function parseNetstat(text,port=PORT){
 for(const line of String(text).split(/\r?\n/)){const m=/^\s*TCP\s+\S+:(\d+)\s+\S+\s+LISTENING\s+(\d+)\s*$/i.exec(line);if(m&&Number(m[1])===port)return Number(m[2])}
 return null;
}
// Windows only, and only for a process that is node.exe. Returns true when it was stopped.
function stopOldNode({platform=process.platform,exec=(f,a)=>cp.execFileSync(f,a,{encoding:"utf8",windowsHide:true}),port=PORT}={}){
 if(platform!=="win32")return false;
 try{
  const pid=parseNetstat(exec("netstat",["-ano","-p","tcp"]),port);if(!pid)return false;
  const name=exec("tasklist",["/FI","PID eq "+pid,"/FO","CSV","/NH"]);if(!/^"node\.exe"/i.test(String(name).trim()))return false;
  exec("taskkill",["/PID",String(pid),"/F"]);return true;
 }catch(e){return false}
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function askYesNo(q){
 return new Promise(resolve=>{
  if(!process.stdin.isTTY)return resolve(false);
  const rl=require("node:readline").createInterface({input:process.stdin,output:process.stdout});
  rl.question(q+" [Y/N] ",a=>{rl.close();resolve(/^y/i.test(String(a).trim()))});
 });
}
// Returns "switched" (port free, start again), "same" (this build already runs), or "declined".
async function handleBusy(build,{probeFn=probe,stopOld=stopOldNode,ask=askYesNo,log=console.log,wait=sleep}={}){
 const r=await probeFn("/__republic/status");let info=null;try{info=r&&r.status===200?JSON.parse(r.body):null}catch(e){}
 if(info&&info.app==="republic"&&info.build===build){log("Republic (build "+build+") is already running. Opening it again. Nothing was changed.");return "same"}
 const what=info&&info.app==="republic"?"another version of Republic (build "+info.build+"; this one is build "+build+")":"an older version of Republic, or another program,";
 log("\n"+what.charAt(0).toUpperCase()+what.slice(1)+" is still running in a different black window.\nYour saved careers are NOT affected: they live in your browser, not in this window.");
 const yes=await ask("Close the running one and start this version instead?");
 if(!yes){log("Nothing was changed. Close the other black window (or press Ctrl+C in it), then start this again.");return "declined"}
 let stopped=false;
 if(info&&info.stop){const s=await probeFn("/__republic/stop",{method:"POST",headers:{"x-republic-stop":"1"}});stopped=!!(s&&s.status===200)}
 if(!stopped)stopped=stopOld();
 if(!stopped){log("Could not close it automatically. Close the other black window by hand (click it, press Ctrl+C), then start this again.");return "declined"}
 for(let i=0;i<20;i++){await wait(250);if(!(await probeFn("/__republic/status")))return "switched"}
 log("The old window is still shutting down. Wait a few seconds and start this again.");return "declined";
}
async function run(args,{root=path.resolve(__dirname,"../.."),startRuntime=startDesktop,open=openBrowser,log=console.log,busy=b=>handleBusy(b,{log}),idleMs=Number(process.env.REPUBLIC_IDLE_MS)||10*60*1000}={}){
 const opt=parseDesktopArgs(args);
 if(opt.help){log("Republic desktop candidate: double-click PLAY-REPUBLIC.cmd or npm start.\n--rollback keeps IndexedDB on the same origin, disables retained renderer and save worker.\n--no-open prints the local URL without opening a browser.\n--foreground keeps the game in this window (Ctrl+C stops it); --stop stops a running game.\nLegacy file:// saves require explicit export/import. Node 22+ and the extracted folder required.");return null}
 assert.ok(Number(process.versions.node.split(".")[0])>=22,"Node 22+ required");
 let game=startRuntime(root,opt.rollback?{ui:false,worker:false}:{});
 try{await game.listen()}catch(e){
  if(e.code!=="EADDRINUSE")throw e;
  const outcome=await busy(game.receipt.hash.slice(0,8));
  if(outcome==="same"){if(!opt.noOpen)open(game.origin+"/");return null}
  if(outcome!=="switched")throw Error("Republic was not started. No browser opened, and no other save address was chosen.");
  game=startRuntime(root,opt.rollback?{ui:false,worker:false}:{});await game.listen();
 }
 const url=game.origin+"/";
 if(opt.serve){if(game.idle)game.idle(idleMs,idleMs);return game}
 log("Republic: Political Sandbox — desktop candidate, build "+game.receipt.hash.slice(0,8)+"\n"+(opt.rollback?"Rollback: IndexedDB + synchronous saves, original renderer.":"Default: IndexedDB + save worker + retained renderer; original arithmetic.")+"\n"+url+"\nSnapshot "+game.receipt.hash+" ("+game.receipt.files+" files)\nUse the same browser profile for Continue. Leave this window open while playing. Ctrl+C closes the server.\nExisting file:// or other-origin saves are NOT moved automatically: export/import explicitly.");
 if(!opt.noOpen)open(url);
 return game;
}
// Normal start: the game runs in a hidden background process, so closing this window by accident never breaks an open tab. It ends by itself when
// the tab has been gone for ten minutes, when Exit is used in the game, or with PLAY-REPUBLIC.cmd --stop. Saves live in the browser and are never touched.
async function launch(args,{root=path.resolve(__dirname,"../.."),spawn=cp.spawn,probeFn=probe,open=openBrowser,log=console.log,busy=b=>handleBusy(b,{log}),wait=sleep,tries=60}={}){
 const opt=parseDesktopArgs(args);
 if(opt.help||opt.serve||opt.foreground)return run(args.filter(a=>a!=="--foreground"),{root,open,log,busy});
 if(opt.stop){const r=await probeFn("/__republic/stop",{method:"POST",headers:{"x-republic-stop":"1"}});log(r&&r.status===200?"Republic was stopped. Your saved careers are untouched.":"No Republic game is running (or it is an older version: close its black window).");return null}
 const build=INVENTORY_SHA.slice(0,8),url="http://127.0.0.1:"+PORT+"/";
 assert.ok(Number(process.versions.node.split(".")[0])>=22,"Node 22+ required");
 if(await probeFn("/__republic/status")){
  const outcome=await busy(build);
  if(outcome==="same"){if(!opt.noOpen)open(url);return null}
  if(outcome!=="switched")throw Error("Republic was not started. No browser opened, and no other save address was chosen.");
 }
 const child=spawn(process.execPath,[__filename,"--serve",...(opt.rollback?["--rollback"]:[])],{detached:true,stdio:"ignore",windowsHide:true});child.unref();
 let up=false;
 for(let i=0;i<tries&&!up;i++){await wait(250);const r=await probeFn("/__republic/status");try{up=!!(r&&r.status===200&&JSON.parse(r.body).build===build)}catch(e){}}
 if(!up)throw Error("The game did not start. Run PLAY-REPUBLIC.cmd --foreground to see the reason.");
 log("Republic is running (build "+build+") at "+url+"\nYou can close this window: the game keeps running in the background. It stops by itself ten minutes after you close the game tab,\nwhen you use Exit in the game, or with PLAY-REPUBLIC.cmd --stop. Your saved careers live in your browser and are never moved.");
 if(!opt.noOpen)open(url);
 return {url,build};
}
if(require.main===module)launch(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={parseDesktopArgs,browserCommand,openBrowser,run,launch,probe,parseNetstat,stopOldNode,handleBusy};
