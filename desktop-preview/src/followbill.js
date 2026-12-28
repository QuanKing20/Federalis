"use strict";
// Following a bill all the way (docs/research/following-a-bill.md).
// The machinery for the second chamber, conference and the executive's desk lives in congress.js and office.js. This file tells the player where their bill
// stands and who is in the way, asks the one question a second-chamber chair really asks (will you take my amendment?), and recalls the people when the
// executive signs or vetoes. It never creates people, never draws a random number and never changes a bill by rendering; every field it writes
// (b.fbs, b.fbw, b.fba, b.fbh) is optional, so older saves load unchanged.

const FBL={}; // this quarter's lines per bill, outside saved state
// A bill of the player's that has left its first chamber and has not yet become law or died.
function fbOwn(b){return !!b&&b.sp&&b.sp.id==0&&!b.req&&b.pass&&b.pass[b.org]&&["committee","calendar","conference","exec"].includes(b.st)&&(b.ch!=b.org||b.st=="conference"||b.st=="exec")}
// The executive who will act on it, or null when the player is that executive (the signing desk is theirs then).
function fbExec(b){const f=b.lvl=="F",x=f?G.prs:G.gov;if(!x||G.off==(f?2:1))return null;return x}
// The member most within reach of a Yea: not for it yet, closest to it, with the longest service winning a tie. Pure; ties break on id, never on a random number.
function fbHold(b,ch){try{const bb=bv(b,b.ver[ch]||b.p);let best=null;
 for(const m of members(ch)){if(m.P)continue;const v=vote(m,bb);if(v>.12)continue;const k=[v,m.yrs||0,-m.id];if(!best||k[0]>best.k[0]||k[0]==best.k[0]&&(k[1]>best.k[1]||k[1]==best.k[1]&&k[2]>best.k[2]))best={m,k}}
 return best&&best.m}catch(e){return null}}
function fbVotes(b){const r=(b.rc||[]).filter(x=>x.kind!="override"&&b.org&&x.ch==b.org).slice(-1)[0];return r?`${r.y} to ${r.n}`:""}
const fbNm=(m,ch)=>(["SS","USS"].includes(ch)?"Sen. ":"Rep. ")+m.nm;
function fbLine(b){const o=b.ch,C=cmte(o,b.cm),chair=C&&who(C.chair),car=b.carry&&who(b.carry),first=CHN[b.org],second=CHN[b.ch],votes=fbVotes(b),
 came=`“${b.t}” passed the ${first}${votes?", "+votes:""}.`,carry=car?`${fbNm(car,o)} (${car.p}) is carrying it.`:"Nobody in the other chamber has taken it up yet.";
 if(b.st=="committee"){const ok=chair&&!chair.P&&chairOK(chair,b,0);
  return{short:`in the ${second} ${C?C.nm+" ":""}committee${chair&&!chair.P?`, Chair ${chair.nm} (${chair.p}) ${ok?"willing":"not yet willing"}`:""}`,stage:"the "+second+" committee",head:`Your bill is in the ${second} committee`,mid:chair&&!chair.P&&!ok?chair.id:null,
   body:`${came} It now sits in the ${second}${C?" "+C.nm+" Committee":""}. ${carry}${chair?` Chair ${chair.nm} (${chair.p}) ${chair.P?"is you":ok?"is willing to move it":"is not willing to hear it yet"}.`:""}`,
   talk:chair&&!chair.P&&!ok?`Meet Chair ${chair.nm}`:null}}
 if(b.st=="calendar"){const w=whipN(b,o),near=w.y<=w.need,h=near?fbHold(b,o):null,L=G.ld[o]&&who(G.ld[o].lead),lead=!b.sched&&b.idle&&L&&!L.P,gap=w.need-w.y;
  return{short:`waiting for a ${second} vote, ${w.y} Yea of ${w.need} needed${near&&h?`; ${fbNm(h,o)} is ${gap>1?"the closest":"within reach"}`:""}`,stage:"the "+second+" floor",head:`Your bill is waiting for a ${second} vote`,mid:lead?L.id:near&&h?h.id:null,
   body:`${came} ${carry} The ${second} count is ${w.y} Yea, ${w.n} Nay, ${w.u} undecided; ${w.need} needed. ${near?(h?`${fbNm(h,o)} (${h.p}) is ${gap>1?"the closest to a Yea":"the vote within reach"}.`:"Nobody is within reach."):"The bill has the votes."} ${b.sched?"The vote is set for next quarter.":L&&!L.P?`The leader, ${fbNm(L,o)}, has not put it on the schedule: ${leaderWhy(b)}`:""}`,
   talk:lead?`Meet ${fbNm(L,o)}`:near&&h?`Talk to ${fbNm(h,o)}`:null}}
 if(b.st=="conference")return{short:"in conference, the chambers must agree on one text",stage:"conference",head:"The two chambers passed different texts",mid:null,body:`${came} The ${second} amended it, so the two chambers must agree on one text before it can go to the ${b.lvl=="F"?"President":"Governor"}. ${carry}`,talk:null};
 const x=fbExec(b);if(!x)return null;const f=b.lvl=="F",ex=f?"President":"Governor",bb=bv(b,b.fin||b.p),vt=vetoes(x,b,bb);
 return{short:`on the ${ex}’s desk, ${vt?"a veto is expected":"a signature is expected"}`,stage:"the "+ex+"’s desk",head:`Your bill is on the ${ex}’s desk`,mid:null,
  body:`Both chambers passed “${b.t}”. ${ex} ${x.nm} (${x.p}) decides it next quarter and ${vt?"is expected to veto it: the bill sits far from the executive’s own position. A promise to sign can only be asked for before the executive acts.":"is expected to sign it."}${car?` ${fbNm(car,oth(b.org))} carried it through the ${CHN[oth(b.org)]}.`:""}`,talk:null}}
