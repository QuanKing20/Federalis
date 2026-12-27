"use strict";
// Desktop milestone playtest: no paid services, no GPU, no uncontrolled game-state edits.
// Light VM diagnostics and political player strategies; real browser/visual gates remain separate.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),cp=require("node:child_process");
const assert=require("node:assert/strict");
const {previewLoader}=require("../play/preview-load");
const {Bot}=require("../play/bot"),{STRATEGIES}=require("../play/strategies"),D=require("../diag"),P=require("../lab/provenance");
const ROOT=path.resolve(__dirname,"../../.."),DESKTOP=path.join(ROOT,"desktop-preview");
const STATES="AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
const POLICIES=["idle","legislator","climber","networker","grassroots","organizer","cautious","chaos","statesman","ascender"];
const SMOKE=[["AL","D","legislator"],["NE","R","networker"],["NV","D","grassroots"],["CA","R","statesman"]];
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
function plan(profile){
 assert.ok(["smoke","full"].includes(profile),"profile must be smoke or full");
 const specs=profile==="smoke"?SMOKE:STATES.flatMap(st=>["D","R"].flatMap(pt=>POLICIES.map(strategy=>[st,pt,strategy])));
 return specs.map(([st,pt,strategy],id)=>({id,st,pt,strategy,sd:270000+id,quarters:profile==="smoke"?4:48}));
}
function select(cases,shard="0/1"){
 assert.match(shard,/^\d+\/[1-9]\d*$/);
 const [i,n]=shard.split("/").map(Number);
 assert.ok(Number.isSafeInteger(i)&&Number.isSafeInteger(n)&&i<n&&n<=cases.length,"invalid shard");
 return cases.filter(c=>c.id%n===i);
}
function stamp(profile){
 const check=cp.spawnSync(process.execPath,["tools/cert/repin.cjs","--check"],{cwd:ROOT,encoding:"utf8"});
 assert.equal(check.status,0,check.stdout+check.stderr);
 const inv=fs.readFileSync(path.join(DESKTOP,"tools/runtime-profile/inventory.json"));
 return sha(JSON.stringify({schema:1,profile,plan:plan(profile),desktopInventory:sha(inv),qa:P.qaHash(),node:process.version}));
}
const percentile=(values,p)=>values.length?values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*p)-1]:null;
function play(spec){
 const strategy=STRATEGIES[spec.strategy];assert.ok(strategy&&!strategy.controlled,"natural strategy required");
 const bot=new Bot({st:spec.st,pt:spec.pt,sd:spec.sd,start:strategy.start,se:strategy.se||"comp",...(strategy.age?{age:strategy.age}:{})},{load:previewLoader(DESKTOP),label:"desktop/"+spec.id,controlled:false});
 const started=performance.now(),times=[],invariants=[];
 function sweep(){
  bot.col.add(D.sweep(bot.g,{light:true,cfg:bot.repro({strategy:spec.strategy}),q:bot.q,label:bot.label}));
 }
 if(!bot.dead){
  if(strategy.setup)strategy.setup(bot);
  sweep();
  for(let i=0;i<spec.quarters&&!bot.crashed&&!bot.dead;i++){
   const t=performance.now();
   try{strategy.quarter(bot,i)}catch(e){bot.exception("strategy "+spec.strategy,e)}
   bot.tick();times.push(performance.now()-t);
   const s=bot.state();
   if(s.q!==i+1||![s.cap,s.cash,s.age].every(Number.isFinite)||s.cap<0||s.cash<0)invariants.push({q:s.q,expected:i+1,cap:s.cap,cash:s.cash,age:s.age});
   if((i+1)%4===0&&!bot.crashed)sweep();
   if(bot.errors.length>25||invariants.length)break;
  }
 }
 // Round-trip exact save when the career is complete; no simulated time is consumed.
 let roundtrip=false,saveSha=null;
 if(!bot.crashed&&!bot.dead&&bot.q===spec.quarters){
  try{const save=bot.g.run("saveText()");saveSha=sha(save);roundtrip=bot.g.run("loadText(__qaData)",save)===true&&bot.g.run("saveText()")===save}
  catch(e){bot.exception("desktop save roundtrip",e)}
 }
 bot.finish();
 const findings=bot.col.list(),high=findings.filter(f=>["high","critical"].includes(f.sev)).length;
 return {endQ:bot.q,errors:bot.errors.length,invariants,roundtrip,saveSha,high,findings,metrics:bot.m,
  elapsedMs:Math.round(performance.now()-started),quarterP95Ms:percentile(times,.95),quarterSamples:times.length};
}
function passed(spec,r){
 return !!r&&r.endQ===spec.quarters&&r.errors===0&&Array.isArray(r.invariants)&&r.invariants.length===0&&r.roundtrip===true&&
  typeof r.saveSha==="string"&&/^[a-f0-9]{64}$/.test(r.saveSha)&&r.quarterSamples===spec.quarters&&Number.isFinite(r.quarterP95Ms)&&
  r.high===0&&Array.isArray(r.findings)&&r.findings.every(f=>["medium","low","info"].includes(f.sev));
}
function validReceipt(x,spec,source){return !!x&&x.schema===1&&x.source===source&&JSON.stringify(x.spec)===JSON.stringify(spec)&&passed(spec,x.result)}
function filename(out,spec){return path.join(out,"case-"+String(spec.id).padStart(4,"0")+".json")}
function read(out,spec){try{return JSON.parse(fs.readFileSync(filename(out,spec),"utf8"))}catch{return null}}
function summary(out,cases,source){
 const failed=[],missing=[];let green=0,quarters=0;
 for(const spec of cases){
  const x=read(out,spec);
  if(validReceipt(x,spec,source)){green++;quarters+=x.result.endQ}
  else if(x?.source===source&&JSON.stringify(x.spec)===JSON.stringify(spec))failed.push(spec.id);
  else missing.push(spec.id);
 }
 return {expected:cases.length,green,quarterCount:quarters,failed,missing,complete:green===cases.length};
}
function write(out,spec,source,result){
 const file=filename(out,spec),tmp=file+"."+process.pid+".tmp";
 fs.writeFileSync(tmp,JSON.stringify({schema:1,source,spec,result},null,2));fs.renameSync(tmp,file);
}
function main(){
 const [command="run",...args]=process.argv.slice(2);
 const opt=Object.fromEntries(args.map(a=>{const m=a.match(/^--([a-z]+)=(.+)$/);assert.ok(m,"Use --key=value");return [m[1],m[2]]}));
 const profile=opt.profile||"smoke",cases=plan(profile),out=path.resolve(opt.out||path.join(ROOT,"qa-report","desktop-quality",profile));
 if(command==="child"){
  assert.ok(Object.keys(opt).every(k=>["profile","id"].includes(k)));
  const spec=cases.find(c=>String(c.id)===opt.id);assert.ok(spec,"unknown case");
  console.log(JSON.stringify(play(spec)));return;
 }
 assert.ok(["run","verify"].includes(command)&&Object.keys(opt).every(k=>["profile","out","shard"].includes(k)));
 assert.ok(command!=="verify"||!opt.shard,"verify must prove entire plan");
 const source=stamp(profile),selected=select(cases,opt.shard);
 if(command==="run"){
  fs.mkdirSync(out,{recursive:true});
  for(const spec of selected){
   if(validReceipt(read(out,spec),spec,source)){console.log("REUSE",spec.id,spec.st,spec.pt,spec.strategy);continue}
   const proc=cp.spawnSync(process.execPath,[__filename,"child","--profile="+profile,"--id="+spec.id],{
    cwd:ROOT,encoding:"utf8",timeout:profile==="smoke"?180000:900000,maxBuffer:8*1024*1024
   });
   let result;
   try{assert.equal(proc.status,0,proc.error?.message||proc.stderr);result=JSON.parse(proc.stdout.trim().split("\n").at(-1))}
   catch(e){result={error:String(e.message).slice(0,1000)}}
   write(out,spec,source,result);
   console.log(passed(spec,result)?"PASS":"FAIL",spec.id,spec.st,spec.pt,spec.strategy,result.endQ??"no receipt");
  }
 }
 assert.equal(stamp(profile),source,"source changed during execution; receipts cannot qualify current source");
 const full=summary(out,cases,source),part=summary(out,selected,source);
 console.log(JSON.stringify({profile,source,full,selected:part,milestoneReady:profile==="full"&&full.complete}));
 if(!(command==="verify"?full:part).complete)process.exitCode=1;
}
if(require.main===module)main();
module.exports={plan,select,passed,validReceipt,summary,play};
