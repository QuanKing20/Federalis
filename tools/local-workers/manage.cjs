'use strict';
const fs=require('node:fs'), path=require('node:path'), cp=require('node:child_process'), os=require('node:os');
const node=process.execPath, mode=process.argv[2], check=process.argv[3]==='--check';
const root=path.resolve(__dirname,'../..');
function run(file,args,show=false,cwd=root){
  const r=cp.spawnSync(file,args,{encoding:'utf8',cwd,stdio:show?'inherit':['ignore','pipe','pipe'],timeout:240000,windowsHide:true});
  if(r.error)throw r.error;
  if(r.status!==0)throw Error(path.basename(file)+' failed. '+(r.stderr||r.stdout||'See output above.').trim());
  return (r.stdout||'').trim();
}
function xml(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function definition(dest,sid){
  const start=new Date(Date.now()+900000).toISOString().replace(/\.\d+Z$/,'Z');
  return '<?xml version="1.0" encoding="UTF-16"?>\n'+
    '<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">'+
    '<Triggers><TimeTrigger><Repetition><Interval>PT15M</Interval><StopAtDurationEnd>false</StopAtDurationEnd></Repetition><StartBoundary>'+start+'</StartBoundary><Enabled>true</Enabled></TimeTrigger>'+
    '<LogonTrigger><Enabled>true</Enabled><UserId>'+sid+'</UserId></LogonTrigger></Triggers>'+
    '<Principals><Principal id="Owner"><UserId>'+sid+'</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>'+
    '<Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><StartWhenAvailable>true</StartWhenAvailable><ExecutionTimeLimit>PT30M</ExecutionTimeLimit></Settings>'+
    '<Actions Context="Owner"><Exec><Command>'+xml(node)+'</Command><Arguments>&quot;'+xml(path.join(dest,'tools/local-workers/run.cjs'))+'&quot;</Arguments><WorkingDirectory>'+xml(dest)+'</WorkingDirectory></Exec></Actions></Task>';
}
const workerFiles=['candidate-qa/vision-resume.cjs','tools/local-workers/vision.cjs','tools/local-workers/resource.cjs','tools/local-workers/quality.cjs','tools/local-workers/quality-model.json','candidate-qa/vision.cjs','tools/local-workers/preferences.cjs','tools/local-workers/photo.cjs','tools/local-workers/inspect.cjs','tools/local-workers/critique.cjs','tools/local-workers/inspector.cjs','candidate-qa/inspector.cjs','tools/republic-inbox.cjs','tools/local-workers/run.cjs','tools/local-workers/core.cjs','tools/local-workers/studio.cjs','tools/local-workers/sweep.cjs','tools/republic-review.cjs','candidate-qa/republic-review.cjs','candidate-qa/layout-sweep.cjs','candidate-qa/sweep-cycle.cjs','tools/local-workers/worker.cjs','tools/local-workers/manage.cjs','candidate-qa/local-workers.cjs','candidate-qa/studio.cjs'];
function withUpdateLock(state,fn){
 const lock=path.join(state,"running.lock"),token="update-"+process.pid,start=Date.now();let announced=false;
 for(;;){try{fs.writeFileSync(lock,token,{flag:"wx"});break}catch(e){
  if(e.code!=="EEXIST")throw e;
  if(!announced){console.log("Waiting for the current worker cycle to finish...");announced=true}
  if(Date.now()-start>36*60000)throw Error("Worker is still locked. Check Status.cmd.");
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,3000);
 }}
 try{return fn()}finally{try{if(fs.readFileSync(lock,"utf8")===token)fs.unlinkSync(lock)}catch{}}
}
function checkPath(root,relative,allowMissing=false){
 // Refuse every existing symbolic link/junction; the updater never follows a redirected worker path.
 const segments=relative.split("/");let cur=root;
 for(let i=-1;i<segments.length;i++){
  if(i>=0)cur=path.join(cur,segments[i]);
  let st;try{st=fs.lstatSync(cur)}catch(e){if(allowMissing&&e.code==="ENOENT")return;throw e;}
  if(st.isSymbolicLink()||(i<segments.length-1?!st.isDirectory():!st.isFile()))throw Error("Unsafe update path: "+relative);
 }
}
function replaceWorkerFiles(source,dest,files=workerFiles){
 const from=path.resolve(source),to=path.resolve(dest),changes=[];
 for(const f of files){
  if(!/^(?:tools|candidate-qa)\/[A-Za-z0-9_./-]+\.(?:cjs|json)$/.test(f)||f.split("/").some(p=>p===".."||p.startsWith(".")))throw Error("Invalid update path");
  const a=path.resolve(from,f),b=path.resolve(to,f);
  if(!a.startsWith(from+path.sep)||!b.startsWith(to+path.sep))throw Error("Update path outside requested roots");
  checkPath(from,f);checkPath(to,f,true);
  if(a===b)continue;
  const bytes=fs.readFileSync(a),prior=fs.existsSync(b)?fs.readFileSync(b):null;
  changes.push({b,bytes,prior,f});
 }
 const attempted=[];
 function replace(item,bytes){
  checkPath(to,item.f,true);fs.mkdirSync(path.dirname(item.b),{recursive:true});checkPath(to,item.f,true);
  const temp=item.b+".update-"+process.pid+"-"+require("node:crypto").randomBytes(6).toString("hex");
  try{fs.writeFileSync(temp,bytes,{flag:"wx"});checkPath(to,item.f,true);fs.renameSync(temp,item.b)}finally{if(fs.existsSync(temp))fs.unlinkSync(temp)}
 }
 try{for(const item of changes){replace(item,item.bytes);attempted.push(item)}}
 catch(e){for(const item of attempted.reverse()){checkPath(to,item.f);if(item.prior===null)fs.unlinkSync(item.b);else replace(item,item.prior)}throw e}
 return changes.length;
}
function main(){
  if(process.platform!=='win32')throw Error('Windows required.');
  const system=path.join(process.env.SystemRoot,'System32');
  const name=check?'Republic Worker Test '+process.pid:'Republic Desktop Workers';
  const dest=check?fs.mkdtempSync(path.join(os.tmpdir(),'Republic Test ')):path.join(process.env.LOCALAPPDATA,'RepublicWorkers');
  const state=path.join(dest,'worker-data'),pause=path.join(state,'paused');
  const sch=(op,...rest)=>run(path.join(system,'schtasks.exe'),['/'+op,'/TN',name,...rest]);
  if(mode==='Update'){
    if(check||!fs.existsSync(path.join(dest,'schedule.xml'))||!fs.existsSync(state)||!fs.existsSync(path.join(dest,'node_modules','playwright-core')))throw Error('An existing RepublicWorkers installation is required.');
    // Verified source only. No network authentication, npm installation, scheduler registration, model probe, or data deletion.
    run(node,[path.join(root,'candidate-qa/republic-inbox.cjs')]);
    run(node,[path.join(root,'candidate-qa/vision-resume.cjs')]);
    run(node,['--test',path.join(root,'tests/local-worker-reliability.test.js')]);
    checkPath(dest,"worker-data/running.lock",true);
    const count=withUpdateLock(state,()=>replaceWorkerFiles(root,dest));
    console.log('Updated '+count+' worker files in place. Existing schedule, reports, models and dependencies retained. The next scheduled run will use the update.');return;
  }
  if(mode==='Status'){
    console.log('Reports:',state,'Paused:',fs.existsSync(pause));
    for(const name of ['vision-test','localdev-vision','localqa-vision']){
      const file=path.join(state,name+'.json');if(fs.existsSync(file))console.log(name,JSON.parse(fs.readFileSync(file,'utf8')));
    }
    const file=path.join(state,'activity.log');
    if(fs.existsSync(file))console.log(fs.readFileSync(file,'utf8').trim().split(/\r?\n/).slice(-10).join('\n'));
    console.log(sch('Query','/FO','LIST','/V'));
    for(const role of ['localdev','localqa']){
      const f=path.join(state,role+'-reviews.json');
      if(fs.existsSync(f))for(const t of JSON.parse(fs.readFileSync(f)).slice(-4))console.log(role,t.to,t.key,t.status);
    }
    return;
  }
  if(mode==='Pause'){fs.writeFileSync(pause,'paused');console.log('Paused after current worker.');return}
  if(mode==='Resume'){fs.rmSync(pause,{force:true});console.log(sch('Run'));return}
  if(mode==='Remove'){
    sch('Query');
    try{sch('End')}catch{}
    console.log(sch('Delete','/F'),'Reports retained at',state);return;
  }
  if(mode!=='Install'||parseInt(process.versions.node)<22)throw Error('Use Install.cmd with Node 22 or newer.');
  const sid=run(path.join(system,'whoami.exe'),['/user','/fo','csv','/nh']).match(/S-1-[0-9-]+/)?.[0];
  if(!sid)throw Error('Cannot identify current Windows account.');
  run('git.exe',['--version']);
  run('gh.exe',['--version']);
  if(!check){
    if(run('gh.exe',['api','user','--jq','.login']).toLowerCase()!=='quanking20')throw Error('GitHub CLI must be signed into the Republic owner account.');
    run('gh.exe',['api','repos/QuanKing20/Republic/issues/856','--silent']);
    fs.mkdirSync(state,{recursive:true});
    const lock=path.join(state,'running.lock'),start=Date.now();
    let announced=false;
    for(;;){
      try{fs.writeFileSync(lock,'install-'+process.pid,{flag:'wx'});break}
      catch(e){
        if(e.code!=='EEXIST')throw e;
        if(!announced){console.log('Waiting for the current worker cycle to finish...');announced=true}
        if(Date.now()-start>36*60000)throw Error('Worker is still locked. Check Status.cmd.');
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,3000);
      }
    }
    process.on('exit',()=>{try{if(fs.readFileSync(lock,'utf8')==='install-'+process.pid)fs.unlinkSync(lock)}catch{}});

  }
  fs.mkdirSync(state,{recursive:true});
  for(const f of workerFiles){
    const out=path.join(dest,f);
    fs.mkdirSync(path.dirname(out),{recursive:true});
    if(path.join(root,f)!==out)fs.copyFileSync(path.join(root,f),out);
  }
  const votes=path.join(root,'owner-votes.json'),stored=path.join(state,'owner-votes.json');
  if(fs.existsSync(votes)&&!fs.existsSync(stored))fs.copyFileSync(votes,stored);
  console.log('Checking browser and worker prerequisites...');
  run(path.join(system,'cmd.exe'),['/d','/c','npm.cmd','install','--ignore-scripts','--no-audit','--no-fund','--no-save','playwright-core@1.57.0'],true,dest);
  run(node,[path.join(dest,'candidate-qa/local-workers.cjs'),'--browser',...(check?['--preview']:[])],true,check?root:dest);
  run(node,[path.join(dest,'candidate-qa/republic-review.cjs')],true,dest);
  run(node,[path.join(dest,'candidate-qa/layout-sweep.cjs')],true,dest);
  run(node,[path.join(dest,'candidate-qa/inspector.cjs')],true,dest);
  run(node,[path.join(dest,'candidate-qa/vision.cjs')],true,dest);
  run(node,[path.join(dest,'candidate-qa/vision-resume.cjs')],true,dest);
  if(!check)run(node,[path.join(dest,'tools/local-workers/vision.cjs')],true,dest);
  if(check)run(node,[path.join(dest,'candidate-qa/studio.cjs')],true,root);
  const file=path.join(dest,'schedule.xml');
  fs.writeFileSync(file,'\ufeff'+definition(dest,sid),'utf16le');
  if(check)fs.writeFileSync(pause,'isolated CI smoke');
  console.log(sch('Create','/XML',file,...(check?[]:['/F'])));
  try{
    const registered=sch('Query','/XML').replace(/\0/g,'');
    if(!registered.includes('PT15M')||!registered.includes('LogonTrigger')||!registered.includes('run.cjs'))throw Error('Check scheduled task triggers.');
    if(check){console.log('PASS isolated task registration and readback');return}
    fs.rmSync(pause,{force:true});
    fs.unlinkSync(path.join(state,'running.lock'));
    console.log(sch('Run'));
    console.log('Registered for sign-in and every 15 minutes. First cycle requested. Open Status.cmd to check results.');
  }finally{
    if(check){sch('Delete','/F');fs.rmSync(dest,{recursive:true,force:true,maxRetries:3})}
  }
}
module.exports={replaceWorkerFiles,withUpdateLock,workerFiles,checkPath};
if(require.main===module)try{main()}catch(e){console.error('Republic:',e.message);process.exitCode=1}
