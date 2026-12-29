// Moving up: the player picks any U.S. House district in the state (home by default) and pays for running away from home, an open House seat draws real primary rivals, and the player hears of open seats well before filing closes.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"..","candidate-qa","campaign-depth-calibration.cjs"),"utf8"),runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process),ROOT=path.join(__dirname,"..","desktop-preview");
const start=(st,pt,sd)=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"A B",age:42,start:"office",se:"safe"});G.yrs=8;G.cash=60;G.me.pet={ush:9e6};G.inbox=[]`);return run};
// Everyone in the state's delegation stands again except the member named here.
const fix=(run,off)=>run(`G.opn=0;G.USH.filter(m=>m.st===G.home).sort((a,b)=>Math.abs(a.dl-G.me.dl)-Math.abs(b.dl-G.me.dl)||a.id-b.id).forEach((m,i)=>{m.amb=1;m.yrs=2;m.sc=0;m.dl=G.me.dl+i*${off.gap};m.nm="Member "+i;m.p=G.me.p;if(i===${off.i})m.rt=2028})`);
test("the House race offered first is the open seat that suits the player best, then the home district; never a hostile open seat",()=>{
 const seat=(gap,i,sign=1)=>{const run=start("NC","D",41);fix(run,{gap,i});if(sign<0)run("G.USH.filter(m=>m.st===G.home).find(m=>m.nm==='Member "+i+"').dl=-20");return run("raceSeat('ush',2028).nm")};
 assert.equal(seat(2,3),"Member 3","an open seat is offered ahead of a sitting member of the player's party");assert.equal(seat(2,0),"Member 0");assert.equal(seat(2,99),"Member 0","nobody is leaving: home");assert.equal(seat(2,3,-1),"Member 0","an open seat the other party usually wins is not offered");
 const run=start("NC","D",41);fix(run,{gap:2,i:3});run("G.USH.find(m=>m.nm==='Member 5').rt=2028");assert.equal(run("raceSeat('ush',2028).nm"),"Member 3","of two, the one most like home");
 run("G.me.nem={id:G.USH.find(m=>m.nm==='Member 2').id,k:'ush'}");assert.equal(run("raceSeat('ush',2028).nm"),"Member 2","a rematch stays a rematch")});
test("before declaring and before filing the game says a sitting member is in the way, and names an open seat instead",()=>{
 const txt=h=>h.replace(/<[^>]+>/g," ").replace(/\s+/g," "),pages=r=>["detailH('ush',2028)","elOfficeDetail(1,'ush',2028)"].map(x=>txt(r(x)));
 const run=start("NC","D",41);fix(run,{gap:2,i:3});const d=n=>run(`G.USH.find(m=>m.nm==="Member ${n}").dist`);
 for(const h of pages(run)){assert.match(h,/nobody in office is running for it/);assert.match(h,new RegExp(`District ${d(3)} is an open seat: nobody in office is running for it\\. We chose it for you\\. You live in District ${d(0)}, where Member 0 is running again`));assert.doesNotMatch(h,/Hard race/)}
 run(`hdPick(${d(1)})`);for(const h of pages(run)){assert.match(h,/Hard race\. Member 1 already holds this office, is in your own party and is running again/);assert.match(h,/Only about 2 in 100 House members lose a primary/);assert.match(h,new RegExp(`You may still run\\. District ${d(3)} is open`));assert.match(h,/Declare candidacy/)}
 run("cdAsk('ush')");for(const h of pages(run))assert.match(h,/primary against Member 1, who holds this office/);
 run("CD.ask=null;G.USH.find(m=>m.nm==='Member 1').p='R'");for(const h of pages(run)){assert.match(h,/Member 1 \(Republican\) holds this office and is running again\. Only about 4 in 100 House members lose in November/);assert.doesNotMatch(h,/Hard race/)}
 run("cdAsk('ush')");for(const h of pages(run))assert.match(h,/Member 1 \(Republican\) holds this office/);
 run("cdFile('ush')");assert.equal(run("G.camp.seat.nm"),"Member 1","the hard race is never blocked")});
test("before declaring, an open primary is explained: where the player stands today, what holds them back and what can still be done in time",()=>{
 const go=allies=>{const run=start("NC","D",41);fix(run,{gap:2,i:3});run("G.me.nid=30;G.camp=null");if(!allies)run("CHALL.flatMap(members).concat(G.gov).forEach(m=>{if(m&&!m.P)m.rel=-20})");else run("endTargets().slice(0,2).forEach(x=>who(x.id).rel=40)");return run},P=r=>JSON.parse(r("JSON.stringify(primFore('ush',2028))"));
 const a=go(1),n=go(0),x=P(a),y=P(n),end=o=>o.does.find(d=>d.k==="end").t;
 assert.equal(x.n,2);assert.match(x.t,/^Your first contest is the Democratic primary, in \d quarters\. Expect two rivals, one of them well known and well funded\. Our estimate, if it were held today: you would get between \d+% and \d+%\.$/);
 assert.ok(+/could add about (\d+) points/.exec(end(x))[1]>=5);assert.ok(x.hi-x.lo>=10,"a range, not a promise");assert.match(end(y),/None would endorse you today/);
 assert.match(x.does.find(d=>d.k==="nid").t,/About 15% know you in this district/,"half as well known away from home");assert.match(x.does.find(d=>d.k==="ad").t,/just before the primary/);
 for(const q of["detailH('ush',2028)","elOfficeDetail(1,'ush',2028)"]){assert.match(a(q),/Your party’s primary\./);assert.match(a(q),/Ask for endorsements\./)}
 a("cdAsk('ush')");assert.match(a("detailH('ush',2028)"),/Expect two rivals/,"said again before filing");
 n("hdPick(homeHD().dist)");assert.equal(n("primFore('ush',2028)"),null,"a sitting member has a card of their own (primAhead)")});
test("the forecast never suggests asking somebody who may run for the same office, and one point is not \"1 points\"",()=>{let named=0,held=0,one=0;
 for(const[st,pt,sd]of[["NC","D",41],["OH","R",7],["PA","D",19],["TX","R",33],["GA","D",2],["MI","R",3]]){const run=start(st,pt,sd);run("G.camp=null;G.gov.p=G.me.p;endTargets().forEach(x=>who(x.id).rel=40)");
  const wide=()=>JSON.parse(run("JSON.stringify(hopefuls('pres',G.me.p,99,false).map(m=>m.nm))")),end=()=>run("primFore('pres',2028).does[0].t");
  // The governor is made the least likely of those who want it, so they are outside the likely field shown but may still run.
  run("G.gov.amb=.01;G.gov.yrs=0;G.gov.hi=0;G.gov.cash=1");const W=wide();assert.ok(W.length>5);const t=end();assert.match(t,/would say yes today/);
  const g=run("G.gov.nm");if(W.includes(g))held++;for(const nm of W)assert.ok(!t.includes(nm+" ("),`${st}: ${nm} may run`);named++;
  run("CHALL.flatMap(members).forEach(m=>{if(!m.P)m.rel=-20})");if(W.includes(g))assert.match(end(),new RegExp(g+" \\(Governor\\) likes you, but may run for this office too"));
  // A weak friend: a single point.
  run("CHALL.flatMap(members).filter(m=>m.p===G.me.p&&!m.P&&!hopefuls('pres',G.me.p,99,false).includes(m)).slice(0,1).forEach(m=>m.rel=40);G.me.nid=5");const u=end();assert.doesNotMatch(u,/\b1 points/);if(/about 1 point\./.test(u))one++}
 assert.equal(named,6);assert.ok(held>=4,"governors who may run: "+held);assert.ok(one>=1,"a one-point gain was seen")});
test("the primary forecast is close to the race that is really built, and looking at it changes nothing",()=>{let d=0,n=0;
 for(const[st,pt,sd]of[["NC","D",41],["OH","R",7],["PA","D",19],["TX","R",33],["GA","D",2],["MI","R",3]]){const run=start(st,pt,sd);fix(run,{gap:2,i:3});run("G.me.nid=40;G.camp=null");const b=run("saveText()"),f=run("primFore('ush',2028).you"),lo=run("primFore('ush',2028).lo"),hi=run("primFore('ush',2028).hi");run("primFore('gov',2028);primFore('uss',2028);primFore('pres',2028)");assert.equal(run("saveText()"),b);
  run("cdAsk('ush');cdFile('ush')");assert.equal(run("G.camp.k"),"ush");const real=run("primShares(G.camp,G.camp.hop[G.me.p],G.me.p)[G.me.id]");assert.ok(real>=lo-1&&real<=hi+1,`${st}: said ${lo} to ${hi}, really ${real.toFixed(0)}`);d+=f-real;n++}
 assert.ok(Math.abs(d/n)<7,`off by ${(d/n).toFixed(1)} on average`)});
test("House seats come open near the real 9.9% from the first election of a new career, and nobody in an older career leaves because of it (Brookings, table 2-7)",()=>{let n=0,o=0;
 for(const[st,pt,sd]of[["NC","D",41],["OH","R",7],["PA","D",19],["TX","R",33]]){const run=start(st,pt,sd),c=()=>JSON.parse(run("(()=>{const U=G.USH.filter(m=>!m.P);return JSON.stringify([U.length,U.filter(m=>!willRun(m,'ush',2028,m.st)).map(m=>m.id)])})()"));const a=c();n+=a[0];o+=a[1].length;
  assert.equal(run("G.opn"),1);run("loadText(saveText())");assert.deepEqual(c(),a,"loading changes nobody's plans");
  run("delete G.opn");const b=c();assert.ok(b[1].length<a[1].length);assert.ok(b[1].every(id=>a[1].includes(id)));assert.equal(run("tenGap('ush',2028)"),0,"an older career has no such years")}
 assert.ok(o/n>.075&&o/n<.125,`${(100*o/n).toFixed(1)}%`)});
test("the race is for the home district until the player picks another; any House district in the state may be picked",()=>{
 const run=start("NC","D",41);fix(run,{gap:9,i:3});run("G.USH.find(m=>m.nm==='Member 3').rt=null");assert.equal(run("raceSeat('ush',2028).nm"),"Member 0");
 const d=run("G.USH.find(m=>m.nm==='Member 3').dist");run("G.USH.find(m=>m.nm==='Member 3').rt=2028");run(`hdPick(${d})`);assert.equal(run("raceSeat('ush',2028).nm"),"Member 3");
 run("cdAsk('ush');cdFile('ush')");assert.equal(run("G.camp.seat.nm"),"Member 3","the screen and the race use the same seat");assert.equal(run("G.camp.runs"),false);assert.equal(run("G.camp.away"),1);
 const out=run("G.USH.find(m=>m.st!==G.home).dist+100");run(`hdPick(${out})`);assert.equal(run("G.me.hdp.d"),d,"a district that is not in the state cannot be picked")});
test("running away from home costs recognition and votes; the district you live in does not",()=>{
 const go=pick=>{const run=start("NC","D",41);fix(run,{gap:2,i:3});run("G.me.nid=40");run(`hdPick(G.USH.find(m=>m.nm==='Member ${pick?3:0}').dist)`);run("cdAsk('ush');cdFile('ush')");return run};
 const h=go(0),a=go(1);assert.equal(h("cs(G.camp,G.me).nid"),40);assert.equal(a("cs(G.camp,G.me).nid"),20);
 assert.equal(a("termsOf(G.camp,{nom:{D:G.me,R:G.camp.hop.R[0]}}).x.P.find(p=>p[0]==='Local roots')[1]"),-2.5);assert.equal(h("!!termsOf(G.camp,{nom:{D:G.me,R:G.camp.hop.R[0]}}).x.P.find(p=>p[0]==='Local roots')"),false);
 assert.ok(a("pTerms(G.camp,G.me,'D').roots")<0);assert.equal(h("pTerms(G.camp,G.me,'D').roots"),0)});
test("an open House seat draws rivals in the player's own primary; the leaving member is not one of them",()=>{
 const run=start("NC","D",41);fix(run,{gap:2,i:3});run("hdPick(G.USH.find(m=>m.nm==='Member 3').dist);cdAsk('ush');cdFile('ush')");assert.equal(run("G.camp.hop.D.length"),3);assert.equal(run("G.camp.hop.D.includes(G.camp.seat)"),false)});
test("the office page says the seat is open, and who is leaving",()=>{const run=start("NC","D",41);fix(run,{gap:2,i:3});assert.match(run("houseDistrictsH(2028)").replace(/<[^>]+>/g," ").replace(/\s+/g," "),/\d open seats? in North Carolina[\s\S]*?half as well[\s\S]*?Open seat Member 3/);run("hdPick(G.USH.find(m=>m.nm==='Member 3').dist)");assert.match(run("detailH('ush',2028)"),/class="hd-pick"/,"the picker is on the page the game really shows");const h=run("candCard('ush',2028)+elOfficeCard(1,'ush',2028)+elOfficeDetail(1,'ush',2028)").replace(/<[^>]+>/g," ");assert.match(h,/Open seat/);assert.match(h,/Member 3[\s\S]*not seeking re-election, so the seat is open/)});
test("open seats are announced in the spring of the year before, once, and the member then does leave",()=>{
 const run=start("NC","D",41);run("G.USH.filter(m=>m.st===G.home).forEach(m=>{m.amb=0;m.yrs=40})");
 assert.ok(run("G.USH.some(m=>m.st===G.home&&!willRun(m,'ush',2028,G.home))"),"set-up: someone in the state leaves");
 run("tick(1)");assert.equal(run("G.n.q"),1);const it=JSON.parse(run("JSON.stringify(G.inbox.filter(i=>/^open/.test(i.key||'')))"));assert.equal(it.length,1);assert.match(it[0].t,/open seat/i);assert.match(it[0].body,/U\.S\. House/);assert.match(it[0].body,/2028/);assert.match(it[0].body,/quarters/);
 const id=run("houseDistricts(2028)[0].m.id");assert.equal(run(`who(${id}).rt`),2028);
 run("G.me.nr=null;tick(1)");assert.equal(run("G.inbox.filter(i=>/^open/.test(i.key||'')).length"),1);
 for(let i=0;i<6;i++)run("G.inbox=[];tick(1)");assert.equal(run("G.n.q"),8);assert.equal(run(`G.USH.some(m=>m.id===${id})`),false,"the member who said they would leave has left")});
test("rendering the offices changes nothing",()=>{const run=start("NC","D",41);const b=run("saveText()");run("detailH('ush',2028);candCard('ush',2028);elOfficeCard(1,'ush',2028);elOfficeDetail(1,'ush',2028);openSeats();houseDistrictsH(2028)");assert.equal(run("saveText()"),b)});

test("a district's lean is said as the margin by which a party usually wins, for either party",()=>{const run=start("NC","D",41);
 assert.equal(run("leanSay(50)"),"Democrats usually win here by about 50 points");assert.equal(run("leanSay(-12.4)"),"Republicans usually win here by about 12 points");assert.equal(run("leanSay(2)"),"either party can win here");
 // the same lean really gives that margin in the vote model
 assert.equal(run("(()=>{const t=vs({dl:50,ci:0,oi:0,mood:0,ps:'D',sD:30,sR:30,nz:0});return 2*(t.sh-50)})()"),50);
 const d=JSON.parse(run("JSON.stringify(houseDistricts(2028).map(x=>x.m.dl))"));const h=run("houseDistrictsH(2028)");for(const x of d.filter(x=>Math.abs(x)>3))assert.ok(h.includes(`${x>0?"Democrats":"Republicans"} usually win here by about ${Math.round(Math.abs(x))} points`),String(x))});
test("seats come open at the real rates once members leave for reasons of their own (Brookings, tables 2-7 and 2-8: 9.9% of House seats, 17% of Senate seats)",()=>{const run=start("NC","D",41);let n=0,h=0,sn=0,s=0;
 for(let q=0;q<48;q++){if(run("G.n.q%4==3&&Y0()%2===1")){const r=JSON.parse(run("(()=>{const y=NEXTY(),U=members('USH').filter(m=>!m.P),S=members('USS').filter(m=>!m.P);return JSON.stringify([U.length,U.filter(m=>!willRun(m,'ush',y,m.st)).length,S.length,S.filter(m=>!willRun(m,'uss',y,m.st)).length])})()"));n+=r[0];h+=r[1];sn+=r[2];s+=r[3]}run("G.inbox=[];tick(1)")}
 assert.ok(n>2000);assert.ok(h/n>.075&&h/n<.125,`House ${(100*h/n).toFixed(1)}%`);assert.ok(s/sn>.12&&s/sn<.23,`Senate ${(100*s/sn).toFixed(1)}%`)});
