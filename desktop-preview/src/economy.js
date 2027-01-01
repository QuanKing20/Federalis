"use strict";
// The tax schedules repeat across states and quarters. Keep only the exact
// power of the excess rate, independent of the career, tax type and multiplier.
const erosionPowers=new Map();
function erosionPower(excess){
 if(excess<=0)return 0;
 const hit=erosionPowers.get(excess);
 if(hit!==undefined)return hit;
 const value=rPower(excess,1.25);
 if(erosionPowers.size>=64)erosionPowers.delete(erosionPowers.keys().next().value);
 erosionPowers.set(excess,value);
 return value;
}
const CUTCAP=.25,pdl=n=>(Math.round(n)||0).toLocaleString("en-US"),resTxt=r=>Math.round(r)<0?`$${pdl(-r)} in unpaid bills`:`$${pdl(r)} in savings`,y=s=>s.w*1000*(s.ls||.48)*(1-s.u/100),// base erosion (avoidance, relocation, cross-border shopping, profit shifting) makes very high rates raise less than their face value: a Laffer curve
base=(r,k,x)=>Math.max(.3,1-k*erosionPower(r-x)),eIn=s=>base(s.tx.inc,.02,6),eSa=s=>base(s.tx.sal,.025,5),eCo=s=>base(s.tx.corp,.03,7),
rev=s=>y(s)*(s.tx.inc/100*RF.inc*eIn(s)+s.tx.sal/100*RF.sal*(s.cf||1)*eSa(s)+s.tx.corp/100*RF.corp*s.inv*eCo(s)+s.tx.prop/100*RF.prop)+(s.px?s.px.rev:0),ev=s=>G&&G.ev?G.ev[s.id]:Math.max(3,Math.round(2+s.pop*1.3));
// ---- state creditworthiness (calibrated to Illinois 2015-2017; see docs/research/sim-fiscal-fed-review.md section 6)
// Unpaid bills carry statutory late-payment interest (Illinois State Prompt Payment Act: 1% a month, 12% a year, after 90 days). The state's rating follows the weight of what it owes (arrears plus bonds) against a year's revenue; the
// spread over a safe borrower follows the rating. The way out is a general-obligation bond that pays the backlog and turns it into long-term debt, serviced at the market yield plus that spread (Illinois: $6 billion bond, July 2017).
const LATE=.12,BSRV=.05,MKT=1, // market access closes when arrears plus bonds exceed a full year of revenue: lenders stop, interest keeps running and only cuts or taxes remain
 GRADES=[[.5,"AA"],[1,"A"],[2.8,"BBB"],[3.5,"BB"],[9,"B"]],
 stSpread=a=>cl(6.5*a,0,3.5),stGrade=sp=>GRADES.find(g=>sp<g[0])[1],
 stFin=s=>({li:LATE*Math.max(0,-s.res),ds:(s.bd||0)*((s.by||0)/100+BSRV)});
// one plain sentence for the budget card; empty while the state owes nothing beyond its bills
const credTxt=s=>{const rv=Math.max(1,s.rv||rev(s)),arr=Math.max(0,-s.res),bd=s.bd||0;if(!arr&&!bd)return"";const g=s.cg||stGrade(stSpread((arr+bd)/rv));
 return`The state’s credit rating is ${g}.${Math.round(arr)>0?` Unpaid bills of $${Math.round(arr)} per person cost ${Math.round(LATE*100)}% a year in late charges.`:""}${bd>0?` The state owes $${Math.round(bd)} per person on bonds, and paying that back takes ${f1(100*bd*((s.by||0)/100+BSRV)/rv)}% of its revenue.`:""}`};
