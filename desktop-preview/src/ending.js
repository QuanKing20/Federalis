"use strict";
// ================= How a career ends =================
// The player can retire on any day, serve out a last term first, or go on until age decides. Then one page closes the career and looks back on it.
// Rules, sources and simplifications: docs/research/career-ending.md. Styles: ending.css.
// State, all optional, so older careers open unchanged: G.epx {op offices held [quarter, office], b0 the state on day one, hp health, rt the announced last term} and G.epi, set once, when the career is over.
// Time only stops here through nq(), the player's own button: tick() never ends a career, so simulations of idle worlds are not touched. No random numbers (hn() only), nobody is created.

// Chance of dying within the year at ages 70 to 99, per 100,000, whole population, United States 2022 (National Vital Statistics Reports 74-2, table 1, read 2027-01-02).
const EPQX=[2018,2171,2352,2562,2812,3047,3434,3738,4150,4525,5083,5625,6247,6953,7687,8605,9455,10620,11898,13295,14810,16446,18198,20063,22032,24094,26236,28441,30691,32965];
const EPFROM=75,EPNOTICE=10,EPTIRED=4,EPREST=6,EPHOME=8; // first age at which health can matter; quarters of warning at the least; the second warning; what resting buys; the last two years of life are spent at home
const epx=()=>G.epx&&typeof G.epx=="object"&&!Array.isArray(G.epx)?G.epx:(G.epx={}),epPeek=()=>G&&G.epx&&typeof G.epx=="object"&&!Array.isArray(G.epx)?G.epx:{},epOver=()=>!!(G&&G.epi&&typeof G.epi=="object");
const epHn=k=>hn(k+careerSalt()*1.37,97); // one fixed number per career and question
const epYr=q=>2027+Math.floor(q/4),epQx=a=>(EPQX[Math.min(29,Math.max(0,Math.floor(a)-70))])/1e5;
// Years left to somebody of age a whose place in the table is u (0 to 1): the age at which the share still alive falls under u. Pure.
function epYears(a,u){let s=1,n=0;while(n<50){const q=epQx(a+n),t=s*(1-q);if(t<=u)return n+(s-u)/(s-t);s=t;n++}return n}
const EPOFF={0:()=>loMember(G.home),3:()=>"State Senator",4:()=>"U.S. Representative",5:()=>"U.S. Senator",1:()=>"Governor",2:()=>"President"},epOff=o=>EPOFF[o]?EPOFF[o]():"";
const EPTOP=[2,1,5,4,3,0]; // the highest office first
const epTermEnd=()=>G.off<0?null:(seatYr()-2027)*4+3; // the quarter of the election that fills the player's seat
// ---- every quarter the player plays
// The first figures of the state, kept before the first quarter is played. A career from before this has none, and the closing page leaves them out.
function epiStart(){if(G.n.q!==0||epx().b0)return;const s=h0(),x=epx();x.b0=[s.u,s.pov,s.h].map(v=>+v.toFixed(2));x.op=[[0,G.off]]}
function epiAfter(){if(!G||!G.me||epOver())return false;const x=epx(),q=G.n.q;
 if(x.op){const l=x.op[x.op.length-1];if(l[1]!==G.off)x.op.push([q,G.off])}
 if(G.en&&!G.en.seen&&!G.en.none)return false; // election night comes first
 if(x.rt){const C=G.camp;if(C&&C.k!=="none"&&inRace(C)&&G.run!=="none")delete x.rt;
  else if(G.off>=0)x.rt.lq=q;else if(q>x.rt.lq+1)return epDo("term")}
 return epHealth(x,q)}
