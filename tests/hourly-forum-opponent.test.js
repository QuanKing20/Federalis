"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {ROOT,runtime}=require("./lib/desktop-runtime");
const source=fs.readFileSync(path.join(ROOT,"src","grassroots.js"),"utf8");
function cases(){
 const rows=[];
 for(const [home,p,seed] of [["OH","D",42],["TX","R",43]])for(const mode of ["live","independent","legacy","dead","replaced","missing","self","expired","other-race"])for(const replay of [false,true]){
  const other=p==="D"?"R":"D",me={id:0,P:true,p,cit:1,fav:0,nid:20,gr:{acc:[{pl:"school"}],ev:{}}},opp={id:2,p:other,nm:"Opponent"},next={id:3,p:other,nm:"Replacement"};
  if(mode==="dead")opp.out={how:"died"};
  G={home,off:-1,run:"seat",me,people:[me,opp,next],camp:{id:7,k:"seat",ph:"gen",nom:{[p]:me,[other]:mode==="replaced"?next:mode==="missing"||mode==="independent"?null:opp},ind:mode==="independent"?opp:null,dead:mode==="expired"}};
  let s={open:1,d:{race:mode==="other-race"?6:7,oid:mode==="missing"?null:mode==="self"?0:2}};
  if(mode==="legacy")delete s.d.race;
  R=seed;notes=[];draws=0;closed=null;
  if(replay){G=JSON.parse(JSON.stringify(G));G.me=who(0);for(const k of ["D","R"])if(G.camp.nom[k])G.camp.nom[k]=who(G.camp.nom[k].id);if(G.camp.ind)G.camp.ind=who(G.camp.ind.id);s=JSON.parse(JSON.stringify(s))}
  const before=JSON.stringify([G,s]),ask=STY.gre.ask(s),hit=ask?.opts.find(o=>o.id==="hit"),result=STY.gre.act(s,"hit");
  const valid=["live","independent","legacy"].includes(mode);
  const pass=valid?!!hit&&!hit.lock&&typeof result==="string"&&notes.length===1&&notes[0][0]===2&&draws===1&&s.open===0&&G.me.fav===1&&G.me.nid===24:(!hit||!!hit.lock)&&result===false&&JSON.stringify([G,s])===before&&R===seed&&notes.length===0&&draws===0&&closed===null;
  rows.push({name:[home,mode,replay?"reload":"direct"].join(" "),pass});
  if(!["expired","other-race"].includes(mode)){
   for(const [action,fav,nid,nDraw] of [["pos",1.2,1.5,0],["plan",3,2.5,1],["story",3.5,3.5,0]]){
    [G,s]=JSON.parse(before);G.me=who(0);for(const k of ["D","R"])if(G.camp.nom[k])G.camp.nom[k]=who(G.camp.nom[k].id);if(G.camp.ind)G.camp.ind=who(G.camp.ind.id);
    R=seed;notes=[];draws=0;closed=null;
    const result=STY.gre.act(s,action);
    rows.push({name:[home,mode,replay?"reload":"direct",action].join(" "),pass:typeof result==="string"&&s.open===0&&G.me.fav===fav&&G.me.nid===20+nid&&draws===nDraw&&!notes.length});
   }
  }
 }
 return rows;
}
const setup='let G,R,notes,draws,closed;const STY={},OUTK=[],OOG={},who=id=>G.people.find(m=>m.id===id),inRace=C=>C&&!C.out&&!C.dead&&(C.nom[G.me.p]===G.me||C.ind===G.me),sxLock=(v,s)=>v?"":s,cl=(v,l,h)=>Math.max(l,Math.min(h,v)),rnd=()=>{draws++;R=(R*1664525+1013904223)>>>0;return .2},ooC=(k,v)=>G.me[k]=(G.me[k]||0)+v,remember=(m,...a)=>notes.push([m.id,...a]),sxEnd=(s,t)=>{s.open=0;closed=t};';
for(const row of new Function(setup+source+"\nreturn ("+cases.toString()+")()")())test("forum opponent "+row.name,()=>assert.ok(row.pass));
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test("native "+st+" forum target after save/load",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Forum QA",start:"citizen",age:45});
 const id=run("(()=>{G.run='seat';const C=G.camp=buildContest('seat',NEXTY());C.ph='gen';C.nom[G.me.p]=G.me;const p=G.me.p==='D'?'R':'D';C.nom[p]=C.hop[p][0];C.ind=null;const s=sxRng(()=>STY.gre.mk());return s.id})()");
 const save=run("saveText()");
 assert.equal(run("loadText(__qaData)",save),true);
 const story="G.sx.st.find(s=>s.id==="+id+")";
 assert.equal(run("!!STY.gre.ask("+story+").opts.find(o=>o.id==='hit').lock"),false);
 run("who("+story+".d.oid).out={how:'died',q:G.n.q}");
 const before=run("saveText()"),rng=run("R"),srng=run("G.sx.r");
 assert.equal(run("!!STY.gre.ask("+story+").opts.find(o=>o.id==='hit').lock"),true);
 assert.equal(run("sxRng(()=>STY.gre.act("+story+",'hit'))"),false);
 assert.equal(run("R"),rng);assert.equal(run("G.sx.r"),srng);assert.equal(run("saveText()"),before);
 assert.equal(run("typeof sxRng(()=>STY.gre.act("+story+",'pos'))"),"string");
});