function stCredit(s,n,rv,fin){const live=G&&G.S&&G.S[s.id]===s; // projections and baselines run on clones: they keep the arithmetic but never write news or history
 s.bd=(s.bd||0)*(1-BSRV/4);const arr=Math.max(0,-s.res);s.arq=arr>0?(s.arq||0)+1:0;
 const a=(arr+(s.bd||0))/Math.max(1,rv),sp=stSpread(a),g=stGrade(sp),was=s.cg||stGrade(stSpread((s.bd||0)/Math.max(1,rv)));
 // recovery: after a year in arrears that has grown past a quarter of annual revenue, and while lenders will still lend, the legislature borrows to pay the backlog
 if(arr>0&&arr/Math.max(1,rv)>=.25&&s.arq>=4&&a<=MKT){const y=Math.max(.5,(n.r||3.8)+.8*(n.tp||.5)+sp);s.by=((s.bd||0)*(s.by||y)+arr*y)/((s.bd||0)+arr);s.bd=(s.bd||0)+arr;s.res=0;s.arq=0;
  if(live){const nm=sn?sn(s.id):s.id;news(`${nm} borrows to pay its backlog`,`Lawmakers approve a general-obligation bond of about $${Math.round(arr*s.pop)} million to clear unpaid bills. Vendors and providers are paid, and the state now owes bondholders at ${f1(y)}%. Debt service will take about ${f1(100*s.bd*(y/100+BSRV)/Math.max(1,rv))}% of revenue.`);alog("fiscal",`${nm} sells bonds to pay its unpaid bills`,{w:2,st:s.id})}}
 s.cg=g;
 if(live&&g!==was){const nm=sn?sn(s.id):s.id,order=GRADES.map(x=>x[1]),down=order.indexOf(g)>order.indexOf(was);
  if(down||order.indexOf(g)<order.indexOf(was)){if(s.id==G.home)news(`${nm}'s credit rating ${down?"is cut to":"is raised to"} ${g}`,down?`Rating agencies point to ${f1(100*a)}% of a year's revenue owed in unpaid bills and bonds. Borrowing will cost about ${f1(sp)} points more.`:`With less owed against revenue, borrowing costs fall.`);
   if(down&&g!=="A")alog("fiscal",`${nm}'s credit rating falls to ${g}`,{w:g==="BB"||g==="B"?2:1,st:s.id})}}}
// Opening unemployment rate (BLS Local Area Unemployment Statistics, November 2026, preliminary) and state minimum wage in force on January 1, 2027, when a career opens, as [unemployment %, minimum wage $/hour, top income tax %, state sales tax %, top corporate tax %] (rates for tax year 2027, a surtax on the highest incomes counted in the top rate; sources and dates in docs/research/state-economy-2026.md; 0 where the state has none; Washington's capital-gains-only tax and gross-receipts taxes are not modeled). The draws below still run in the same order, then these replace the random start values. docs/research/state-economy-2026.md
const ECOSTART={AL:[3.6,7.25,5.00,4.00,6.50],AK:[4.3,14.00,0,0,9.40],AZ:[4.9,15.65,2.50,5.60,4.90],AR:[3.8,11.00,3.70,6.50,4.10],CA:[5.0,17.40,13.30,7.25,8.84],CO:[4.4,15.71,8.40,2.90,8.40],CT:[5.1,17.48,6.99,6.35,8.25],DE:[4.6,15.00,6.60,0,8.70],FL:[4.1,15.00,0,6.00,5.50],GA:[3.4,7.25,4.99,4.00,4.99],HI:[2.7,16.00,13.00,4.00,6.40],ID:[3.7,7.25,5.30,6.00,5.30],IL:[4.3,15.00,4.95,6.25,9.50],IN:[3.5,7.25,2.90,7.00,4.90],IA:[3.3,7.25,3.80,6.00,7.10],KS:[3.9,7.25,5.58,6.50,6.50],KY:[4.3,7.25,3.50,6.00,5.00],LA:[3.8,7.25,3.00,5.00,5.50],ME:[3.3,15.70,9.15,5.50,8.93],MD:[3.7,15.00,6.50,6.00,8.25],MA:[4.1,15.00,9.00,6.25,8.00],MI:[4.9,15.00,4.25,6.00,6.00],MN:[4.7,11.87,9.85,6.88,9.80],MS:[3.5,7.25,3.75,7.00,5.00],MO:[3.6,15.00,4.70,4.23,4.00],MT:[3.0,11.20,5.40,0,6.75],NE:[2.8,15.26,3.99,5.50,3.99],NV:[4.6,12.00,0,6.85,0],NH:[2.3,7.25,0,0,7.50],NJ:[4.1,16.48,10.75,6.63,11.50],NM:[4.7,12.00,5.90,4.88,5.90],NY:[4.1,16.00,10.90,4.00,7.25],NC:[3.4,7.25,3.49,4.75,2.00],ND:[2.3,7.25,2.50,5.00,4.31],OH:[3.4,11.40,2.75,5.75,0],OK:[4.0,7.25,4.50,4.50,4.00],OR:[4.7,15.55,9.90,0,7.60],PA:[3.4,7.25,3.07,6.00,6.99],RI:[3.4,17.00,6.99,7.00,7.00],SC:[3.9,7.25,5.21,6.00,5.00],SD:[2.0,12.30,0,4.20,0],TN:[3.5,7.25,0,7.00,6.50],TX:[4.3,7.25,0,6.25,0],UT:[3.4,7.25,4.45,6.10,4.45],VT:[2.6,14.91,8.75,6.00,8.50],VA:[3.6,13.75,5.75,5.30,6.00],WA:[4.6,17.73,0,6.50,0],WV:[3.9,8.75,4.58,6.00,6.50],WI:[3.3,7.25,7.65,5.00,7.90],WY:[3.2,7.25,0,4.00,0]};
// A new game opens every state in balance at its real unemployment rate and minimum wage. The model's own target for unemployment moves for a few quarters while its slow parts (industry mix,
// investment, wage floor against the median wage) adjust to the real minimum wage and taxes; a copy of the state is stepped with no policy and neutral national inputs, and the gap between
// the real rate and that moving target is stored (s.ucs) so that, with nothing changed, the state stays on its real rate. The random stream is left untouched.
const SETTLEQ=16;
function settleStart(){const R0=R;for(const id in G.S){const s=G.S[id],e=ECOSTART[id];if(!e||s.ucs)continue;const c=JSON.parse(JSON.stringify(s)),T=[];c.u=e[0];for(let i=0;i<SETTLEQ;i++){stepS(c,{});T.push(c.ec.R.ut2)}
 s.u=e[0];s.ucs=T.map(t=>+(e[0]-t).toFixed(3));s.uq=0}R=R0}
