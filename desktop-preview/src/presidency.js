"use strict";
// The presidential desk (docs/research/presidential-desk-1228.md).
// The President's desk used to be the representative's desk at a bigger size: a resident's letter, "X is stuck in the Transportation department", the congressional delegation asking to meet.
// This file takes those local items off the President's desk and adds matters only a President is asked about, built from systems the game already runs:
//   pgv  "Governor on the line"  a governor calls Washington. The cause comes from that state's own numbers (unemployment against the nation, unpaid bills, a storm that never reached a declaration,
//        a disaster request you turned down). Answers move federal money (G.F), the state's treasury (s.res) and the governor's memory of you (remember), and a report follows three quarters later.
//   pcl  "Cabinet clash"        two secretaries (persistent people in G.ex.ag.F) fight over money and credit. Backing one, splitting it or replacing one changes both departments (hx, mor) and both people's memories of you.
// No new random draws: every chance here comes from hn(), so no other seed's random stream is disturbed. Rendering never creates anything.
// Sources (opened 2026-12-28): 42 U.S.C. 5170, "All requests for a declaration by the President that a major disaster exists shall be made by the Governor of the affected State"
//   https://www.law.cornell.edu/uscode/text/42/5170 ; U.S. Const. art. II sec. 2 cl. 1, the President "may require the opinion, in writing, of the principal officer in each of the executive departments"
//   https://www.law.cornell.edu/constitution/articleii . The story text and sizes are the game's own; deliberate simplifications are listed in the research note.
const PRESD=()=>G.off===2&&!!G.ex&&!!G.ex.ag&&G.ex.ag.F.length>0;

// ---- local items leave the President's desk -------------------------------------------------------------------------------------------------------------------------------------------------
// Members of Congress still do casework for federal agencies; only the President stops receiving it.
if(typeof genCon==="function"){const g0=genCon;genCon=function(){if(G.off===2)return;return g0.apply(this,arguments)}}
if(typeof STY!=="undefined"&&STY.con&&typeof STY.con.scan==="function"){const s0=STY.con.scan;STY.con.scan=function(){return G.off===2?[]:s0.apply(this,arguments)}}
if(typeof wrAsk==="function"){const w0=wrAsk;wrAsk=function(){const r=w0.apply(this,arguments);
 if(G.off===2){const i=(G.inbox||[]).findIndex(x=>x.sub==="deleg"&&x.q===G.n.q&&x.st==="open");if(i>=0)G.inbox.splice(i,1)}return r}}

// ---- Governor on the line ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const PGC=["bills","jobs","storm","den"];
function pgCause(id){const s=G.S[id],n=G.n,E=G.ex,q=n.q;if(!s)return null;const rv=rev(s)*s.pop,du=s.u-n.u,od=s.res<0?-s.res/Math.max(1,rv):0;
 const den=(E.dis||[]).find(d=>d.st===id&&d.fresp==="deny"&&q-d.q<=12&&!d.called);
 if(den)return{k:"den",w:2.4,did:den.id};
 if(od>.004)return{k:"bills",w:1+od*90};
 if(du>.55)return{k:"jobs",w:1+du*2.2};
 const st=(E.dis||[]).find(d=>d.st===id&&q-d.q<=6&&q>d.q&&d.a<2.6&&!d.fresp&&!d.fedOk&&!d.called);
 if(st)return{k:"storm",w:1.5,did:st.id};
 return null}
