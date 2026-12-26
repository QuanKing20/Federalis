"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime.js");
function controlled(alliance,office,util,pack){
 const memory=office.slice(office.indexOf("const HL="),office.indexOf("const relLbl="));
 const dispatch=office.slice(office.indexOf("function staleExecutiveInvitation("),office.indexOf("// when you do nothing, the item resolves"));
 const ties=alliance.slice(alliance.indexOf("function wrTies()"),alliance.indexOf("const ROLEN="));
 const stock=alliance.split("\n").find(l=>l.startsWith("const COSMAX="));
 const handler=alliance.slice(alliance.indexOf("function wrAskAct("));
 if(!stock||!memory||!dispatch||!ties||!handler)throw Error("missing runtime functions");
 return new Function(util+"\n"+pack+"\n"+memory+"\n"+stock+"\n"+ties+"\n"+dispatch+"\n"+handler+"\nconst CHALL=[\"SH\",\"SS\",\"USH\",\"USS\"],members=c=>G.roster[c]||[],who=id=>Object.values(G.roster).flat().find(m=>m.id===id),render=()=>{};\nreturn ("+scenarios.toString()+")()")();
}
function scenarios(){
 const result=[],controls=[];
 // The roster and screen adapters supply a controlled career state; actual RNG,
 // memory, relationship selection, inbox dispatch, settlement and packing are used.
 function fixture(st,pt,seed,off,sub,al){
  R=seed;G={home:st,off:1,n:{q:24},me:{id:0,p:pt},cap:3,ld:{},cm:{SH:[],SS:[],USH:[],USS:[]},bills:[],done:[],inbox:[],roster:{}};
  for(const ch of ["SH","SS","USH","USS"])G.roster[ch]=Array.from({length:3},(_,i)=>({id:1+Object.keys(G.roster).length*3+i,p:pt,st,mem:[{q:24,k:"ally",w:8+Math.floor(rnd()*12),t:"Earlier service",b:0}]}));
  if(al)G.me.al={xp:2,pr:[],cs:[],sm:17,dg:17};
  G.inbox=[{id:1,k:"ask",sub,st:"open",q:23,due:26}];G.off=off;
 }
 function snap(){return JSON.stringify({cap:G.cap,al:G.me.al,roster:G.roster,R})}
 function reload(){const a=JSON.parse(unpackText(packText(JSON.stringify({G,R}))));G=a.G;R=a.R}
 const record=(name,f)=>{try{f();result.push([name,true])}catch(e){result.push([name,false,String(e)])}};
 const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify(a)+" != "+JSON.stringify(b))};
 for(const [st,pt,seed] of [["OH","D",42],["TX","R",43]])for(const sub of ["summit","deleg"]){
  for(const off of [-1,0,3,4,5])for(const oid of ["yes","no"])record(st+" "+sub+" former executive "+off+" "+oid,()=>{
   fixture(st,pt,seed,off,sub,off!==-1);reload();const before=snap();
   inboxAct(1,oid);eq(G.inbox[0].st,"done");eq(G.inbox[0].end,24);eq(snap(),before);
   if(!G.inbox[0].res.includes("no longer"))throw Error("missing unavailable outcome");
   const after=JSON.stringify({G,R});inboxAct(1,oid);eq(JSON.stringify({G,R}),after);
  });
  for(const off of [-1,0,3,4,5])for(const oid of ["yes","no"])record(st+" "+sub+" former executive full schedule "+off+" "+oid,()=>{
   fixture(st,pt,seed,off,sub,off!==-1);G.cap=0;reload();const before=snap();
   inboxAct(1,oid);eq(G.inbox[0].st,"done");eq(G.inbox[0].end,24);eq(snap(),before);
   if(!G.inbox[0].res.includes("no longer"))throw Error("capacity masked the unavailable outcome");
   const after=JSON.stringify({G,R});inboxAct(1,oid);eq(JSON.stringify({G,R}),after);
  });
  for(const off of [1,2])for(const oid of ["yes","no"])record(st+" "+sub+" current executive "+off+" "+oid,()=>{
   fixture(st,pt,seed,off,sub,true);reload();const rng=R;inboxAct(1,oid);eq(G.inbox[0].st,"done");eq(G.cap,oid==="yes"?2:3);eq(G.me.al[sub==="summit"?"sm":"dg"],24);eq(R,rng);
   const mem=Object.values(G.roster).flat().flatMap(x=>x.mem);eq(mem.length,12+(oid==="yes"?(sub==="summit"?5:6):0));controls.push(JSON.stringify({G,R}));
  });
  record(st+" "+sub+" full current schedule unchanged",()=>{fixture(st,pt,seed,1,sub,true);G.cap=0;const before=snap();inboxAct(1,"yes");eq(G.inbox[0].st,"open");eq(snap(),before);controls.push(JSON.stringify({G,R}))});
 }
 return {result,controls};
}
const read=m=>fs.readFileSync(path.join(ROOT,"src",m),"utf8");
const out=controlled(read("alliance.js"),read("office.js"),read("util.js"),read("pack.js"));
for(const [name,ok,err] of out.result)test(name,()=>assert.ok(ok,err));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" former executive invitations after save/reload",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Executive Invitation QA",start:"office",age:45,se:"comp"});
 run("setExec('gov',G.me,'defeated');G.off=1;G.cap=3;G.inbox=[];delete wrS().dg;delete wrS().sm");
 const ids=run('(()=>{const opts=[{id:"yes",l:"Attend"},{id:"no",l:"Decline"}];return [post("ask",{key:"former-summit",sub:"summit",dl:3,opts}).id,post("ask",{key:"former-deleg",sub:"deleg",dl:3,opts}).id]})()');
 const saved=run("saveText()");
 assert.equal(run("loadText(__qaData)",saved),true);
 // Simulate the career transition made by an executive election loss. Use the
 // real seeded career, inbox receipts and dispatcher; do not reroll an election.
 run("G.off=-1;G.cap=0");
 const snap='JSON.stringify({al:G.me.al,cap:G.cap,R,mem:members("USH").concat(members("USS"),members("SH"),members("SS")).map(x=>[x.id,x.mem||[]])})';
 const before=run(snap);
 for(const id of ids){run("inboxAct(__qaData,'yes')",id);assert.equal(run("G.inbox.find(i=>i.id===__qaData).st",id),"done");assert.match(run("G.inbox.find(i=>i.id===__qaData).res",id),/no longer/);}
 assert.equal(run(snap),before);
});