// Starting average pay: each state's pay relative to the population-weighted national average, from the BLS Quarterly Census of Employment and Wages, second quarter 2026 (average weekly wage by state,
// https://www.bls.gov/news.release/cewqtr.t03.htm, read 2026-12-27; Wyoming is withheld there and read from the BLS QCEW data file instead, see docs/research/state-starting-pay.md). The game's pay scale (national mean about $64k) is kept so the
// wage-floor and cohort calibrations are unchanged; only the order and spread between states are real. The random draw is still consumed so other seeds keep their stream.
// Starting poverty rate (percent below the poverty line) per state: U.S. Census Bureau, American Community Survey 2025 1-year estimates, as tabulated in CRS Report R48943 (updated 2026-11-23, read 2026-12-27).
// Starting housing cost ratio: Zillow median home price (July 2025) divided by ACS 2025 median household income (same CRS report), scaled so the population-weighted mean is the game's 5.5. Both keep the random draw.
const POV0={AL:14.7,AK:11,AZ:11.8,AR:15,CA:11.4,CO:9.2,CT:9.1,DE:9.5,FL:11.2,GA:12.3,HI:9.3,ID:9.7,IL:11.5,IN:11.9,IA:11,KS:10.2,KY:15.9,LA:18.1,ME:9.9,MD:9.6,MA:9.8,MI:12.6,MN:9,MS:18,MO:11.5,MT:11.1,NE:10.2,NV:11.4,NH:6.2,NJ:8.7,NM:15.5,NY:13.8,NC:12.1,ND:9,OH:12.4,OK:14.4,OR:11.7,PA:11.2,RI:9.5,SC:13.3,SD:11.8,TN:12.6,TX:12.7,UT:8.6,VT:9.2,VA:9.4,WA:10.3,WV:16,WI:10.3,WY:10.1},HOUSE0={AL:3.96,AK:4.79,AZ:6.12,AR:3.87,CA:9.14,CO:6.57,CT:5.37,DE:5.07,FL:5.78,GA:4.78,HI:10.7,ID:6.37,IL:3.89,IN:3.95,IA:3.58,KS:3.6,KY:3.91,LA:3.78,ME:5.84,MD:4.83,MA:7.43,MI:3.95,MN:4.48,MS:3.69,MO:4.05,MT:7,NE:3.92,NV:6.4,NH:5.71,NJ:6.3,NM:5.2,NY:6.31,NC:5.04,ND:4.1,OH:3.8,OK:3.69,OR:6.84,PA:4.06,RI:6.42,SC:4.8,SD:4.61,TN:5.1,TX:4.3,UT:6.35,VT:5.46,VA:4.84,WA:7.09,WV:3.19,WI:4.81,WY:5.24};
const PAYBASE=64,PAYREL={AL:0.831,AK:0.978,AZ:0.957,AR:0.784,CA:1.257,CO:1.079,CT:1.136,DE:0.954,FL:0.932,GA:0.935,HI:0.916,ID:0.82,IL:1.01,IN:0.828,IA:0.809,KS:0.817,KY:0.817,LA:0.817,ME:0.858,MD:1.029,MA:1.27,MI:0.91,MN:0.969,MS:0.696,MO:0.856,MT:0.816,NE:0.808,NV:0.894,NH:1.045,NJ:1.086,NM:0.829,NY:1.23,NC:0.904,ND:0.87,OH:0.876,OK:0.79,OR:0.967,PA:0.954,RI:0.918,SC:0.829,SD:0.779,TN:0.904,TX:0.997,UT:0.891,VT:0.892,VA:1.021,WA:1.262,WV:0.811,WI:0.845,WY:0.853};
function mk(a){const[id,p,l]=a.split(":"),lean=+l,pop=+p,pb=rnd()*5,s={id,pop,lean,pb,lw:.12+rnd()*.18,beta:.7+rnd()*.7,risk:rnd(),w:PAYREL[id]?(rnd(),PAYBASE*PAYREL[id]):56+rnd()*16+Math.max(0,lean)*.12,mw:[7.25,7.25,8,9.5,11,12,13][Math.floor(rnd()*7)],u:4,inv:1,h:HOUSE0[id]?(rnd(),HOUSE0[id]):4+rnd()*3,pov:POV0[id]||9+pb,reg:5,mood:0,sh:0,cutT:0,cutq:0,du:0,rwg:0,mig:0,tx:{inc:4.5,sal:5.5,corp:6,prop:1.1},sp:{},mn:{},pend:[],laws:[],hist:[],why:{}};if(ECOSTART[id]){const e=ECOSTART[id];s.mw=e[1];s.tx.inc=e[2];s.tx.sal=e[3];s.tx.corp=e[4]}s.w0=s.w;const r=rev(s);for(const k in SH)s.sp[k]=r*SH[k];s.b={...s.sp};s.oth=r*.12;s.res=r*.1;ecInit(s);return s}
function ap(s,p){if(p.t=="tax")s.tx[p.k]=Math.max(0,s.tx[p.k]+p.d);else if(p.t=="mw")s.mw=Math.max(0,s.mw+p.d);else if(p.t=="sp"){s.sp[p.k]=cl(s.sp[p.k]+p.d,0,LIM.spMult*s.b[p.k]);if(p.means)s.mn[p.k]=1}else s.reg=cl(s.reg+p.d,0,10)}
// One quarter of one state's economy. Policy (laws, orders, agencies) -> X; the cohort engine (econ.js) does the rest; then the state ledger.
function stepS(s,n){n={...NATD(),...n};
 const X=s.laws&&s.laws.length?pol_pre(s):(s.px=null,s.fx={cost:0,adm:0,rev:0},{...ZX,pe:{}});if(!s.ec)ecInit(s);
 const sm=s.ec.sm,E=k=>{const raw=(s.sp[k]*(1+((s.agf||{})[k]||0))+(X.pe[k]||0)+(s.fg[k]-s.fg0[k]))/s.b[k];
  // implementation: new money is absorbed over about a year (agencies must hire and procure) and large jumps are partly wasted; cuts bite at once
  const cur=sm[k]==null?raw:sm[k],eff=raw<cur?raw:cur+.45*(raw-cur);sm[k]=eff;return eff>1?1+(eff-1)*(1-.35*Math.min(1,eff-1)):eff};
 jxPre(s,X);enPre(s,X);const R=ecStep(s,n,X,E);jxStep(s,n);enStep(s,n);
 // state ledger: own-source taxes fund own programs; federal money is a separate flow (see macro.js)
 const cg=s.w/s.w0,rv=rev(s),ec=s.ec,hk=cg*(ec.dm.ol/.17-1)*.5,
  // annual programme outlays a balanced-budget cut can reach (own programmes and the health caseload they drive); debt service, court/energy costs, law costs and "other" are committed and cannot be cut
  cq=Object.values(s.sp).reduce((a,b)=>a+b,0)*cg+s.sp.hlt*hk,
  fin=stFin(s), // committed financing costs: late-payment interest on opening arrears and service on bonds already issued (neither can be cut)
  tot0=(Object.values(s.sp).reduce((a,b)=>a+b,0)+s.oth)*cg+X.cost+X.adm+(s.jx?s.jx.dc:0)+(s.en?s.en.dc:0)+s.sp.hlt*hk+fin.li+fin.ds,proj=s.res+(rv-tot0)/4;let tot=tot0;s.cutq=0;
 // balanced-budget rule (NASBO: nearly every state must close a projected gap in-year, by reserves first and then cuts): the cut is decided before the quarter's bills are paid, so its savings are booked in the same quarter. It is capped (agencies cannot shed more than a quarter of programmes at once), and what the cap leaves uncovered stays as a NEGATIVE reserve (arrears) that later quarters keep closing. Nothing is forgiven.
 const tg=Math.min(0,.75*s.res),need=Math.max(0,tg-proj); // arrears already on the books are retired over four quarters (a fiscal year), so one bad quarter does not force one enormous cut
 if(need>0&&cq>0){const c=Math.min(CUTCAP,need/(cq/4));for(const k in s.sp)s.sp[k]*=1-c;tot=tot0-c*cq;s.cutq=c;s.cutT+=c}
 s.rv=rv;s.tot=tot;s.res=proj+(tot0-tot)/4;
 stCredit(s,n,rv,fin);
 ec.led={rv,tot,res:s.res,cost:X.cost,adm:X.adm,fg:Object.keys(CATS).reduce((a,k)=>a+s.fg[k],0)};
 const m=R.m;
 s.why=whyWords(s,n,R,rv,tot)}