const pgSec=k=>({jobs:"wel",bills:"com",storm:"inf",den:"com"})[k]||"com";
function pgBody(s,g,c){const n=G.n,id=s.d.st,st=sn(id),same=g.p===(G.prs&&G.prs.p),E=G.ex,dd=c.did!=null&&(E.dis||[]).find(d=>d.id===c.did),rl=relPeek(g);
 const first=c.k==="jobs"?`Unemployment in ${st} is ${f1(G.S[id].u)}%, against ${f1(n.u)}% nationally.`:c.k==="bills"?`${st} is carrying ${usdM(-G.S[id].res)} in unpaid bills and its treasury cannot cover them.`:
  c.k==="storm"?`A ${dd?dd.kind.toLowerCase():"storm"} hit ${st} ${n.q-(dd?dd.q:n.q)} quarters ago. The damage never reached a federal declaration, and the repairs are unfunded.`:
  `You turned down ${st}’s disaster request ${n.q-(dd?dd.q:n.q)} quarters ago, and the state is still short.`;
 const who_=`${g.p==="D"?"Democratic":g.p==="R"?"Republican":"Independent"} Gov. ${g.nm} is on the line.`,
  ties=c.k==="den"?" The governor has not forgotten the refusal.":rl>=15?` The governor ${relLbl(g)}.`:rl<=-15?` The governor ${relLbl(g)}.`:"";
 return`${first} ${who_} ${same?"They share your party and expect to be heard.":"They belong to the other party, and any answer will be read on both sides."}${ties}`}