function fbTick(){try{if(G.off<0||!G.bills)return;
 for(const i of G.inbox)if(i.st==="open"&&(i.sub==="fb"||i.sub==="fbam"||i.sub==="fbhold")){const b=G.bills.find(x=>x.id===i.bill);if(!b||(i.sub==="fb"?!fbOwn(b):i.sub==="fbam"?b.st!=="committee":b.st!=="calendar")){i.st="expired";i.end=G.n.q;i.res="That stage of the bill is over."}}
 const live=G.bills.filter(fbOwn),many=live.length>1;
 for(const b of live){const L=fbLine(b);if(!L)continue;if(b.st=="calendar"&&L.mid)b.fbh=L.mid;fbHoldAsk(b);
  FBL[b.id]=L; // read by the digest below; never saved with meaning (rebuilt every quarter)
  if(many){const o=G.inbox.find(i=>i.st==="open"&&i.key==="fb"+b.id);if(o){o.st="expired";o.end=G.n.q;o.res="This bill is now in the combined card."}continue}
  const stage=b.st+":"+b.ch,open=G.inbox.find(i=>i.st==="open"&&i.key==="fb"+b.id),opts=fbOpts(b,L);
  if(open){open.t=L.head;open.body=L.body;open.mid=L.mid;open.opts=opts;open.due=G.n.q+2;b.fbs=stage;continue}
  if(b.fbs===stage)continue; // dealt with: it returns only when the bill reaches a new stage
  b.fbs=stage;
  post("chair",{key:"fb"+b.id,sub:"fb",tag:"Your bill",mid:L.mid||undefined,bill:b.id,ch:b.ch,pri:8,dl:3,t:L.head,body:L.body,
   why:"One card follows this bill from stage to stage. It names the people who decide each one; meeting a holdout or the chair is the same meeting the Legislature tab offers.",opts})}
 // Two or more bills in the other chamber share one card, so the desk never fills with one card per bill.
 const dg=G.inbox.find(i=>i.st==="open"&&i.key==="fbd");
 if(!many){if(dg){dg.st="expired";dg.end=G.n.q;dg.res="Only one bill is left in the other chamber."}return}
 const changed=live.some(b=>b.fbs!==b.st+":"+b.ch);live.forEach(b=>{b.fbs=b.st+":"+b.ch});
 const body=live.map(b=>`“${b.t}”: ${FBL[b.id].short}.`).join(" "),opts=[];
 for(const b of live)if(FBL[b.id].mid&&FBL[b.id].talk&&opts.length<3)opts.push({id:"t"+b.id,l:`${FBL[b.id].talk} about “${b.t}”`});
 for(const b of live){const o=fbOpts(b,FBL[b.id]).find(o=>o.id=="signask");if(o&&opts.length<4)opts.push({id:"s"+b.id,l:`Ask the ${b.lvl=="F"?"President":"Governor"} about “${b.t}” (1 slot)`})}
 opts.push({id:"ok",l:"Noted"});
 const head=`${live.length} of your bills are in the other chamber`;
 if(dg){dg.t=head;dg.body=body;dg.opts=opts;dg.due=G.n.q+2;return}
 if(!changed)return;
 post("chair",{key:"fbd",sub:"fbd",tag:"Your bills",pri:8,dl:3,t:head,body,why:"One card follows every bill that has left your chamber. A bill that needs a decision, such as an amendment, gets its own card.",opts})
}catch(e){}}
function fbOpts(b,L){const opts=[];if(L.mid&&L.talk)opts.push({id:"talk",l:L.talk});
 const x=fbExec(b);if(x&&["committee","calendar","conference"].includes(b.st)&&vetoes(x,b,bv(b,b.ver[b.ch]||b.p))&&!G.dl.some(d=>d.st=="open"&&d.k=="sign"&&d.bill==b.id)&&!G.inbox.some(i=>i.st==="open"&&i.k==="sign"&&i.bill===b.id))opts.push({id:"signask",l:`Ask ${b.lvl=="F"?"the President":"the Governor"} what it would take (1 slot)`});
 opts.push({id:"ok",l:"Noted"});return opts}