function epHealth(x,q){const age=ageOf(G.me);if(age<EPFROM&&!x.hp)return false;
 const H=x.hp||(x.hp={e:q+Math.round(Math.max(EPNOTICE,epYears(age,epHn(9091))*4-EPHOME)),s:0});
 if(H.s<1&&q>=H.e-EPNOTICE){H.s=1;post("lt",{key:"epA",sub:"ephealth",tag:"Your health",pri:17,dl:3,t:"Your doctor asks you to slow down",
  body:`You are ${age}. The checkup took longer than it used to, and the doctor put the chart down before talking. Your heart is working harder than it should. Nothing has to be decided today, but the long days will not be yours forever.`,
  why:"Rest buys time. Nobody can buy all of it, and there will be another warning before your health decides for you.",
  opts:[{id:"eprest",l:"Keep one schedule slot free for rest every quarter"},{id:"epfull",l:"Keep the full schedule"}]})}
 else if(H.s<2&&q>=H.e-EPTIRED){H.s=2;const t=epTermEnd(),soon=t!=null&&t<=q+8&&!x.rt&&!epLocked();post("lt",{key:"epB",sub:"eplast",tag:"Your health",pri:18,dl:3,t:"You are running out of strength",
  body:`You are ${age}. ${G.off>=0?"You lost the thread of a sentence in a meeting last week, and somebody kindly finished it for you.":"The stairs at home have become something you plan for."} The doctor no longer says “if.” ${soon?`Your term ends after the ${epYr(t)} election, and you may still be able to finish it.`:"There is about a year left in you for this work."}`,
  why:G.off>=0?"Leaving on a day you choose is different from being carried out. Staying on is your right, and some people die at their desks.":"Your public life ends within about a year, whatever you decide now.",
  opts:[...(soon?[{id:"epterm",l:"Say that this is your last term"}]:[]),{id:"epask",l:"Look at retiring now"},{id:"epstay",l:G.off>=0?"Stay, whatever it costs":"Carry on as long as you can"}]})}
 else if(q>=H.e)return epDo(H.stay&&G.off>=0&&epHn(9092+H.e)<.35?"died":"health");
 return false}
function epiAct(it,oid){const x=epx(),H=x.hp||(x.hp={e:G.n.q+EPNOTICE,s:1});
 if(oid=="eprest"){if(!H.r){H.r=1;H.e+=EPREST}return"You cleared one slot a quarter. The mornings start later now, and the pills are in a box with the days printed on it."}
 if(oid=="epfull"){return"You kept the full schedule. The doctor wrote that down."}
 if(oid=="epterm"){const why=epTerm();if(why)return why;const t=epTermEnd();if(t!=null)H.e=Math.max(H.e,t+2);return`You said it out loud: this is your last term. The doctor thinks you can make it to January ${epYr(t)+1}, if you let other people carry the boxes.`}
 if(oid=="epstay"){H.stay=1;return G.off>=0?"You told the doctor that the voters hired you, not your heart. The doctor did not laugh.":"You told the doctor you would see. The doctor said the same."}
 return"Noted."}
const EPOPS=new Set(["eprest","epfull","epterm","epask","epstay"]);
// The one slot the player rests. Read by slotMax() (office.js). Pure.
const epRest=()=>epPeek().hp&&epPeek().hp.r?1:0;
// ---- the decision
// A nominee cannot walk off the November ballot by announcing a last term (setRun() refuses the same thing). Pure.
const epLocked=()=>{const C=G.camp;return!!(C&&!C.dead&&C.ph=="gen"&&inRace(C))},EPLOCK="You are your party’s nominee this fall. You can announce a last term once the election is over.";
// Serve out the term and do not run again. Returns why not, or "".
function epTerm(){if(G.off<0)return"You hold no office.";const x=epx(),was=G.run;if(epLocked())return EPLOCK;if(G.run!=="none"||G.camp){const why=setRun("none");if(why)return why}x.rt={q:G.n.q,lq:G.n.q,r:was};G.me.nr={yr:seatYr(),q:G.n.q};
 news(`${G.me.nm} will not run again`,`${epOff(G.off)} ${G.me.nm} announced that this term will be the last. The seat is filled at the ${seatYr()} election.`,undefined,G.me);digest("You announced that this is your last term.");return""}
