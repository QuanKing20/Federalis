"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime");
const source=fs.readFileSync(path.join(ROOT,"src","storylines.js"),"utf8");
const i=source.indexOf("// ---- the Vice President"),j=source.indexOf("// ---- shared stories",i);
assert.ok(i>=0&&j>i);
const prefix='const STY={},POL=[["tax","Taxes"]],signature=()=>[0];let G,m,cap,mem,press,R;const who=id=>m&&id===m.id?m:null,vpOf=()=>G.vp===9?m:G.vp===10?{id:10}:null,remember=(...a)=>mem.push(a.slice(1)),pub=(...a)=>press.push(a),sxSlot=()=>{if(!cap)return false;cap--;return true};';
function scenarios(){
 const cases=[],controls=[];
 function fixture(mode,stage,replay){G={off:2,vp:9,me:{},n:{q:12}};m={id:9,nm:"QA",p:"D"};cap=3;mem=[];press=[];R=42;
  if(mode==="replaced")G.vp=10;if(mode==="vacant")G.vp=null;if(mode==="dead")m.out={how:"died"};if(mode==="missing")m=null;if(mode==="former")G.off=1;
  let s={stg:stage,d:{vid:9},why:"QA"};if(replay)[G,m,s]=JSON.parse(JSON.stringify([G,m,s]));return s;
 }
 const check=(n,f)=>{try{cases.push([n,!!f()])}catch(e){cases.push([n,false,String(e)])}};
 const snap=s=>JSON.stringify({G,m,s,cap,mem,press,R});
 for(const replay of [false,true])for(const mode of ["replaced","vacant","dead","missing","former","live"])for(const stage of [0,1]){
  const stale=mode!=="live",tag=mode+" stage "+stage+" replay "+replay;
  check(tag+" prompt",()=>{const s=fixture(mode,stage,replay),before=snap(s);return !!STY.vpa.ask(s)===!stale&&snap(s)===before});
  for(const oid of stage===0?["port","cer","trips"]:["back","say","rem"])check(tag+" action "+oid,()=>{const s=fixture(mode,stage,replay),before=snap(s),r=STY.vpa.act(s,oid);if(stale)return r===false&&snap(s)===before;controls.push(snap(s));return !!r&&cap===(oid==="port"?2:3)&&mem.length===(oid==="say"?0:1)&&press.length===(oid==="back"?1:0)&&s.d[stage===0?"w":"w2"]===oid&&R===42});
  check(tag+" expiry",()=>{const s=fixture(mode,stage,replay),before=snap(s);STY.vpa.auto(s);if(stale)return snap(s)===before;controls.push(snap(s));return s.d[stage===0?"w":"w2"]==="none"&&cap===3&&mem.length===0&&press.length===0&&R===42});
 }
 return {cases,controls};
}
const out=new Function(prefix+"\n"+source.slice(i,j)+"\nreturn ("+scenarios.toString()+")()")();
for(const [name,pass,error] of out.cases)test("VP "+name,()=>assert.ok(pass,error));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" replaced vice president receipt after save/reload",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"VP QA",start:"office",age:45,se:"comp"});
 const ids=run(`(()=>{G.off=2;setExec("pres",G.me,"defeated");const v=vpOf();if(!v)throw Error("No VP");const s=sxMake("vpa",G.home,{v:{k:"p",id:v.id}},{vid:v.id,w:0,r0:relOf(v)},"VP QA");s.t=STY.vpa.title(s);G.cap=3;sxAsk(s,0);if(!s.pend||s.askId==null)throw Error("No receipt");vpMake(G.me,true);return {sid:s.id,vid:v.id}})()`);
 assert.equal(run("loadText(saveText())"),true);
 const snap=`JSON.stringify((()=>{const s=G.sx.st.find(x=>x.id===__qaData.sid),v=who(__qaData.vid);return {cap:G.cap,d:s.d,mem:v.mem||[],vp:G.vp,R,sr:G.sx.r}})())`;
 assert.notEqual(run("G.vp"),ids.vid);const before=run(snap,ids);
 assert.equal(run("sxDo(__qaData.sid,'port')",ids),"");assert.equal(run(snap,ids),before);
 run("(()=>{const s=G.sx.st.find(x=>x.id===__qaData.sid),it=G.inbox.find(x=>x.id===s.askId);if(!it)throw Error('Missing receipt');sxExpire(it)})()",ids);
 assert.equal(run(snap,ids),before);
});