// A bill that is short of a majority on the second chamber's floor, with a member within reach: that member would vote Yea if the bill carried one change.
// The change sends the text back to the first chamber, so it is a real cost, and the player may refuse it. Once per bill; never random.
function fbHoldAsk(b){if(b.st!="calendar"||b.ch==b.org||b.fbq2||G.off<0)return;const o=b.ch,w=whipN(b,o);if(w.y>=w.need||w.need-w.y>1)return;const h=fbHold(b,o);if(!h)return;
 const P=b.ver[o]||b.p;let best=null;for(const a of amendOpts(b,P)){const Q=a.fn(P);if(vote(h,bv(b,Q))>0){const d=dist(b,P,Q);if(!best||d<best.d)best={a,d}}}
 b.fbq2=1;if(!best)return;
 post("chair",{key:"fh"+b.id,sub:"fbhold",tag:"Your bill",mid:h.id,bill:b.id,ch:o,aid:best.a.id,pri:12,dl:2,t:`${fbNm(h,o)} is the vote you are missing`,
  body:`“${b.t}” has ${w.y} of the ${w.need} ${CHN[o]} votes it needs. ${fbNm(h,o)} (${h.p}) will vote Yea if the bill carries this change: ${best.a.d} It would go back to the ${CHN[b.org]} for agreement.`,
  why:"A member who is short of a yes can often be won by one concrete change. It costs you the text as you wrote it and sends the bill back across the building; refusing keeps the text and leaves the vote where it is.",
  opts:[{id:"fbhy",l:`Accept the change for ${h.nm}`},{id:"fbhn",l:"Keep my text"},{id:"talk",l:`Talk to ${fbNm(h,o)} first`}]})}
function fbHoldAct(it,oid){const b=G.bills.find(x=>x.id==it.bill);if(!b||b.st!="calendar")return"The bill is no longer waiting for a vote.";
 const h=who(it.mid);if(oid=="fbhn")return"You kept your text. The vote stays where it is.";
 const a=amend(b,it.aid,`${h?fbNm(h,b.ch)+"’s":"A member’s"}`,it.mid);if(!a)return"That change no longer fits the bill.";
 if(h&&!h.P)remember(h,"help",1,"you took their amendment to win their vote",b.id);return`The change is in the text. ${h?fbNm(h,b.ch):"The member"} is now expected to vote Yea, and the ${CHN[b.org]} must agree to the new text.`}