function epTermOff(){const x=epx(),r=x.rt&&x.rt.r;delete x.rt;if(G.me.nr&&(filingOpen()||seatYr()>NEXTY())){delete G.me.nr;if(r==="seat"&&G.run==="none")G.run="seat"}msg="You took it back. Your career goes on."+(G.me.nr?` Filing for ${seatYr()} has closed, so this term still ends.`:"");EPV="";render()}
// The career is over. how: term (served out the last term), now (left on a day of their own choosing), health, died.
function epDo(how){if(epOver())return true;const x=epx(),me=G.me,off=G.off,q=G.n.q,nm=me.nm,was=epOff(off),ap=off>=0&&pwJob()?Math.round(appr()):null;
 if(G.camp&&typeof campStaffEnd=="function")campStaffEnd();G.camp=null;G.run="none";delete x.rt;
 if(off>=0){if(off==1)gzMark(me);G.off=-1;closeOfficeItems();G.bud=0;G.stf=0;syncSeat()}
 if(x.op&&x.op[x.op.length-1][1]!==-1)x.op.push([q,-1]);
 G.epi={q,how,off,age:ageOf(me),ap};
 const T=how=="died"?`${nm} dies in office`:how=="health"?`${nm} steps down for health reasons`:`${nm} leaves public life`;
 news(T,how=="died"?`${was} ${nm} died at ${G.epi.age}, after ${nn(Math.max(1,pubYrs()),"year")} in office.`:`${was?was+" ":""}${nm}, ${G.epi.age}, ends a public life that began in ${epYr(0)}.`,undefined,me);
 alog("people",T+".",{w:3,ids:[0]});G.mm=[];if(G.en)G.en.seen=1;for(const i of G.inbox)if(i.st==="open"){i.st="expired";i.end=q}EPV="";ADV=null;QREP=null;return true}
// ---- the page on which the player decides. Nothing here changes the game until the gold button.
let EPV="",EPC="",EPG=null; // EPG: the career the page was opened in, so it never shows over another one
function epOpen(c){EPV="ask";EPG=G;EPC=c||"";PRO=null;HLP=0;MNU=0;render();epFocus("ep-h")}
function epClose(){EPV="";EPC="";render()}
function epPick(c){EPC=c;render();epFocus("ep-"+c)}
const epFocus=id=>{if(hasDom())setTimeout(()=>{const e=$(id);if(e)e.focus({preventScroll:true})},0)};
function epGo(){if(EPC=="term"){const why=epTerm();if(why){msg=why;render();return}EPV="";msg=`This is your last term. It ends after the ${seatYr()} election.`;sv("A",1);render();return}
 if(EPC=="back"){epTermOff();return}
 if(EPC=="now"){epDo("now");sv("A",1);render();epFocus("ep-h")}}
const epShell=(cls,plate,body,bar)=>{const p=ppPal(G.me);return`<div class="op op-C"><main class="ep ${cls}" style="${paVars(p)}">${prRoomH(cls=="ep-ask"?"archives":"citizen-office")}
 <aside class="ep-poster" aria-label="${esc(G.me.nm)}"><div class="ep-face">${portrait(epFace(),640,"priority")}</div><div class="ep-plate">${plate}</div></aside>
 <section class="ep-page" tabindex="-1">${body}</section><footer class="ep-bar">${bar}</footer></main></div>`};
const epFace=()=>epOver()&&Number.isFinite(G.epi.age)?Object.assign(Object.create(G.me),{agx:G.epi.age}):G.me;
function epAskH(){const me=G.me,on=G.off>=0,was=epOff(G.off),yr=on?seatYr():0,race=G.camp&&!G.camp.dead&&inRace(G.camp),rt=epPeek().rt,after=G.off==2?"Your vice president takes over.":G.off==1?"Someone else takes over the office.":"Someone else takes the seat.",lock=on&&epLocked();
 if(!on&&EPC!="now")EPC="now";
 const card=(id,art,t,d)=>`<button type="button" id="ep-${id}" class="ep-opt${EPC==id?" on":""}" aria-pressed="${EPC==id}" onclick="epPick('${id}')"><span class="ep-art">${paArt(art)}</span><span class="ep-ot"><b>${t}</b><small>${d}</small></span></button>`;
 const body=`<h1 id="ep-h" tabindex="-1">${on&&rt?"This is your last term":"Leave public life?"}</h1><p class="ep-lede">${on&&rt?`It ends after the ${yr} election, and your career ends with it. `:""}You are ${ageOf(me)}${pubYrs()>0?`, with ${nn(pubYrs(),"year")} in office behind you`:""}. A career that has ended cannot be taken up again.</p>
 <div class="ep-opts">${on&&!rt&&!lock?card("term","office","Serve out your term",`You stay ${esc(was)} until January ${yr+1} and do not run again. Your desk, your staff and your vote stay yours until then.${race?" Your campaign ends today.":""}`):""}
 ${on&&rt?card("back","podium","Change your mind",`Take back the announcement. ${filingOpen()||yr>NEXTY()?"You can run again.":`Filing for ${yr} has closed, so you still leave office in January ${yr+1}, but your career goes on.`}`):""}
 ${card("now","porch",on?"Leave today":"Retire",on?`You resign as ${esc(was)}. ${after} Bills you have not finished stay unfinished.`:`You go home for good.${race?" Your campaign ends today.":""} The next page looks back on the life you led.`)}</div>${lock?`<p class="ep-lede">${EPLOCK}</p>`:""}`;
 return epShell("ep-ask",`<b>${esc(me.nm)}</b><span>${esc(on?was:OFFN())}, ${esc(sn(G.home))}</span>`,body,`<button type="button" class="ep-back" onclick="epClose()">← Back to my career</button><button type="button" class="ep-go" onclick="epGo()"${EPC?"":" disabled"}>${EPC=="now"?"End my career":EPC=="term"?"Make this my last term":EPC=="back"?"Go on with my career":"Choose one"}</button>`)}
