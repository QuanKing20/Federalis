"use strict";
// The file of a judge or a department head speaks of what they do: no district, no seat campaign, no caucus, no vote to ask for.
const test=require("node:test"),assert=require("node:assert/strict"),load=require("../tools/qa/play/preview-load").previewLoader();
const start=(st,off)=>{const g=load();g.run(`render=()=>{};newGame({st:"${st}",pt:"D",sd:7,nm:"Dana Whitfield",start:"${off}",age:44,se:"safe"});G.intro=0;MN.on=0;tick(1)`);return g};
const plain="h=>h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')";
const NOT=/district|caucus|Coalition|Mainstream|First elected|run for the seat|sit in a chamber|Recent votes|what (she|he|they) wants? for a vote|undefined|\bNaN\b/i;
test("every judge: how they came to the bench, with the year it happened",()=>{for(const st of ["MI","VA","CA","TX"]){const g=start(st,"office");
 for(const x of JSON.parse(g.run(`JSON.stringify(["S","F"].flatMap(l=>G.ct.sc[l]).filter(Boolean).map(who).map(m=>({nm:m.nm,y:2027+Math.floor(m.apt.q/4),by:m.apt.by,h:(${plain})(proH(m)),c:careerOf(m)})))`))){
  assert.doesNotMatch(x.h,NOT,x.nm+": "+x.h);assert.match(x.h,new RegExp("on the court since "+x.y));assert.match(x.h,/How (she|he) decides/);
  assert.match(x.h,x.by==="the voters"?new RegExp("won a seat on the .+ in the "+x.y+" election"):x.by==="the legislature"?/by the legislature in/:/was appointed to the/);
  assert.equal(2027+Math.floor(x.c[0][0]/4),x.y,"the career line stands in the year they took the seat");assert.equal(x.c.length,1);}}});
test("a judge's file counts the votes on the player's laws",()=>{const g=start("MI","governor");g.run(`globalThis.BR=benchRec;benchRec=()=>({[G.ct.sc.S[0]]:{s:2,u:1}})`);
 assert.match(g.run(`(${plain})(proH(who(G.ct.sc.S[0])))`),/Voted to strike 2 parts and to uphold 1 part of the laws and orders you were behind/);});
test("a department head: how the department is doing, and only the governor is told they can replace them",()=>{const g=start("MI","governor");g.run('G.off=1');const h=()=>g.run(`(()=>{const a=ags("S").find(a=>headOf(a));return a?(${plain})(proH(headOf(a))):""})()`);
 g.run(`if(!ags("S").some(a=>headOf(a)))ags("S")[0].head=mkSec("S","edu","D",0).id`);const own=h();assert.doesNotMatch(own,NOT,own);assert.match(own,/Department head/);assert.match(own,/or replace \w+\. A replacement needs a yes from the State Senate/);
 g.run("G.off=0");assert.match(h(),/answers to the governor, not to you/);});
test("a special election in an even seat is not called a lean of 0 points",()=>{const g=start("OH","citizen");const t=g.run(`(()=>{for(const m of members("SH"))if(m)m.dl=.3;const s=STY.spe.mk();return s?s.why:""})()`);assert.match(t,/leans to neither party/);assert.doesNotMatch(t,/by 0 points/);});
