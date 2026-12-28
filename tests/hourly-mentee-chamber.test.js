"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./desktop-runtime.js");
function controlled(source){
 const setup="let G,msg,R,roster,chamber,notes,history,result;const pch=()=>chamber,members=()=>roster,remember=(m,...a)=>notes.push([m.id,...a]),chron=(m,...a)=>history.push([m.id,...a]),render=()=>{};";
 return new Function("HL",source+"\n"+setup+"\nreturn ("+scenarios.toString()+")();")({});
}
function scenarios(){
 const rows=[];
 for(const party of ["D","R"])for(const mode of ["active","full-schedule","former-player","executive","former-colleague","other-chamber","dead","missing","self"])for(const oid of ["yes","no"]){
  G={off:mode==="former-player"?-1:mode==="executive"?1:0,cap:mode==="full-schedule"?0:2,me:{id:0,p:party,nm:"Player",al:{xp:1,mt:{id:11,n:2},pr:[7],cs:[],mq:-9}}};
  let m=mode==="missing"?null:{id:mode==="self"?0:2,nm:"Junior",p:party,...(mode==="self"?{P:true}:mode==="dead"?{out:{how:"died"}}:mode==="former-colleague"?{out:{how:"retired"}}:{})};
  chamber=["former-player","executive"].includes(mode)?null:"SH";
  roster=m&&!["former-colleague","other-chamber"].includes(mode)?[m]:[{id:3,p:party,nm:"Different member"}];
  R=party==="D"?42:43;notes=[];history=[];result="";msg="";
  ({G,m,roster,R}=JSON.parse(JSON.stringify({G,m,roster,R})));
  // Restore the shared member identity just as loadText does.
  if(m)m=roster.find(x=>x.id===m.id)||m;
  const before=JSON.stringify(G),rng=R;
  wrMentee({sub:"mentee"},oid,m,t=>{result=t});
  const valid=["active","full-schedule"].includes(mode);
  let pass=R===rng;
  if(!valid)pass=pass&&JSON.stringify(G)===before&&!notes.length&&!history.length&&/no longer available/.test(result);
  else if(oid==="yes"&&mode==="full-schedule")pass=pass&&JSON.stringify(G)===before&&!notes.length&&!history.length&&!result&&/schedule is full/.test(msg);
  else if(oid==="yes")pass=pass&&G.cap===1&&JSON.stringify(G.me.al.pr)==="[7,2]"&&notes.length===1&&notes[0][0]===2&&notes[0][1]==="mentor"&&notes[0][2]===4&&history.length===1&&/took/.test(result);
  else pass=pass&&JSON.stringify(G)===before&&notes.length===1&&notes[0][0]===2&&notes[0][1]==="note"&&notes[0][2]===-.4&&!history.length&&result==="You declined.";
  pass=pass&&G.me.al.mt.id===11&&G.me.al.mt.n===2;
  rows.push({name:[party,mode,oid].join(" "),pass,cap:G.cap,pr:G.me.al.pr,result,notes,history});
 }
 return rows;
}
for(const row of controlled(fs.readFileSync(path.join(ROOT,"src","alliance.js"),"utf8")))test("mentee chamber lifecycle: "+row.name,()=>assert.ok(row.pass,JSON.stringify(row)));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])for(const mode of ["active","executive"])test("native "+st+" "+mode+" mentorship invitation after reload",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Mentorship QA",start:"office",age:45,se:"comp"});
 run("var qaM=members(pch()).find(m=>!m.P&&m.p===G.me.p);if(!qaM)throw Error('No seeded colleague');var qaInvite=post('ask',{key:'hourly-mentee-fixture',mid:qaM.id,sub:'mentee',t:'A junior colleague asks for guidance',dl:3,opts:[{id:'yes',l:'Take them on (1 slot)'},{id:'no',l:'Decline'}]});if(!qaInvite)throw Error('No invitation');G.cap=2");
 const id=run("qaInvite.id"),mid=run("qaM.id"),save=run("saveText()");
 assert.equal(run("loadText(__qaData)",save),true);
 if(mode==="executive")run("G.off=1");
 const snapshot=()=>run("JSON.stringify({cap:G.cap,al:G.me.al||null,mem:who(__qaData).mem||[],rng:R})",mid);
 const before=JSON.parse(snapshot());
 run("inboxAct(__qaData,'yes')",id);
 const after=JSON.parse(snapshot());
 assert.equal(run("G.inbox.find(i=>i.id===__qaData).st",id),"done");
 assert.equal(after.rng,before.rng);
 if(mode==="executive"){
  assert.deepEqual(after,before);
  assert.match(run("G.inbox.find(i=>i.id===__qaData).res",id),/no longer available/);
 }else{
  assert.equal(after.cap,before.cap-1);
  assert.ok(after.al.pr.includes(mid));
  assert.ok(after.mem.some(x=>x.k==="mentor"));
 }
});
