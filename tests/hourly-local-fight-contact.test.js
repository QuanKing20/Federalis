"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
function controlled(source){
 const gri=source.slice(source.indexOf("const GRI="),source.indexOf("const GRK="));
 const rules=source.slice(source.indexOf("// ---- A local fight:"),source.indexOf("// ---- The county party"));
 return new Function(`
 const STY={},G={me:{p:"D",nid:15},n:{q:1},grp:{}},OOG={edu:"lab"},GNAME=x=>x;
 let inc,g,o,draws,mem,benefits,slots,roll;
 const who=id=>id===7?inc:null,oo=()=>o,grS=()=>g,sxLock=(ok,why)=>ok?null:why;
 const rnd=()=>{draws++;return roll},remember=(...x)=>mem.push(x.slice(1)),ooC=(...x)=>benefits.push(x),sxSlot=()=>{slots++;return true};
 `+gri+rules+`
 const results=[],controls=[];
 for(const type of ["dead","missing","living","retired","legacy"])for(const replay of [false,true])for(const mode of ["ally","chance","refusal","speak"]){
 inc=type==="missing"||type==="legacy"?null:{id:7,nm:"Representative",p:mode==="ally"?"D":"R",rel:mode==="ally"?5:0,...(type==="dead"?{out:{how:"died"}}:type==="retired"?{out:{how:"retired"}}:{})};
 g={};o={org:8};draws=slots=0;mem=[];benefits=[];roll=mode==="refusal"?.9:.1;
 let s={d:{pk:"edu",i:0,iid:type==="legacy"?null:7,sup:0,opp:4},t0:0};
 if(replay){s=JSON.parse(JSON.stringify(s));inc=JSON.parse(JSON.stringify(inc));}
 const snap=()=>JSON.stringify({s,g,o,draws,slots,mem,benefits,inc});
 const before=snap(),option=STY.gra.ask(s).opts.find(x=>x.id==="inc");
 const stale=type==="dead"||type==="missing",result=STY.gra.act(s,mode==="speak"?"speak":"inc");
 let ok;
 if(mode==="speak"){ok=typeof result==="string"&&slots===1&&s.d.sup>0;controls.push(snap());}
 else if(stale)ok=!!option.lock&&result===false&&snap()===before;
 else{ok=!option.lock&&typeof result==="string"&&s.d.asked===1&&slots===0&&draws===(mode==="ally"&&type!=="legacy"?0:1)&&s.d.sup===(mode==="refusal"?0:1)&&mem.length===(type==="legacy"?0:1);controls.push(snap());}
 results.push([type+" "+mode+" replay="+replay,!!ok]);
 }
 return {results,controls};`)();
}
const out=controlled(fs.readFileSync(path.join(ROOT,"src","grassroots.js"),"utf8"));
for(const [name,ok] of out.results)test("local fight "+name,()=>assert.ok(ok,name));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("seeded "+st+" deceased local fight representative after reload",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Local Fight QA",start:"citizen",age:45,se:"comp"});
 const ids=JSON.parse(run('(()=>{const c=sxPerson(0,G.me.p);c.rel=12;pool()[c.id]=c;const s=sxMake("gra",G.home,{i:{k:"p",id:c.id}},{pk:"edu",i:0,iid:c.id,sup:0,opp:4},"Local fight");s.t="Local fight";sxAsk(s,0);return JSON.stringify([s.id,c.id])})()'));
 assert.equal(run("G.sx.st.find(s=>s.id===__qaData).pend",ids[0]),1);
 run('who(__qaData).out={how:"died",q:G.n.q}',ids[1]);
 assert.equal(run("loadText(saveText())"),true);
 const snap=()=>run('JSON.stringify([G.cap,G.me.gr,G.me.oo,G.cash,R,G.sx.r,who(__qaData[1]),G.sx.st.find(s=>s.id===__qaData[0])])',ids);
 const before=snap();
 assert.match(run('sxAskOf(G.sx.st.find(s=>s.id===__qaData)).opts.find(o=>o.id==="inc").lock',ids[0]),/no longer available/);
 assert.equal(run('sxDo(__qaData,"inc")',ids[0]),"");
 assert.equal(snap(),before);
 assert.equal(run('typeof sxDo(__qaData,"speak")',ids[0]),"string");
 assert.equal(run('G.sx.st.find(s=>s.id===__qaData).d.sup>0',ids[0]),true);
});