for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" former executive expiry and direct capacity rejection are neutral",()=>{
 const run=runtime(ROOT);run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0;setExec('gov',G.me,'defeated');G.off=1;G.cap=0;G.inbox=[]",{st,pt,sd,nm:"Expiry QA",start:"office",age:45,se:"comp"});
 const snap='JSON.stringify({al:G.me.al,cap:G.cap,R,ob:G.ob,mem:CHALL.flatMap(members).map(x=>[x.id,x.mem||[]])})';
 for(const sub of ["summit","deleg"]){const before=run(snap);run('wrAskAct({sub:__qaData},"yes",null,()=>{throw Error("unexpected settlement")})',sub);assert.equal(run(snap),before);}
 const ids=run('(()=>{const opts=[{id:"yes",l:"Attend"},{id:"no",l:"Decline"}];return [post("ask",{key:"expiry-summit",sub:"summit",dl:1,opts}).id,post("ask",{key:"expiry-deleg",sub:"deleg",dl:1,opts}).id]})()');run("G.off=3;for(const x of G.inbox)x.due=G.n.q");const before=run(snap);
 for(const id of ids){assert.equal(run('expiredInvitation(G.inbox.find(i=>i.id===__qaData),null)',id),true)}
 run("expireInbox()");for(const id of ids){assert.equal(run("G.inbox.find(i=>i.id===__qaData).st",id),"expired");assert.match(run("G.inbox.find(i=>i.id===__qaData).res",id),/no longer hold executive office/)}assert.equal(run(snap),before);
});