// The way in, beside the tabs of the History page (almanac.js, natview.js).
const epLinkH=()=>epOver()?"":`<button type="button" class="ep-link" onclick="epOpen()">${epPeek().rt&&G.off>=0?"Your last term":"Retire"}</button>`;
// ---- what the career was, read from the record. Everything below is pure.
const epWord=n=>["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve"][n]||String(n);
const epNum=n=>epWord(n).toLowerCase();
// Where the papers go. A member's papers are private property and are often given to an archive in the home state; a President's belong to the public and pass to the National Archives.
const epPapers=()=>epHeld().some(z=>z.o==2)?"The papers of your presidency belong to the public, and the National Archives keeps them.":`Your papers went to an archive in ${sn(G.home)}, in numbered boxes, with your notes still in the margins.`;
function epRaces(){const k=msTrue(G.ms||[]).map(m=>String(m.k||"")),n=re=>k.filter(s=>re.test(s)).length;return{won:n(/^won|^spe\d/),lost:n(/^lost|^primlose/)}}
// Years in each office, highest office first.
function epHeld(){const hy=(G.me&&G.me.hy)||{};return EPTOP.filter(o=>hy[o]>0).map(o=>({o,y:hy[o]}))}
// The offices in the order they were held: dated for careers that kept the list, otherwise only how long each lasted.
function epPath(){const x=epPeek(),end=G.epi?G.epi.q:G.n.q,jan=q=>q%4==3?q+1:q;if(Array.isArray(x.op)&&x.op.length&&x.op[0][0]===0){const L=x.op.map((a,i)=>({o:a[1],a:jan(a[0]),b:x.op[i+1]?(x.op[i+1][0]===end&&G.epi?end:jan(x.op[i+1][0])):Math.max(end,jan(a[0]))})).filter((s,i,A)=>s.b>s.a&&(s.o>=0||i<A.length-1||end-s.a>=4));return{dated:1,L}}
 return{dated:0,L:epHeld().slice().reverse().map(z=>({o:z.o,a:0,b:Math.round(z.y*4)}))}}
const epShort=o=>({0:G.home=="NE"?"Legislature":CHN.SH,3:CHN.SS,4:"U.S. House",5:"U.S. Senate",1:"Governor",2:"President"})[o]||"Out of office";
function epRoadH(){const P=epPath(),L=P.L;if(!L.length||!L.some(s=>s.o>=0))return"";const many=L.length>6,T=L.reduce((a,s)=>a+s.b-s.a,0)||1,yrs=s=>{const n=Math.max(1,Math.round((s.b-s.a)/4));return`${n} year${n==1?"":"s"}`},when=s=>P.dated?`${epYr(s.a)} to ${epYr(s.b)}`:yrs(s);
 return`<section class="ep-road${many?" many":""}" aria-label="The offices you held"><ol>${L.map(s=>`<li class="${s.o<0?"out":"o"+s.o}" style="flex-grow:${Math.max(.12,(s.b-s.a)/T).toFixed(3)}"><i></i>${many?"":`<b>${esc(epShort(s.o))}</b><small>${when(s)}</small>`}</li>`).join("")}</ol>${many?`<ul>${[0,3,4,5,1,2].filter(o=>L.some(s=>s.o==o)).map(o=>`<li class="o${o}"><i></i><b>${esc(epShort(o))}</b><small>${L.filter(s=>s.o==o).map(when).join(", ")}</small></li>`).join("")}</ul>`:""}</section>`}