STY.pgv={gap:6,title:s=>`${sn(s.d.st)}’s governor is on the line`,
 scan(){if(!PRESD()||G.n.q<3)return[];const o=[];for(const id in G.S){if(id===G.home&&false)continue;const g=sxGov(id);if(!g||g.P)continue;const c=pgCause(id);if(!c)continue;
  o.push({key:"pgv"+id,sc:G.home,w:c.w,cool:10,go:()=>STY.pgv.mk(id,c)})}return o},
 mk(id,c){const s=G.S[id],g=sxGov(id),rv=Math.round(rev(s)*s.pop),sv=c.k==="jobs"?cl(1+(s.u-G.n.u)/2,.8,1.8):c.k==="bills"?cl(-s.res/Math.max(1,rv)*40,.6,1.8):c.k==="den"?1.2:.8,amt=Math.max(10,Math.round(rv*.01*sv)),
  E=G.ex,dd=c.did!=null&&(E.dis||[]).find(d=>d.id===c.did);if(dd)dd.called=1;
  const t=sxMake("pgv",G.home,{g:{k:"p",id:g.id}},{st:id,ck:c.k,amt,u0:+s.u.toFixed(2),r0:Math.round(s.res),res:0},"",{her:`${sn(id)}’s governor says Washington is not listening.`,dis:`Critics ask why the President is writing checks to ${sn(id)}.`});
  t.why=pgBody(t,g,c);sxLog(t,`${g.nm} called the White House from ${sn(id)}.`);return t},
 urgent:()=>false,
 step(s){const d=s.d,g=who(s.cast.g.id),age=G.n.q-s.t0;if(!PRESD()){sxEnd(s,"You left the Presidency; the call passed to your successor.");return}if(!g){sxEnd(s);return}
  if(!d.res&&(s.ign>0||age>=3)){d.res="none";d.rq=G.n.q;remember(g,"slight",-3.5,`you did not return their call about ${sn(d.st)}`,0);pub("federalism",-.4,`You did not return the call from ${sn(d.st)}’s governor`);
   if(hn(g.id,G.n.q+d.st.length)<(g.p===G.prs.p?.25:.6))sxCover(s,`Gov. ${g.nm} says Washington never called back`,`${sn(d.st)}’s governor says the White House ignored the state while ${d.ck==="jobs"?"jobs disappeared":d.ck==="bills"?"the bills piled up":"repairs went unpaid"}.`);
   sxLog(s,"The White House never answered.")}
  if(d.res&&d.rq!=null&&G.n.q-d.rq>=(d.res==="none"?1:2)){const z=G.S[d.st],du=+(z.u-d.u0).toFixed(1),line=d.res==="none"?`${sn(d.st)} was left to manage on its own. Unemployment is ${f1(z.u)}% (${du>0?"up":"down"} ${f1(Math.abs(du))} point${Math.abs(du)===1?"":"s"} since the call).`:
    `${sn(d.st)}’s unemployment rate is ${f1(z.u)}% (${du>0?"up":"down"} ${f1(Math.abs(du))} point${Math.abs(du)===1?"":"s"} since the call). Gov. ${g.nm} ${relLbl(g)}.`;
   chron(g,d.res==="none"?`Called the White House about ${sn(d.st)} and got no answer`:`Dealt with the White House over ${sn(d.st)}`);sxEnd(s,line)}},
 ask(s){const d=s.d,g=who(s.cast.g.id);if(!PRESD()||d.res||!g)return null;const sec=agOf("F",pgSec(d.ck)),h=sec&&headOf(sec),opts=[];
  opts.push({id:"grant",l:`Send a federal grant (${usdM(d.amt)})`});
  opts.push({id:"visit",l:`Visit ${sn(d.st)} (1 slot)`});
  opts.push({id:"sec",l:h?`Send ${h.nm}, your ${AGT.F[sec.id]}`:"Send a cabinet secretary",lock:sxLock(!!h,"that post has no confirmed head")});
  opts.push({id:"refer",l:"Tell them to ask Congress"});opts.push({id:"no",l:"Say no"});opts.push({id:"ign",l:"Call back later"});
  return{t:`Gov. ${g.nm} wants an answer`,body:s.why,why:`A grant is federal money (it adds to the deficit) paid into ${sn(d.st)}’s treasury. A visit and a secretary cost you time or a department’s attention but build trust. Referring them or refusing costs no money, and the governor will remember it. Governors request federal help; the President decides (42 U.S.C. 5170).`,dl:2,opts}},
 act(s,oid){const d=s.d,g=who(s.cast.g.id),z=G.S[d.st];if(!PRESD()||!g||!z)return false;
  if(oid==="visit"&&!sxSlot())return false;
  d.res=oid;d.rq=G.n.q;const same=g.p===G.prs.p;
  if(oid==="grant"){z.res+=d.amt;z.sh=Math.max(0,z.sh-.3);if(typeof fxOneOff==="function")fxOneOff(d.amt/1000);remember(g,"help",4,`you sent ${usdM(d.amt)} to ${sn(d.st)}`,0);g.ap=cl((g.ap||50)+2,15,85);pub("federalism",same?.4:.7,`You sent federal money to ${sn(d.st)}`);
   sxCover(s,`Washington sends ${usdM(d.amt)} to ${sn(d.st)}`,`The White House announced a federal grant after a call with Gov. ${g.nm}. The money adds to the federal deficit.`);return`You sent ${usdM(d.amt)} to ${sn(d.st)}’s treasury. It is federal money and adds to the deficit.`}
  if(oid==="visit"){remember(g,"help",3,`you came to ${sn(d.st)}`,0);g.ap=cl((g.ap||50)+3,15,85);pub("press",.5,`You visited ${sn(d.st)}`);sxCover(s,`The President visits ${sn(d.st)}`,`Gov. ${g.nm} greeted the President and walked ${same?"the cameras":"reporters"} through the worst-hit places.`);return`You went to ${sn(d.st)}. The governor made sure the cameras came too.`}
  if(oid==="sec"){const sec=agOf("F",pgSec(d.ck)),h=sec&&headOf(sec);if(!h)return false;sec.hx=(sec.hx||0)-4;remember(g,"help",2.2,`your ${AGT.F[sec.id]} came to ${sn(d.st)}`,0);remember(h,"note",1,`you sent them to ${sn(d.st)}`,0);return`${h.nm} went to ${sn(d.st)}. The department lost a few days of attention at home.`}
  if(oid==="refer"){remember(g,"slight",-1.8,"you told them to ask Congress",0);pub("federalism",-.1,`You referred ${sn(d.st)}’s governor to Congress`);return`You told the governor that Congress holds the purse. They thanked you coolly.`}
  if(oid==="no"){remember(g,"slight",-4.5,`you turned down ${sn(d.st)}’s request`,0);g.ap=cl((g.ap||50)-1,15,85);pub("federalism",-.5,`You turned down ${sn(d.st)}’s governor`);
   if(hn(g.id,G.n.q+3)<(same?.3:.7))sxCover(s,`Gov. ${g.nm} says Washington turned its back on ${sn(d.st)}`,`The governor said the President refused help the state asked for.`);return`You said no. The governor will remember it.`}
  d.res=0;d.rq=null;return"You said you would call back."},
 auto:()=>"The governor’s call went unanswered."};
