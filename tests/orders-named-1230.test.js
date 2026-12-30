"use strict";
// Executive orders: the button and the click give the same reason, and two orders never share one name in the record.
const test=require("node:test"),assert=require("node:assert/strict"),{newGame}=require("./desktop-hourly-harness.js");
const gov=(s=5)=>{const g=newGame("OH","D",s);g.run("render=function(){};syncSeat();setExec('gov',G.me);G.cap=9;G.off=1");return g};
const pres=(s=5)=>{const g=newGame("OH","D",s);g.run("render=function(){};G.off=2;syncSeat();setExec('pres',G.me);G.cap=9");return g};
const sheet=g=>g.run("EXPROTO.renderString('L2')");
test("an order in force cannot be signed again: the desk says why before the click",()=>{
 const g=gov();g.run("xOrder('surge','edu')");assert.equal(g.run("ordInForce('surge','edu')"),true);
 assert.match(g.run("ordShut('surge','edu')"),/already in force/);
 const n=g.run("G.ex.ord.length");g.run("xOrder('surge','edu')");assert.equal(g.run("G.ex.ord.length"),n);assert.match(g.run("msg"),/already in force/);
 const own=g.run("ordCatH(exLv())");assert.match(own,/disabled>In force<\/button> <small class="m">That order is already in force/,"the desk players use");assert.ok(!own.includes("xOrder('surge','edu')"));g.run("G.cap=0");assert.match(g.run("ordCatH(exLv())"),/disabled title="Your schedule is full/);
 const h=sheet(g);assert.match(h,/disabled>In force<\/button><p class="xp-L2-note">That order is already in force/);assert.ok(!h.includes("xOrder('surge','edu')"))});
test("a tariff that is over is refused for its real reason: run out, ended by you, or struck down",()=>{
 const g=pres();g.run("xOrder('tariff')");assert.ok(g.run("G.ex.ord.some(r=>!r.by&&/ariff/.test(r.nm))"),"signed");
 const say=st=>g.run(`(()=>{const r=G.ex.ord.find(r=>!r.by&&/ariff/.test(r.nm));r.st="${st}";return ordShut("tariff")})()`);
 assert.match(say("expired"),/had its 150 days/);assert.match(say("struck"),/court struck this tariff down/);assert.match(say("revoked"),/You ended this tariff before/);
 assert.match(sheet(g),/disabled>Not available<\/button>/);
 for(const st of["struck","revoked"])assert.doesNotMatch(say(st),/has had its/)});
test("other executives never sign an order that is still in force, and no two orders share a name",()=>{let seen=0;
 for(const [st,p,s] of[["OH","D",5],["TX","R",7],["CA","D",9],["PA","R",11]]){const g=newGame(st,p,s);g.run("for(let i=0;i<28;i++)tick()");
  const L=JSON.parse(g.run("JSON.stringify(G.ex.ord.map(r=>({l:r.l,nm:r.nm,full:r.full||r.nm,q:r.q,st:r.st})))"));seen+=L.length;
  for(const l of["F","S"]){const A=L.filter(r=>r.l===l),act=A.filter(r=>r.st==="active").map(r=>r.full);
   assert.equal(new Set(A.map(r=>r.nm)).size,A.length,"names: "+A.map(r=>r.nm).join(" | "));assert.equal(new Set(act).size,act.length,"in force twice: "+act.join(" | "))}}
 assert.ok(seen>=6,"orders seen in four careers: "+seen);
 const g=gov(),names=()=>JSON.parse(g.run("JSON.stringify(G.ex.ord.filter(r=>!r.by).map(r=>[r.nm,r.full]))"));
 g.run("xOrder('surge','edu');G.ex.ord.find(r=>!r.by).st='revoked';G.n.q+=3;G.cap=9;xOrder('surge','edu')");const [b,a]=names().sort((x,y)=>(x[1]?0:1)-(y[1]?0:1));
 assert.equal(names().length,2);assert.equal(b[1],a[0]);assert.match(b[0],/\(Q\d 20\d\d\)$/);assert.equal(g.run("ordInForce('surge','edu')"),true,"the dated order still counts as this one")});
test("the emergency card says it does not reach tariffs (Learning Resources v. Trump, 2026)",()=>{const g=pres();assert.match(g.run("natEmH()"),/except those on tariffs/)});
test("a federal budget of cuts never says borrowing pushes rates up",()=>{const g=pres(),say=n=>g.run(`budFiscal({l:"F",req:Object.fromEntries(BAREA.map(k=>[k,${n}]))})`);
 assert.match(say(3),/more borrowing pushes mortgage rates up/);assert.match(say(-3),/less borrowing takes a little pressure off/);assert.doesNotMatch(say(-3),/pushes mortgage rates up/)});
test("the three answers of an annual address read differently and name your own department",()=>{
 for(const s of[5,6,7,8]){const g=s%2?gov(s):pres(s);g.run("for(let i=0;i<4;i++)tick();G.n.q=Math.ceil(G.n.q/4)*4;G.ex.adrQ=-9;exAddress()");
  const L=JSON.parse(g.run("(()=>{const i=G.inbox.find(i=>i.sub==='adr'&&i.st==='open');return JSON.stringify(i.opts.filter(o=>/^k:/.test(o.id)).map(o=>cxlOf('i:'+i.id+':'+o.id)))})()"));
  assert.equal(L.length,3);assert.equal(new Set(L).size,3,L.join(" | "));for(const t of L){assert.match(t,/Your Department of/);assert.ok(t.length<170,t)}}});
test("no answer on a cabinet feud warns of what silence does, as the 'stay out of it' answer does",()=>{const g=pres(),k=JSON.parse(g.run("JSON.stringify(Object.keys(CXL).filter(k=>/:ign$/.test(k)&&typeof CXL[k]=='string').map(k=>[k,CXL[k],cxlHush(k.replace(':ign',''))]))"));
 assert.equal(k.find(x=>x[0]==="pcl/0:ign")[2],"If nobody settles it, it becomes public and both departments suffer.");for(const [,full,t] of k)assert.ok(full.endsWith(t))});
test("a bill you signed is reported as signed, not as waiting on your desk",()=>{const g=pres();
 const t=(st,why)=>g.run(`(()=>{G.done.unshift({id:99123,t:"Probe Act",st:"${st}",why:"${why}",hist:[{t:"x"}]});const r=STY.pvs.title({d:{bid:99123}});G.done.shift();return r})()`);
 assert.equal(t("law",""),"You signed “Probe Act”");assert.equal(t("dead","vetoed"),"You vetoed “Probe Act”");assert.equal(t("law","Enacted over a veto"),"“Probe Act” passed over your veto")});
test("a President's own request to Congress leads the quarter report, once, and says when it reaches the desk",()=>{const g=pres();
 const r=JSON.parse(g.run(`(()=>{G.dig=[];const s0=qrSnap();G.n.q++;const b={id:99124,t:"Care Act",req:1,lvl:"F",st:"exec",ch:"USS",sp:{id:members("USH")[0].id,nm:"X"},hist:[]};G.bills.push(b);G.dig.unshift({q:dt(),t:"Care Act: Passed the U.S. Senate: Yeas 55, Nays 44.",bid:99124});
  const x=qrBuild(s0,1,3,G.dig.map(e=>e.t),"");G.off=0;const y=qrOwn(s0,qrSnap());G.off=2;G.bills.pop();return JSON.stringify({own:x.own,also:x.also,y:y.L.length})})()`));
 assert.equal(r.own[0].t,"“Care Act” passed and is on your desk");assert.match(r.own[0].x,/Yeas 55/);assert.ok(!r.also.some(t=>/Care Act/.test(t)));assert.equal(r.y,0,"someone out of the executive does not own it")});
test("the compromise in a cabinet quarrel fits what the quarrel is about",()=>{const g=pres();assert.equal(g.run("PCS.length===PCT.length&&new Set(PCS).size===PCS.length"),true)});
test("advisers never recommend a step the crisis card does not offer",()=>{const g=pres();assert.doesNotMatch(g.run("JSON.stringify([PCV.oil,PCM.oil])"),/reserve/i)});
test("a department head's caption is the post they hold now",()=>{const g=newGame("OH","D",5);const L=JSON.parse(g.run("JSON.stringify(ags('S').filter(a=>headOf(a)).map(a=>[postSay(headOf(a)),AGT.S[a.id]]))"));assert.ok(L.length>3);for(const [a,b] of L)assert.equal(a,b)});