// Whole years served. A term counts a quarter short, because the clock runs when a quarter is played.
const epFull=y=>Math.floor(y+.25);
function epTitle(){const e=G.epi,H=epHeld()[0],R=epRaces();if(e.how=="died")return`You died in office at ${e.age}`;
 if(!H)return R.lost?`You ran ${R.lost==1?"once":R.lost==2?"twice":epWord(R.lost).toLowerCase()+" times"} and never won`:"You never ran for office";
 const y=epFull(H.y),n=y?epWord(y):"Less than one",w=y>1?"years":"year";return`${n} ${w} ${H.o==2?"as President":H.o==1?`as governor of ${sn(G.home)}`:H.o==5?"in the U.S. Senate":H.o==4?"in the U.S. House":H.o==3?"in the State Senate":`in the ${epShort(0)}`}`}
function epStory(){const e=G.epi,me=G.me,R=epRaces(),H=epHeld(),tot=epFull(H.reduce((a,z)=>a+z.y,0)),a0=me.age0!=null?me.age0:null,S=[],cit=!!me.cit,job=me.job||"";
 S.push(`You began in ${epYr(0)}${a0!=null?` at ${a0}`:""}, ${job?aAn(job)+" "+job:"a citizen"} from ${sn(G.home)}${cit?" whom nobody in politics had heard of":" with a first seat in the legislature"}.`);
 if(H.length)S.push(`You served ${tot?epNum(tot)+(tot==1?" year":" years"):"less than a year"} in ${H.length==1?"one office":epWord(H.length).toLowerCase()+" offices"}${R.won||R.lost?`, won ${R.won==0?"no elections":R.won==1?"one election":`${epNum(R.won)} elections`} and lost ${R.lost?epNum(R.lost):"none"}`:""}.`);
 const w=epOff(e.off),last=(epPeek().op||[]).filter(p=>p[1]<0).slice(-1)[0],gap=e.off<0&&H.length&&last?Math.floor((e.q-last[0])/4):0;
 S.push(e.how=="died"?`You were told to rest and stayed at your desk. You died in ${epYr(e.q)}, still ${w}.`:
  e.how=="health"?`In ${epYr(e.q)} your health gave out${w?`, and you gave up your post as ${w}`:""}. You were ${e.age}.`:
  e.how=="term"?`You finished your last term and went home in January ${epYr(e.q)}, at ${e.age}.`:
  w?`In ${epYr(e.q)}, at ${e.age}, you resigned as ${w} on a day you picked yourself.`:
  gap>=1?`You had been out of office for ${nn(gap,"year")} when you called it a career, at ${e.age}.`:H.length?`You were out of office when you called it a career in ${epYr(e.q)}, at ${e.age}.`:!R.lost?`You went home in ${epYr(e.q)}, at ${e.age}, without ever putting your name on a ballot.`:`Your name was on the ballot ${R.lost==1?"once":R.lost==2?"twice":epNum(R.lost)+" times"}. You went home in ${epYr(e.q)}, at ${e.age}.`);
 if(e.ap!=null&&e.how!="died")S.push(`Your approval stood at ${e.ap}% on the day you left.`);
 return S}
// What became of a law of the player's: in force, run its course, repealed or struck down; "" when the lawbook no longer holds it.
function epLawNow(a){const t=String(a.t),L=(h0().laws||[]).filter(l=>String(l.title).replace(/^\[Federal\] /,"")===t.replace(/^\[Federal\] /,"")&&Math.abs(l.q-a.q)<=2)[0];if(!L)return null;
 const it=L.items||[];if(L.st=="repealed")return{c:"dn",t:"Repealed"};if(it.length&&it.every(i=>i.st=="void"||i.st=="enj"))return{c:"dn",t:"Struck down in court"};if(L.st=="active")return{c:"up",t:"Still in force"};return{c:"",t:"Did its work and ended"}}