// The chair of the second chamber's committee will report the bill only if it carries an amendment. The player decides; with no decision the staff accepts,
// which is what the committee did before this card existed. Returns "" (go on with the amended text), "hold" (the bill goes on as filed; the committee vote then decides) or "wait".
function fbAmend(b,ch,c,chair,C,need,orig,M){
 if(!(b.sp.id==0&&!b.req&&b.pass&&b.pass[b.org]&&ch!=b.org&&c&&c.names.length&&G.off>=0))return"";
 if(yesN(M,b,c.P)<need)return""; // an amendment that would not win the committee is no offer: the existing markup rules decide
 if(b.fba===1)return"";
 if(b.fba===0)return"hold";
 if(b.fbw==null){b.fbw=G.n.q;const what=c.names[0].replace(/^.*? offered an amendment: /,"").replace(/[.;]+$/,""),who0=c.names[0].replace(/ offered an amendment:.*$/,"");
  post("chair",{key:"fa"+b.id,sub:"fbam",tag:"Your bill",mid:chair.id,bill:b.id,ch,pri:12,dl:1,t:`The ${C.nm} Committee wants an amendment to “${b.t}”`,
   body:`Chair ${chair.nm} (${chair.p}) will not report “${b.t}” as passed: it has ${orig} of the ${need} committee votes it needs. ${who0} would vote for it if the bill carried this change: ${what}. If you accept, the ${CHN[b.org]} has to agree to the changed text.${b.carry&&who(b.carry)?` ${fbNm(who(b.carry),ch)} will carry either answer.`:""}`,
   why:"A bill that changes in the second chamber goes back to the first. Holding your text means the committee votes on it as it is, and a committee short of a majority kills it.",
   opts:[{id:"fbyes",l:"Accept the amendment"},{id:"fbno",l:"Hold my text"}]});return"wait"}
 if(G.n.q>b.fbw){b.fba=1;return""}return"wait"}
function fbAmendAct(it,oid){const b=G.bills.find(x=>x.id==it.bill);if(!b)return"That bill is no longer before the committee.";
 const ch=who(it.mid);if(oid=="fbyes"){b.fba=1;b.fbd=1;if(ch&&!ch.P)remember(ch,"help",1,"you accepted the amendment they needed",b.id);return"You accepted the amendment. The committee can report the bill next quarter, and the "+CHN[b.org]+" must then agree to the new text."}
 b.fba=0;return"You held your text. The committee votes on the bill as it is."}

// The people behind a bill once the executive has acted: one row for the signing moment (lawOf) and the veto moment (deskMoment).
function fbRow(b){try{if(!b||b.req||!b.sp||b.sp.id!=0||!b.org||!b.pass||!b.pass[b.org])return null;const second=b.ch!=b.org,car=b.carry&&who(b.carry),C=second?cmte(b.ch,b.cm):null,chair=C&&who(C.chair),h=b.fbh&&who(b.fbh),yea=!!(h&&b.rcl&&(b.rcl.y||[]).includes(h.id)),parts=[];
 if(car)parts.push(`${fbNm(car,oth(b.org))} carried it through the ${CHN[oth(b.org)]}`);
 if(chair&&!chair.P)parts.push(`Chair ${chair.nm} (${chair.p}) ${b.fba===1?(b.fbd?"moved it with the amendment you accepted":"moved it with the amendment your staff accepted"):"reported it from committee"}`);
 if(h&&!h.P&&yea)parts.push(`${fbNm(h,oth(b.org))} was the vote within reach and voted Yea`);
 return parts.length?["The people behind it:",parts.join("; ")+"."]:null}catch(e){return null}}
// A bill that dies in the second chamber: who carried it there and who stood in the way, added to the "failed" card.
function fbEnd(b,ch){try{if(!b||b.req||!b.sp||b.sp.id!=0||!b.org||ch==b.org||!b.pass||!b.pass[b.org])return"";const car=b.carry&&who(b.carry),C=cmte(ch,b.cm),chair=C&&who(C.chair),v=fbVotes(b),parts=[];
 parts.push(`It had passed the ${CHN[b.org]}${v?", "+v:""}${car?`, and ${fbNm(car,ch)} (${car.p}) carried it in the ${CHN[ch]}`:""}.`);
 if(b.hist.some(h=>h.ev=="markup"||h.ev=="calendar")&&b.hist.some(h=>h.ev=="passage"&&h.ch==ch))return"";
 if(/Committee/.test(b.why||"")&&chair&&!chair.P)parts.push(`Chair ${chair.nm} (${chair.p}) led the ${C.nm} Committee that stopped it.`);
 else{const h=b.fbh&&who(b.fbh);if(h&&!h.P)parts.push(`${fbNm(h,ch)} (${h.p}) was the vote within reach and did not come.`)}
 return" "+parts.join(" ")}catch(e){return""}}
