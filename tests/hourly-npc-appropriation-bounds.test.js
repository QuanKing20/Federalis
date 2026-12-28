"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {runtime,ROOT}=require("./desktop-runtime.js");
function scenarios(){
 const rows=[];
 for(const p of ["D","R"])for(const nd of [.5,.55,1,1.7])for(const df of [.55,.6,1,1.9])for(const seed of [42,43]){
  const start={n:{q:12,pp:p,mood:0},F:{ndx:nd,dfx:df,dpt:90,def:3},ld:{USH:{maj:p},USS:{maj:p}}};
  function execute(reload){G=JSON.parse(JSON.stringify(start));R=seed;const g=.012+.01*gs(),nextR=R;R=seed;if(reload){const x=JSON.parse(JSON.stringify({G,R}));G=x.G;R=x.R}fedPolitics();
   const d=p==="D"?1:-1,rawNd=nd*(1+d*.012+g*.3),rawDf=df*(1-d*.01+.004+g*.2),expectedNd=cl(rawNd,Math.min(.55,nd),1.7),expectedDf=cl(rawDf,Math.min(.6,df),1.9);return {nd:G.F.ndx,df:G.F.dfx,R,nextR,expectedNd,expectedDf,rest:G.F.dpt===90&&G.F.def===3}}
  const x=execute(false),y=execute(true);rows.push({name:`${p} domestic ${nd} defense ${df} seed ${seed}`,pass:x.nd===x.expectedNd&&x.df===x.expectedDf&&x.R===x.nextR&&x.rest&&JSON.stringify(x)===JSON.stringify(y),x});
 }
 for(const p of ["D","R"])for(const q of [0,11,12])for(const guard of ["done","active","year"]){G={n:{q,pp:p,mood:0},F:{ndx:.5,dfx:.55,dpt:90,def:3},ld:{USH:{maj:p},USS:{maj:p}},prs:{P:1},ex:{}};if(guard==="done")G.ex.bud={l:"F",fy:2027+Math.floor(q/4),st:"done"};if(guard==="active")G.ex.bud={l:"F",st:"draft"};if(guard==="year")G.ex.bd={["F"+(2027+Math.floor(q/4))]:1};R=42;const before=JSON.stringify({G,R});fedPolitics();rows.push({name:`${p} q${q} ${guard}`,pass:before===JSON.stringify({G,R})})}
 return rows;
}
const sources=["util","fiscal"].map(n=>fs.readFileSync(path.join(ROOT,"src",n+".js"),"utf8"));
const rows=new Function(sources[0]+"\nconst news=()=>{};\n"+sources[1]+"\nreturn ("+scenarios.toString()+")()")();
for(const row of rows)test("NPC appropriation "+row.name,()=>assert.ok(row.pass,JSON.stringify(row.x)));
// Exercise the actual desktop runtime and persisted appropriation multipliers.
for(const [st,pt,sd] of [["OH","D",42],["TX","R",43]])test(st+" seeded career appropriation save replay",()=>{
 const run=runtime(ROOT);
 run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0",{st,pt,sd,nm:"Budget QA",start:"citizen",age:45});
 run("G.F.ndx=.5;G.F.dfx=.55;R=__qaData",sd);
 const saved=run("saveText()");
 const action=()=>{
  assert.deepEqual(JSON.parse(run("JSON.stringify([G.F.ndx,G.F.dfx])")),[.5,.55]);
  return JSON.parse(run(`JSON.stringify((()=>{
   G.n.q=12;G.n.pp=__qaData;G.ld.USH.maj=__qaData;G.ld.USS.maj=__qaData;
   G.F.dpt=90;G.F.def=3;if(G.ex){G.ex.bud=null;G.ex.bd={}}
   const seed=R,g=.012+.01*gs(),nextR=R;R=seed;const d=__qaData==="D"?1:-1;
   const expected=[cl(.5*(1+d*.012+g*.3),.5,1.7),cl(.55*(1-d*.01+.004+g*.2),.55,1.9),nextR];
   fedPolitics();return {actual:[G.F.ndx,G.F.dfx,R],expected};
  })())`,pt));
 };
 const first=action();assert.deepEqual(first.actual,first.expected);
 assert.equal(run("loadText(__qaData)",saved),true);
 assert.deepEqual(action(),first);
});