function epLaws(){const L=(G.me.acc||[]).filter(a=>a&&a.t).map(a=>({a,s:epLawNow(a)}));return{n:L.length,live:L.filter(x=>x.s&&x.s.c=="up").length,known:L.filter(x=>x.s).length,L}}
function epLawsH(){const X=epLaws(),all=X.n>1&&X.live==X.n,row=({a,s})=>`<li><b>${esc(String(a.t).replace(/^\[Federal\] /,""))}</b><span><time>${epYr(a.q)}</time>${s&&!all?`<em class="${s.c}">${s.t}</em>`:""}</span></li>`;
 if(!X.n)return epHeld().length?`<section class="ep-laws"><h2>Your laws</h2><p>No law carries your name. ${(G.me.vs||[]).some(n=>n>0)?`You cast ${nn((G.me.vs||[]).reduce((a,b)=>a+b,0),"vote")} on other people’s.`:""}</p></section>`:"";
 const S=X.L.slice().sort((p,q)=>((q.s&&q.s.c=="up")-(p.s&&p.s.c=="up"))||q.a.iss.length-p.a.iss.length||p.a.q-q.a.q),top=S.slice(0,4),rest=S.slice(4).sort((p,q)=>p.a.q-q.a.q);
 return`<section class="ep-laws"><h2>${X.n==1?"The law you passed":`The ${X.n} laws you passed`}</h2>${X.known&&X.n>1?`<p>${X.live==0?"None of them is in force today.":all?X.n==2?"Both are in force today.":"All of them are in force today.":`${X.live} ${X.live==1?"is":"are"} still in force.`}</p>`:""}<ul>${top.map(row).join("")}</ul>${rest.length?`<details><summary>${rest.length==1?"One more":`The other ${rest.length}`}</summary><ul>${rest.map(row).join("")}</ul></details>`:""}</section>`}
function epPromH(){const P=promises();if(!P.length||!epHeld().length&&!epRaces().lost)return"";/* somebody who never ran promised nobody anything */const n=k=>(G.me.acc||[]).filter(a=>(a.iss||[]).includes(k)).length;
 return`<section class="ep-note"><h2>What you promised</h2><ul>${P.map(p=>`<li class="${p.st}"><b>${esc(capFirst(String(CATS[p.k]||p.k)))}</b><span>${p.st=="delivered"?nn(n(p.k),"law"):p.st=="tried"?"You tried":"Never begun"}</span></li>`).join("")}</ul></section>`}
const EPNUM=[["Unemployment",v=>f1(v)+"%",.3],["Poverty",v=>f1(v)+"%",.3],["A home costs",v=>f1(v)+" years of income",.15]];
function epStateH(){const b=epPeek().b0;if(!Array.isArray(b)||b.length<3||!b.every(Number.isFinite)||G.epi.q<8)return"";const s=h0(),now=[s.u,s.pov,s.h];
 return`<section class="ep-state"><h2>${esc(sn(G.home))}, then and now</h2><table><thead><tr><th></th><th scope="col">${epYr(0)}</th><th scope="col">${epYr(G.epi.q)}</th></tr></thead><tbody>${EPNUM.map(([t,f,m],i)=>{const d=now[i]-b[i];return`<tr><th scope="row">${t}</th><td>${f(b[i]).replace(/ years.*/,"")}</td><td><b class="${Math.abs(d)<m?"":d<0?"up":"dn"}">${f(now[i])}</b></td></tr>`}).join("")}</tbody></table><p>Lower is better on every line. ${epHeld().length?"You were one of many hands on it.":""}</p></section>`}
// The people with the most real history with the player: two who came, and one who did not get along with them.
function epPeople(){const all=new Map();for(const c of CHALL)for(const m of members(c))if(m&&!m.P&&m.id!=null)all.set(m.id,m);for(const id in G.pool||{}){const m=G.pool[id];if(m&&!m.P)all.set(m.id,m)}
 const good=[],bad=[],sum=L=>L.reduce((a,e)=>a+gbW(e),0);for(const m of all.values()){if(!(m.mem||[]).length||m.out&&m.out.how=="died")continue;const r=relPeek(m);if(r>=6){const L=gbShared(m);if(L.length)good.push({m,s:sum(L)+r*.1})}else if(r<=-6||m.rv){const L=gbShared(m,1);if(L.length)bad.push({m,s:sum(L)+(m.rv?6:0),neg:1})}}
 const by=(a,b)=>b.s-a.s||a.m.id-b.m.id;good.sort(by);const a=good[0],said=m=>epSay(m).split(/(?<=\.) /),b=a&&(good.slice(1,12).find(x=>!said(x.m).some(s=>said(a.m).includes(s)))||good[1]);// two friends never say the same sentence if a third can speak
 return[a,b,...bad.sort(by).slice(0,1)].filter(Boolean)}
