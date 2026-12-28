"use strict";
// Election night explains a presidential result against the last national poll and projection, hidden national factors are bounded, the campaign advice follows the race, and the race is named correctly.
// Usage: node candidate-qa/presidential-night-explained.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";let n=0,bad=0;const ok=(m,f)=>{try{f();n++;console.log("PASS",m)}catch(e){bad++;console.log("FAIL",m,"|",e.message.split("\n")[0])}};
const J=(g,s)=>JSON.parse(g("JSON.stringify("+s+")")??"null");
const nights=[],leads=[],hid=[];
for(const [st,pt,sd] of [["OH","D",60],["PA","R",13],["GA","D",14],["TX","R",43],["NC","D",304],["NY","D",34]]){
 const g=runtime(root);g(`render=()=>{};startFresh();newGame({st:'${st}',pt:'${pt}',sd:${sd},nm:'Marian Cole',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';G.prs.tm=2;campTick();cdAsk('pres');cdFile('pres')`);
 const L=[];for(let q=0;q<7;q++){g("if(G.camp.ph==='prim')Object.assign(cs(G.camp,G.me),{end:3,gnd:95,fav:40});G.cash=q=G.camp.ph==='gen'?40:12");
  L.push(g("(campaignBriefH(G.camp,G.camp.ph==='prim'?whyPrimary(G.camp,G.me.p):null,G.camp.ph==='gen'?presPoll(G.camp):null).match(/<h3>.*?<\\/h3><p>(?:<b>(.*?)<\\/b>)?/)||[])[1]||''"));
  if(q===6)g("var ZH=JSON.parse(JSON.stringify(G.camp.hid)),ZN={ev:G.camp.ph==='gen'?presPoll(G.camp).ev:null}");g("G.inbox=[];tick(1)");if(!g("!!(G.camp&&inRace(G.camp))"))break}
 leads.push(L);if(g("!!(G.en&&G.en.mine&&G.en.k==='pres'&&G.en.myShare!=null)"))nights.push({g,en:J(g,"{p:G.en.myPoll,s:G.en.myShare,mv:G.en.mv,map:G.en.map,ev:G.en.ev,t:G.en.title}"),N:J(g,"ZN"),p:pt});
 hid.push(...J(g,"Array.from({length:80},(_,i)=>{const C={k:'pres',hid:{ld:gs()*.9,sw:gs()*1.3}};typeof natCap==='function'&&natCap(C);return C.hid.ld+C.hid.sw})"))}
ok("careers reached a presidential election night",()=>assert.ok(nights.length>=4,"only "+nights.length));
ok("the night compares the count with the last published national poll",()=>nights.forEach(x=>assert.ok(x.en.p>30&&x.en.p<70&&typeof x.en.s==="number","poll "+x.en.p)));
ok("it names what moved nationally, each by at least half a point",()=>{const y=nights.filter(x=>x.en.mv&&x.en.mv.length);assert.ok(y.length>=3);y.forEach(x=>x.en.mv.forEach(m=>assert.ok(Math.abs(m[1])>=.5)))});
ok("the map line's figures are the real ones",()=>{const y=nights.filter(x=>x.en.map);assert.ok(y.length>=1,"no run moved by 20 electoral votes");y.forEach(x=>{const m=/projection you last saw had you at (\d+) electoral votes; you finished with (\d+)/.exec(x.en.map);assert.equal(+m[1],x.N.ev);assert.equal(+m[2],x.en.ev[x.p])})});
ok("hidden national factors stay within 3 points of share",()=>{assert.ok(hid.length>=400);assert.ok(Math.max(...hid.map(Math.abs))<=3.0001,"max "+Math.max(...hid.map(Math.abs)))});
ok("the race is called the 2028 presidential election",()=>nights.forEach(x=>assert.equal(x.en.t,"2028 presidential election")));
ok("the advice opens with news of the race, and the news changes between quarters",()=>{for(const L of leads){const w=L.filter(Boolean);assert.ok(w.length>=4,"news in "+w.length+" of "+L.length);for(let i=1;i<L.length;i++)assert.ok(!L[i]||L[i]!==L[i-1],"repeated: "+L[i])}});
ok("a freed prisoner with no portrait is shown by initials",()=>{const h=nights[0].g("(()=>{QREP={g:G,q:G.n.q,k:1,title:'x',rows:[],ev:[{sid:1,t:'Elena Whitfield, whom you freed, is working',x:'',id:null,nm:'Elena Whitfield'},{sid:2,t:'No person',x:'',id:null,nm:''}],also:[],desk:0};const h=qrepH();QREP=null;return h})()");assert.match(h,/qr-dot[^>]*>EW</);assert.equal((h.match(/qr-dot/g)||[]).length,1)});
console.log(n+" passed, "+bad+" failed");if(process.argv[3])leads.forEach(L=>console.log(L));if(process.argv[3])nights.forEach(x=>console.log(x.en));process.exit(bad?1:0);