SXC.pgv=["#7aa7d9","flag","Governors"];
SXC.pcl=["#b08968","office","Cabinet"];

// ---- Cabinet clash --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const PCT=["who gets the next round of hiring money","which department writes the rules for a program they share","who speaks for the administration when Congress asks","whose staff takes the blame for a missed deadline"];
function pcPairs(){const A=G.ex.ag.F.filter(a=>a.head&&who(a.head)&&!who(a.head).out),o=[];
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j],ha=who(a.head),hb=who(b.head),gap=Math.abs((ha.ideo||0)-(hb.ideo||0)),lo=Math.max(0,1-(a.mor+b.mor)/140);
  if(gap<.3&&lo<.12)continue;o.push({a,b,ha,hb,gap,w:.3+gap*1.3+lo*2.2})}
 return o}
const pcWeak=(p,ids)=>(p.ha.cmp||.5)<=(p.hb.cmp||.5)?"a":"b";
STY.pcl={gap:8,title:s=>{const a=who(s.cast.a.id),b=who(s.cast.b.id);return`${a?a.nm:"A secretary"} and ${b?b.nm:"another"} are at odds`},
 scan(){if(!PRESD()||G.n.q<2)return[];return pcPairs().map(p=>({key:"pcl"+p.a.id+p.b.id,sc:G.home,w:p.w,cool:14,go:()=>STY.pcl.mk(p)}))},
 mk(p){const {a,b,ha,hb}=p,topic=Math.floor(hn(ha.id+hb.id,G.n.q)*PCT.length),
  t=sxMake("pcl",G.home,{a:{k:"p",id:ha.id},b:{k:"p",id:hb.id}},{ag:[a.id,b.id],tp:topic,p0:[Math.round(a.perf),Math.round(b.perf)],res:0,up:0},
   `${ha.nm}, ${AGT.F[a.id]} (department at ${Math.round(a.perf)}/100, ${Math.round(a.stf)}% staffed, morale ${Math.round(a.mor)}), and ${hb.nm}, ${AGT.F[b.id]} (${Math.round(b.perf)}/100, ${Math.round(b.stf)}% staffed, morale ${Math.round(b.mor)}), are fighting over ${PCT[topic]}. ${p.gap>=.7?"They disagree about much more than money.":"Staff say it is spilling into meetings."} Both are waiting to see whom you back.`,
   {her:"Staff say the secretaries have stopped speaking.",dis:"Critics say the administration cannot manage its own cabinet."});
  sxLog(t,`${ha.nm} and ${hb.nm} are in open conflict.`);return t},
 urgent:()=>false,
 step(s){const d=s.d,age=G.n.q-s.t0,A=agOf("F",d.ag[0]),B=agOf("F",d.ag[1]),ha=who(s.cast.a.id),hb=who(s.cast.b.id);if(!PRESD()){sxEnd(s,"You left the Presidency.");return}
  if(!A||!B||!ha||!hb||A.head!==ha.id||B.head!==hb.id){sxEnd(s,d.res==="fire"?`The department changed hands after the dispute.`:"One of the two left their post, and the dispute ended with them.");return}
  if(!d.res&&s.stg===0&&(age>=2||s.ign>0)){sxStage(s,1);A.mor=Math.max(0,A.mor-4);B.mor=Math.max(0,B.mor-4);pub("press",-.5,"A cabinet feud became public");
   sxLog(s,"The dispute reached the papers.");sxCover(s,`Feud between ${ha.nm} and ${hb.nm} reaches the press`,`Aides to both secretaries say the argument is about ${PCT[d.tp]}. The White House has not said whom it backs.`,"The administration’s cabinet is divided","Critics say the cabinet is out of control");return}
  if(!d.res&&s.stg===1&&age>=3){const low=A.mor<=B.mor?[A,ha]:[B,hb];sxEnd(s,`${low[1].nm} resigned from ${AGT.F[low[0].id]} after a quarter without a ruling.`);exLeave("F",low[0],"was left without a decision from the White House");return}
  if(d.res&&d.rq!=null&&G.n.q-d.rq>=2){const now=[Math.round(A.perf),Math.round(B.perf)];
   sxEnd(s,`Two quarters later the departments stand at ${now[0]}/100 and ${now[1]}/100 (they were ${d.p0[0]} and ${d.p0[1]}). ${d.res==="split"?"Neither secretary got everything; both kept working.":d.res==="fire"?"The department that lost its head is under an acting official.":`${d.res==="a"?ha.nm:hb.nm} won the argument, and ${d.res==="a"?hb.nm:ha.nm} has not forgotten it.`}`)}},
 ask(s){const d=s.d,A=agOf("F",d.ag[0]),B=agOf("F",d.ag[1]),ha=who(s.cast.a.id),hb=who(s.cast.b.id);if(!PRESD()||d.res||!A||!B||!ha||!hb)return null;
  const weak=(ha.cmp||.5)<=(hb.cmp||.5)?[A,ha]:[B,hb],opts=[{id:"a",l:`Back ${ha.nm}`},{id:"b",l:`Back ${hb.nm}`},{id:"split",l:"Split the money and make them share credit (1 slot)"},
   {id:"fire",l:`Replace ${weak[1].nm}, your ${AGT.F[weak[0].id]}`},{id:"ign",l:"Stay out of it"}];
  return{t:s.stg===1?`The cabinet feud is in the papers`:`${ha.nm} and ${hb.nm} want a ruling`,body:s.stg===1?`${s.why} Reporters now ask whom you back.`:s.why,
   why:`Backing a secretary puts staff and attention in that department and costs the other morale; both people remember whose side you took. Splitting takes a day of your time and leaves both secretaries a smaller win. Replacing one opens a nomination the Senate must confirm. Staying out lets the feud grow. The Constitution lets you require each department head’s written opinion (Art. II, sec. 2); it does not settle their quarrels for you.`,dl:2,opts}},
 act(s,oid){const d=s.d,A=agOf("F",d.ag[0]),B=agOf("F",d.ag[1]),ha=who(s.cast.a.id),hb=who(s.cast.b.id);if(!PRESD()||!A||!B||!ha||!hb)return false;
  if(oid==="split"&&!sxSlot())return false;const pair={a:[A,ha,B,hb],b:[B,hb,A,ha]};
  if(oid==="a"||oid==="b"){const [W,hw,L,hl]=pair[oid];d.res=oid;d.rq=G.n.q;W.hx=(W.hx||0)+10;W.mor=Math.min(100,W.mor+3);L.mor=Math.max(0,L.mor-5);
   remember(hw,"help",3,`you sided with them against ${hl.nm}`,0);remember(hl,"slight",-3,`you sided against them in a dispute with ${hw.nm}`,0);return`You backed ${hw.nm}. ${hl.nm} will not forget it.`}
  if(oid==="split"){d.res="split";d.rq=G.n.q;for(const [x,h] of [[A,ha],[B,hb]]){x.hx=(x.hx||0)+5;x.ov=Math.max(0,(x.ov||0)-.3);remember(h,"help",1.2,"you split the money and shared the credit",0)}return"You split the money. Both secretaries got something."}
  if(oid==="fire"){const w=(ha.cmp||.5)<=(hb.cmp||.5)?[A,ha]:[B,hb];d.res="fire";d.rq=G.n.q;const nm=w[1].nm;vacate("F",w[0],"dismissed","a cabinet dispute");pub("order",-.2,`You replaced ${nm} after a cabinet feud`);return`You replaced ${nm}. The Senate must confirm a successor; an acting official runs the department.`}
  d.res=0;return""},
 auto:()=>"No ruling came, and the secretaries kept arguing."};