const epSay=(m,neg)=>gbLines(m,neg?1:0).replace(/ on (?=(?:[A-Z][\w’'-]* (?:and |of |for )?)+Act\b)/g," on the ");
function epPeopleH(){const L=epPeople();if(!L.length)return"";return`<section class="ep-people"><h2>${G.epi.how=="died"?"Who spoke of you":"Who remembers you"}</h2><div>${L.map(({m,neg})=>`<figure>${portrait(m,96)}<figcaption><b>${esc(m.nm)}</b><small>${esc(m.now||(chOf(m)?CHN[chOf(m)]:"Left office"))} · ${neg?"No friend of yours":"Your friend"}</small><q>${esc(epSay(m,neg))}</q></figcaption></figure>`).join("")}</div></section>`}
const EPAFT={teacher:"You went back to the school where you started, two mornings a week, to help with reading. One of the children asked whether you used to be somebody.",organizer:"You still go to the union hall on Thursdays. They save you the chair by the coffee, and ask you what you would have done.",owner:"You spend your mornings behind the counter again. The regulars have opinions about the government, and you let them talk.",broker:"You bought a house that needed work and did the work yourself. The porch took two summers.",nurse:"You drive neighbors to their appointments now. You know which door to use and which nurse to ask for.",cpa:"You do the books for the library and for two churches, and nobody has yet found a mistake.",advocate:"Tenants still ring your bell with a letter in their hand. You put the kettle on and read it with them."};
function epAfterH(){const e=G.epi,me=G.me,held=epHeld().length>0;if(e.how=="died")return`<section class="ep-after"><h2>Afterward</h2><p>The flag over the ${e.off==2?"White House":"capitol"} came down to half-staff. ${held?esc(epPapers()):""}</p></section>`;
 const old=e.how=="health";return`<section class="ep-after"><h2>Afterward</h2><p>${old?"You sit by the window now and read the paper from front to back. Some of the names in it are people you hired.":esc(EPAFT[me.bg]||"You are home for dinner now. It took some getting used to.")}${held?" "+esc(epPapers()):""}</p></section>`}
function epPageH(){const e=G.epi,H=epHeld()[0],pr=epPromH(),st=epStateH(),S=epStory();
 const body=`<h1 id="ep-h" tabindex="-1">${esc(epTitle())}</h1><p class="ep-lede">${esc(S[0])}</p><p class="ep-story">${S.slice(1).map(esc).join(" ")}</p>${epRoadH()}
 <div class="ep-two"><div>${epLawsH()}${st}</div>${pr?`<div>${pr}</div>`:""}</div>${epPeopleH()}${epAfterH()}`;
 return epShell("ep-end"+(e.how=="died"?" ep-dead":""),`<b>${esc(G.me.nm)}</b><span>${H&&H.o==2?"President of the United States":esc(H?epOff(H.o):"Citizen")+", "+esc(sn(G.home))}</span><span>${epYr(0)} to ${epYr(e.q)}</span>`,body,
  `<button type="button" class="ep-back" onclick="mnGo('main')">Title screen</button><button type="button" class="ep-back" onclick="mnGo('load')">Save this life</button><button type="button" class="ep-go" onclick="MN.on=1;mnNew()">Begin a new career</button>`)}
// Shortcut keys belong to the game's own pages: on these two, only Escape does anything. True when the key has been dealt with.
function epKey(e){if(MN.on||!(epOver()||epAsking()))return false;if(e.key=="Escape"&&EPV&&!epOver()){e.preventDefault();epClose()}return true}
const epAsking=()=>EPV=="ask"&&!!G&&EPG===G;
// What draws instead of the game's own pages, or "" (read by render0, ui.js). Pure.
function epScreen(){return epOver()?epPageH():epAsking()?epAskH():""}
// A short name for this career wherever saves are listed (menu.js).
const epLabel=()=>epOver()?(G.epi.how=="died"?"Died in office":"Retired")+(epHeld()[0]?`, once ${epOff(epHeld()[0].o)}`:""):"";
Object.assign(CXL,{"lt/ephealth:eprest":"You have one schedule slot fewer every quarter, and about a year and a half more before your health decides.","lt/ephealth:epfull":"Lose nothing now. Your health decides sooner.",
 "lt/eplast:epterm":()=>`Stay in office until January ${seatYr()+1}, do not run again, and end your career there.`,"lt/eplast:epask":"See what leaving today would mean. Nothing is decided by looking.","lt/eplast:epstay":()=>G.off>=0?"Keep working for about another year. You may not live to leave.":"Go on for about another year."});
