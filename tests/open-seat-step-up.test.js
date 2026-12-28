// Moving up: the player picks any U.S. House district in the state (home by default) and pays for running away from home, an open House seat draws real primary rivals, and the player hears of open seats well before filing closes.
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"..","candidate-qa","campaign-depth-calibration.cjs"),"utf8"),runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process),ROOT=path.join(__dirname,"..","desktop-preview");
const start=(st,pt,sd)=>{const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"A B",age:42,start:"office",se:"safe"});G.yrs=8;G.cash=60;G.me.pet={ush:9e6};G.inbox=[]`);return run};
// Everyone in the state's delegation stands again except the member named here.
const fix=(run,off)=>run(`G.USH.filter(m=>m.st===G.home).sort((a,b)=>Math.abs(a.dl-G.me.dl)-Math.abs(b.dl-G.me.dl)||a.id-b.id).forEach((m,i)=>{m.amb=1;m.yrs=2;m.sc=0;m.dl=G.me.dl+i*${off.gap};m.nm="Member "+i;m.p=G.me.p;if(i===${off.i})m.rt=2028})`);
test("the race is for the home district until the player picks another; any House district in the state may be picked",()=>{
 const run=start("NC","D",41);fix(run,{gap:9,i:3});assert.equal(run("raceSeat('ush',2028).nm"),"Member 0");
 const d=run("G.USH.find(m=>m.nm==='Member 3').dist");run(`hdPick(${d})`);assert.equal(run("raceSeat('ush',2028).nm"),"Member 3");
 run("cdAsk('ush');cdFile('ush')");assert.equal(run("G.camp.seat.nm"),"Member 3","the screen and the race use the same seat");assert.equal(run("G.camp.runs"),false);assert.equal(run("G.camp.away"),1);
 const out=run("G.USH.find(m=>m.st!==G.home).dist+100");run(`hdPick(${out})`);assert.equal(run("G.me.hdp.d"),d,"a district that is not in the state cannot be picked")});
test("running away from home costs recognition and votes; the district you live in does not",()=>{
 const go=pick=>{const run=start("NC","D",41);fix(run,{gap:2,i:3});run("G.me.nid=40");if(pick)run("hdPick(G.USH.find(m=>m.nm==='Member 3').dist)");run("cdAsk('ush');cdFile('ush')");return run};
 const h=go(0),a=go(1);assert.equal(h("cs(G.camp,G.me).nid"),40);assert.equal(a("cs(G.camp,G.me).nid"),20);
 assert.equal(a("termsOf(G.camp,{nom:{D:G.me,R:G.camp.hop.R[0]}}).x.P.find(p=>p[0]==='Local roots')[1]"),-2.5);assert.equal(h("!!termsOf(G.camp,{nom:{D:G.me,R:G.camp.hop.R[0]}}).x.P.find(p=>p[0]==='Local roots')"),false);
 assert.ok(a("pTerms(G.camp,G.me,'D').roots")<0);assert.equal(h("pTerms(G.camp,G.me,'D').roots"),0)});
test("an open House seat draws rivals in the player's own primary; the leaving member is not one of them",()=>{
 const run=start("NC","D",41);fix(run,{gap:2,i:3});run("hdPick(G.USH.find(m=>m.nm==='Member 3').dist);cdAsk('ush');cdFile('ush')");assert.equal(run("G.camp.hop.D.length"),3);assert.equal(run("G.camp.hop.D.includes(G.camp.seat)"),false)});
test("the office page says the seat is open, and who is leaving",()=>{const run=start("NC","D",41);fix(run,{gap:2,i:3});assert.match(run("houseDistrictsH(2028)").replace(/<[^>]+>/g," ").replace(/\s+/g," "),/\d open seats? in North Carolina[\s\S]*?half as well[\s\S]*?Open seat Member 3/);run("hdPick(G.USH.find(m=>m.nm==='Member 3').dist)");assert.match(run("detailH('ush',2028)"),/class="hd-pick"/,"the picker is on the page the game really shows");const h=run("candCard('ush',2028)+elOfficeCard(1,'ush',2028)+elOfficeDetail(1,'ush',2028)").replace(/<[^>]+>/g," ");assert.match(h,/Open seat/);assert.match(h,/Member 3[\s\S]*not seeking re-election, so the seat is open/)});
test("open seats are announced in the spring of the year before, once, and the member then does leave",()=>{
 const run=start("NC","D",41);run("G.USH.filter(m=>m.st===G.home).forEach(m=>{m.amb=0;m.yrs=40})");
 assert.ok(run("G.USH.some(m=>m.st===G.home&&!willRun(m,'ush',2028,G.home)&&Math.abs(m.dl-G.me.dl)<=12)"),"set-up: someone near home leaves");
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
