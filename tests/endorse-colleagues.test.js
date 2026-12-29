// Friendly colleagues can be asked to endorse the player whoever else is on the list; each further one adds less, and the list opens with those who would say yes.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"..","candidate-qa","campaign-depth-calibration.cjs"),"utf8"),runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process),ROOT=path.join(__dirname,"..","desktop-preview");
// Georgia Democrat, seed 2: the governor and all four chamber leaders of the party are there, five officials who used to fill the list.
const start=(friends,rel=20)=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"GA",pt:"D",sd:2,nm:"A B",age:50,start:"office",se:"comp"});G.yrs=8;G.cash=60;G.me.pet={ush:9e6};G.inbox=[];G.USH.filter(m=>m.st===G.home).forEach(m=>{m.rt=2028});cdAsk("ush");cdFile("ush");G.cap=9;
 FR=G.leg.filter(m=>!m.P&&m.p==="D"&&!endOfficial(m.id)).slice(0,${friends});FR.forEach(m=>{m.rel=${rel}})`);return run};
const list=run=>JSON.parse(run("JSON.stringify(endTargets().map(x=>({id:x.id,t:x.t,v:x.v,yes:endYes(who(x.id))})))"));
test("five officials no longer keep a friendly colleague off the list, and those who would say yes come first",()=>{const run=start(4),L=list(run);
 assert.equal(L.filter(x=>x.t!=="Colleague").length,5,"set-up: five officials");assert.equal(L.filter(x=>x.t==="Colleague").length,4);
 const firstNo=L.findIndex(x=>!x.yes);assert.ok(firstNo>=4);assert.ok(L.slice(firstNo).every(x=>!x.yes))});
test("each further colleague adds less, all of them together stay near one party endorsement, and the order of asking does not matter",()=>{
 const gains=rev=>{const run=start(9),out=[];for(;;){let L=list(run).filter(x=>x.t==="Colleague"&&x.yes);if(!L.length)break;const x=rev?L[L.length-1]:L[0],b=run("cs(G.camp,G.me).end");run(`G.cap=9;askEnd(${x.id})`);out.push(+(run("cs(G.camp,G.me).end")-b).toFixed(3))}return out};
 const a=gains(false);assert.deepEqual(a,[.4,.4,.2,.1,.05]);assert.deepEqual(gains(true),a);
 const sum=a.reduce((x,y)=>x+y,0),odds=.5*Math.exp(sum*.5/1.5),pts=100*(odds/(1+odds)-1/3);assert.ok(pts>7&&pts<=10,`from a third of the vote: ${pts.toFixed(1)} points`)});
test("the page shows a short list with the rest one click away, and drawing it changes nothing",()=>{const run=start(9);const b=run("saveText()");
 for(const e of["elEndorseH({},G.camp)","rkEndBlock({},4)"]){const h=run(e);assert.match(h,/<details[^>]*><summary>\d+ more you could ask<\/summary>/);assert.equal((h.split("<details")[0].match(/askEnd\(/g)||[]).length,4);assert.match(h,/Each further colleague adds less than the last/)}
 assert.equal(run("saveText()"),b)});
test("the party plan spends a slot on a leader who can be won over before a late colleague worth little",()=>{const run=start(9);
 for(let i=0;i<4;i++)run("G.cap=9;askEnd(endTargets().find(x=>x.col&&endYes(who(x.id))).id)");
 run("(()=>{const l=endTargets().find(x=>!x.col);const m=who(l.id);LD=m.id;m.ideo=G.me.ideo;m.fd=1;m.rel=1})()");assert.equal(run("endYes(who(LD))"),false,"set-up");
 const p=JSON.parse(run("JSON.stringify(campPlans(G.camp).find(x=>x.k==='party').parts.map(p=>[p.k,p.x.id]))"));assert.deepEqual(p[0],["court",run("LD")])});