// Where unemployment is heading, from the engine's own target (R.ut2), as a whole percent a person can picture.
const uHead=(s,R)=>{const t=R&&R.ut2;if(!Number.isFinite(t))return"";const d=t-s.u,r=Math.round(t);return Math.abs(d)<.4||r===Math.round(s.u)?`stay near ${Math.round(s.u)}%`:d>0?`rise toward ${r}%`:`fall toward ${r}%`};
const andList=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
// Saves from before the plain words keep the old formula text until the next quarter; say the same quarter again from the engine terms stored with it. Newer text is left exactly as saved.
function whyFresh(g){for(const s of Object.values(g.S)){const R=s.ec&&s.ec.R;if(!s.why||!/^Target -?[\d.]+% = structural/.test(s.why.u||"")||!R||!Number.isFinite(R.Dn)||!Number.isFinite(s.rv)||!Number.isFinite(s.tot))continue;try{s.why=whyWords(s,g.n,R,s.rv,s.tot)}catch(e){}}}
// Plain-language reasons for a state's figures. Each phrase is switched on by the engine term that moves the figure; formula parts and index numbers stay out of the player's text (docs/research/plain-words.md).
function whyWords(s,n,R,rv,tot){const ec=s.ec,hs=ec.hs,ws=[],inv=4*(1-s.inv),up=[],dn=[],pull=[],push=[];
 ws.push(R.Dn>=1.01?"Employers want more workers than usual.":R.Dn>=.985?"Employers want about as many workers as usual.":"Employers want fewer workers than usual.");
 if(inv>=.15)ws.push("Weak business investment is costing jobs.");else if(inv<=-.15)ws.push(R.Dn<.985?"Strong business investment is softening the losses.":"Strong business investment is adding jobs.");
 if(s.sh>=.05)ws.push("Recent disasters are costing jobs.");
 if(R.m>.55)ws.push("The minimum wage is high for local pay, which costs some low-paid jobs.");
 if(s.reg>=6.5)ws.push("Heavy rules on business slow hiring.");
 const h=uHead(s,R);if(h)ws.push(`Unemployment should ${h}.`);
 const g=R.wg*400,pr=`${g<0?`Pay is falling ${f1(-g)}%`:`Pay is rising ${f1(g)}%`} a year and prices ${n.inf<0?`are falling ${f1(-n.inf)}%`:`are rising ${f1(n.inf)}%`}, so a paycheck buys ${s.rwg>=.25?"more":s.rwg<=-.25?"less":"about the same"}${s.rwg>=.25||s.rwg<=-.25?" than a year ago":" as a year ago"}.`;
 const pay=s.w/n.aw-1;if(pay>.03)pull.push("higher pay");else if(pay<-.03)push.push("lower pay");
 if(s.u-n.u<-.3)pull.push("more jobs");else if(s.u-n.u>.3)push.push("fewer jobs");
 if(s.h-n.h<-.3)pull.push("cheaper homes");else if(s.h-n.h>.3)push.push("dearer homes");
 if(n.inf>=1)up.push("general inflation");if(R.mig*480>=.3)up.push("people moving in");else if(R.mig*480<=-.3)dn.push("people moving out");
 const mr=-.0035*(n.mr-6.5)*400,st=(1-hs.st)*400;if(mr<=-.3)dn.push("high mortgage rates");else if(mr>=.3)up.push("low mortgage rates");
 if(st>=.3)up.push("too few homes");else if(st<=-.3)dn.push("plenty of new homes");
 const p5=100*(.65*ec.hh[0].rd+.35*ec.hh[1].rd),M=Math.round(Math.abs(s.mig)*10)/10;
 return{u:ws.join(" "),
 w:`${pr}${s.u<4.2?" Few people are out of work, which pushes pay up.":s.u>6?" Many people are looking for work, so employers have little reason to raise pay.":""}`,
 p:`${M<.1?"About as many people move in as move out.":s.mig>0?`More people move in than move out, adding ${f1(M)}% a year.`:`More people move out than move in, a loss of ${f1(M)}% a year.`}${pull.length?` Compared with the rest of the country, ${andList(pull)} draw${pull.length==1&&pull[0]=="higher pay"?"s":""} people in.`:""}${push.length?` ${andList(push).replace(/^./,c=>c.toUpperCase())} push${push.length==1&&push[0]=="lower pay"?"es":""} people away.`:""} ${ec.dm.nat>=.05?"Births outnumber deaths.":ec.dm.nat<=-.05?"Deaths outnumber births.":"Births and deaths are about even."}`,
 h:`${up.length?`Pushing home prices up: ${andList(up)}.`:""}${dn.length?`${up.length?" ":""}Holding them down: ${andList(dn)}.`:""}`,
 pov:`After taxes and housing costs, the poorest families have ${Math.abs(p5)<.5?"about as much to live on as":`${f1(Math.abs(p5))}% ${p5>0?"more":"less"} to live on than`} when this game began.`,
 b:`The state takes in $${pdl(rv)} and spends $${pdl(tot)} per person. It has ${Math.round(s.res)===0?"no savings left":resTxt(s.res)+" per person"}.${s.cutq?` States must balance their budgets, so programs were cut ${f1(s.cutq*100)}% this quarter.`:""}`}}
// The voters' mood runs from -3 (furious) to 3 (delighted) in the engine; players read a word.
const moodWord=v=>v>=1.2?"Happy":v>=.4?"Content":v>-.4?"Mixed":v>-1.2?"Uneasy":"Angry",homeYrs=v=>f1(v)+" years’ income";
function agg(){const A=Object.values(G.S),P=A.reduce((a,s)=>a+s.pop,0),av=f=>A.reduce((a,s)=>a+f(s)*s.pop,0)/P,n=G.n;n.u=av(s=>s.u);n.h=av(s=>s.h);n.aw=av(s=>s.w);n.mood=av(s=>s.mood);n.tb=av(s=>rev(s)/y(s)*100)}
