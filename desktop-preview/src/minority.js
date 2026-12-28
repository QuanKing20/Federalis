"use strict";
// Moves for a member of the minority party (docs/research/minority-moves.md).
// Real minority members do not pass bills by being nicer to the chair: they find a majority member to carry the idea, they get it amended into
// a majority member's bill, and they trade a vote for a hearing. This file holds those moves. None of them changes the odds for a bill the player
// does not act on; each one costs a schedule slot and leaves a debt or a record with the people it touches.
// It never creates people, never draws a random number (chances use hn) and never changes state while rendering. Fields it writes
// (b.mc, b.mcq, b.mca) are optional, so older saves load unchanged.

const MCOPS=new Set(["mcno","mc0","mc1","mc2","mc3","mc4","mc5","mfno","mfyes","mhno","mhyes"]);
// the majority member who carries the player's bill in its own chamber, if still serving
function mcOf(b){const m=b&&b.mc!=null?who(b.mc):null;return m&&!m.P&&!(m.out&&m.out.how)&&members(b.org||b.ch).some(x=>x.id===m.id)?m:null}
// What each kind of member asks for carrying a bill of the other party, in plain words. kind comes from character.js (chType).
const MCASK={
 dealer:{ask:"a vote on one of their own bills in return",why:"Dealers keep accounts."},
 keeper:{ask:"your word that you will vote for their next bill",why:"Keepers lend their name against a promise."},
 crusader:{ask:"your Yea on the next bill that serves their cause",why:"A crusader carries what advances the cause."},
 fighter:{ask:"you beside them at the hearing, which costs another schedule slot",why:"Fighters want company in a fight."},
 climber:{ask:"the credit: the news will name them as the lead",why:"Climbers carry what makes them known."},
 loyalist:{ask:"nothing, but their caucus may not forgive it",why:"Loyalists will not cross the leadership without a reason."},
 homebody:{ask:"that their name stays out of the news",why:"Homebodies help quietly or not at all."}};
// the people who would carry it: majority-party members of the origin chamber who would vote Yea, best fit first. Pure.
function mcCands(b,chair){const ch=b.org||b.ch,bb=bv(b,b.ver[ch]||b.p),C=cmte(ch,b.cm),on=m=>!!(C&&C.mem.includes(m.id));
 const L=members(ch).filter(m=>!m.P&&m.p==chair.p&&m.id!==chair.id&&V(m,bb)>.05&&!(m.out&&m.out.how));
 const ok=m=>{const k=typeof chType=="function"?chType(m):"keeper";return k!=="loyalist"||(m.rel||0)>=10}; // a loyalist will not cross the caucus for a stranger
 return L.filter(ok).sort((x,y)=>(on(y)-on(x))||((y.rel||0)-(x.rel||0))||((y.yrs+2*y.amb)-(x.yrs+2*x.amb))||x.id-y.id).slice(0,3)}
// one way around the chair at a time for a bill: a carrier, a fold or a hearing offer already on the desk holds the others back until it is answered
const mOpen=b=>G.inbox.some(i=>i.st==="open"&&i.bill===b.id&&/^(mccarry|mfold|mhear)$/.test(i.sub||""));
function mcTick(){if(typeof mfTick=="function")mfTick();if(typeof mhTick=="function")mhTick();try{if(G.off<0||G.off>5||G.off==1||G.off==2||!G.bills)return;
 if(G.inbox.some(i=>i.st==="open"&&i.sub==="mccarry"))return; // one offer at a time
 for(const b of G.bills){if(b.sp.id!=0||b.req||b.st!="committee"||b.mc!=null||b.mcq||b.ch!=b.org||mOpen(b))continue;
  const C=cmte(b.ch,b.cm),chair=C&&who(C.chair);if(!chair||chair.P||chair.p==G.me.p||chairOK(chair,b,0))continue;if(!(b.hs>=1||b.age>=2))continue;
  const c=mcCands(b,chair);b.mcq=G.n.q;if(!c.length)continue;
  const line=m=>{const k=typeof chType=="function"?chType(m):"keeper",a=MCASK[k]||MCASK.keeper;return`${nm2(m)} (${m.p}) would carry it and wants ${a.ask}.`};
  post("chair",{key:"mc"+b.id,sub:"mccarry",tag:"Your bill",mid:c[0].id,bill:b.id,ch:b.ch,pri:13,dl:3,cands:c.map(m=>m.id),
   t:`“${b.t}” needs a member of the chair’s party to carry it`,
   body:`Chair ${chair.nm} (${chair.p}) will not hear a bill from the other party, and the committee is ${chair.p}-led. A member of the chair’s party who carries it as lead co-sponsor changes how the chair and the members of that party see it; you stay the author. ${c.length>1?"Each of these members would carry it, for a price.":c.map(line).join(" ")}`,
   why:"Asking costs one schedule slot. The carrier gets the credit they asked for, may be criticized by their own caucus, and expects what they asked for.",
   opts:[...c.map((m,i)=>({id:"mc"+i,l:`Ask ${nm2(m)} to carry it (1 slot)`,pick:{mid:m.id,role:`${m.job||"Member"}${typeof chType=="function"?", a "+chType(m):""}`,want:(MCASK[typeof chType=="function"?chType(m):"keeper"]||MCASK.keeper).ask}})),{id:"mcno",l:"Not now"}]})
  return}}catch(e){}}
function mcAct(it,oid){const b=G.bills.find(x=>x.id==it.bill);if(oid=="mcno")return"You left the bill where it is.";
 if(!b||b.st!="committee"||b.mc!=null)return"The bill has moved on.";const i=+oid.slice(2),id=(it.cands||[])[i],m=id!=null?who(id):null;if(!m||m.P||(m.out&&m.out.how))return"That member is no longer in the chamber.";
 if(G.cap<1)return"Your schedule is full this quarter.";
 const k=typeof chType=="function"?chType(m):"keeper",nm=nm2(m);G.cap--;
 let price="";
 if(k=="fighter"){if(G.cap<1){G.cap++;return"They want you beside them at the hearing, and your schedule has no room for it."}G.cap--;price=`You promised to sit beside ${m.nm} at the hearing.`}
 else if(k=="dealer"){const tb=tradeFor(m);if(tb){mkDeal({k:"trade",by:"me",mid:m.id,bill:tb.id,t:`vote for ${tb.t}`,side:1});price=`You promised your vote on “${tb.t}”.`}else if(typeof obMake=="function"&&obMake(m,G.me,b,"vote"))price="You owe them a vote on a bill of theirs."}
 else if(k=="keeper"){if(typeof obMake=="function"&&obMake(m,G.me,b,"vote"))price="You gave your word: your vote on their next bill."}
 else if(k=="crusader"&&m.cat!=null&&typeof CATS!=="undefined"){mkDeal({k:"cause",by:"me",mid:m.id,iss:m.cat,t:`vote Yea on the next ${CATS[m.cat]} bill ${m.nm} supports`,side:1});price=`You promised your Yea on their next ${CATS[m.cat]} bill.`}
 else if(k=="climber"){b.mcc=1;pub("press",-.15,`${m.nm} took the lead credit for your bill`);price="They will be named as the lead."}
 else if(k=="homebody"){b.mcq2=1;price="Their name stays out of the news."}
 else price="They asked for nothing.";
 b.mc=m.id;b.cos=(b.cos||[]).filter(x=>x!==m.id).concat([m.id]);b.mca=G.n.q;b.att=Math.max(b.att||0,.35);b.pq=G.n.q;
 remember(m,"help",4,`they carried your bill, “${b.t}”, though the committee chair is of their own party`,b.id);
 log(b,b.ch,"carry",`${nm} (${m.p}) became lead co-sponsor and will carry the bill with ${G.me.nm}. ${k=="climber"?"":"Nothing in the text changed."}`);
 if(!b.mcq2)news(`${nm} backs ${G.me.nm}’s ${b.t}`,`${nm} (${m.p}) joins the bill as lead co-sponsor${k=="climber"?" and takes the lead role":""}. ${G.me.nm} (${G.me.p}) remains its author.`);
 // their own caucus may not like it: a loyal member is the most exposed; the roll is fixed by the bill and the member
 const hit=hn(b.id*7+m.id,31)<.12+.4*(m.loy||.5);
 if(hit){remember(m,"slight",-2,"carrying your bill cost them with their own caucus",b.id);buzz("leader",`${nm} took criticism from colleagues for carrying ${G.me.nm}’s ${b.t}.`,[m.id]);price+=` Their caucus did not like it, and ${m.nm} knows who asked.`}
 return`${nm} will carry “${b.t}” with you. ${price}`.trim()}

// ---- Move 2: your idea goes into a majority member's bill. Real minority members get the credit by amendment (Volden and Wiseman count the bills whose language
// "was substantially incorporated" into laws that others passed). The host's own vote model must accept the added provision, so nothing is free.
// the same ground: the bills share an issue area or a kind of provision
const mfGround=(a,b)=>{const ia=bx(a).iss,ib=bx(b).iss;if(ia&&ib)for(const i of ia)if(ib.has(i))return true;const ta=new Set((a.p||[]).map(p=>p.t));return(b.p||[]).some(p=>ta.has(p.t))};
// A sponsor refuses text that pulls against their own bill or their known positions, however the votes would add up. Measured provision by
// provision: a net score would let a tax cut and a tax rise cancel out and look harmless. Below MFMIN a provision only grazes an area.
const MFMIN=.15;
function mfPulls(m,P,q){const pc=p=>stat(h0(),[p]),qv=pvOf([q],pc),pos=posOf(m),own=P.map(p=>pvOf([p],pc));
 if(P.some(p=>p.t===q.t&&(p.k||p.area)===(q.k||q.area)&&Math.sign(p.d||0)*Math.sign(q.d||0)<0))return true;
 for(let a=0;a<POLN;a++){if(Math.abs(qv[a])<MFMIN)continue;
  if(own.some(v=>Math.abs(v[a])>=MFMIN&&v[a]*qv[a]<0))return true;          // the host bill moves the same area the other way
  if(!own.some(v=>v[a]*qv[a]>0&&Math.abs(v[a])>=MFMIN)&&stanceOf(pos[a])!==2&&pos[a]*qv[a]<0)return true} // new ground for the bill, and the sponsor's profile states the opposite view
 return false}
function mfHost(b,chair){const ch=b.ch;
 for(const x of G.bills.slice().sort((a,c)=>a.id-c.id)){if(x===b||x.req||x.sp.id==0||x.ch!=ch||!["committee","calendar"].includes(x.st)||x.sp.p!=chair.p)continue;
  if(x.st=="committee"&&!(x.hn||x.hd))continue; // the host bill must be moving
  const m=who(x.sp.id);if(!m||m.P||(m.out&&m.out.how))continue;const P=x.ver[ch]||x.p;if(!mfGround(b,bv(x,P)))continue;
  const v0=V(m,bv(x,P));if(v0<=0)continue;
  for(const q of b.p){if(banWhy(h0(),q)&&b.lvl!=="F"||mfPulls(m,P,q))continue;const Q=P.concat([q]),v1=V(m,bv(x,Q));if(v1<=0||v1<v0-.12)continue;const M=members(ch),y0=yesN(M,x,P),y1=yesN(M,x,Q);if(y1<Math.floor(M.length/2)+1||y1<y0-Math.ceil(M.length*.12))continue;/* the host bill must still pass, and the new text may not cost it more than an eighth of the chamber */return{x,m,q,Q,desc:D(q,h0())}}}
 return null}
function mfTick(){try{if(G.off<0||G.off>5||G.off==1||G.off==2)return;if(G.inbox.some(i=>i.st==="open"&&(i.sub==="mfold"||i.sub==="mccarry")))return;
 for(const b of G.bills){if(mOpen(b)||b.sp.id!=0||b.req||b.st!="committee"||b.ch!=b.org||b.mfo||b.mc!=null)continue;
  const C=cmte(b.ch,b.cm),chair=C&&who(C.chair);if(!chair||chair.P||chair.p==G.me.p||chairOK(chair,b,0)||!(b.hs>=1||b.age>=2))continue;
  const h=mfHost(b,chair);b.mfq=G.n.q;if(!h)continue;b.mfo=G.n.q; // a host may appear later, so a bill is looked at every quarter until it has been offered once
  post("chair",{key:"mf"+b.id,sub:"mfold",tag:"Your bill",mid:h.m.id,bill:b.id,ch:b.ch,pri:12,dl:3,host:h.x.id,
   t:`${nm2(h.m)}’s bill covers the same ground as “${b.t}”`,
   body:`${nm2(h.m)} (${h.m.p}) has a bill in the ${CHN[b.ch]} that is moving: “${h.x.t}”. The chair will not hear yours, but ${h.m.nm} would take one change from it by amendment: ${h.desc.replace(/[.]+$/,"")}. Your bill would be set aside, with no failure on your record, and the provision would ride on theirs. ${h.m.nm} gets the bill; you get your name on that provision in the law, if it passes.`,
   why:"This is how a member of the minority gets an idea into law. It costs one schedule slot and the bill itself: if theirs fails, your provision fails with it.",
   opts:[{id:"mfyes",l:`Ask ${h.m.nm} to take it (1 slot)`},{id:"mfno",l:"Keep my own bill"}]});return}}catch(e){}}
function mfAct(it,oid){const b=G.bills.find(x=>x.id==it.bill);if(oid=="mfno")return"You kept your own bill.";
 if(!b||b.st!="committee")return"The bill has moved on.";const C=cmte(b.ch,b.cm),chair=C&&who(C.chair);const h=chair?mfHost(b,chair):null;if(!h||h.x.id!=it.host)return"The other bill has moved on, and the offer has lapsed.";
 if(G.cap<1)return"Your schedule is full this quarter.";G.cap--;const x=h.x,m=h.m,ch=x.ch;
 x.ver[ch]=h.Q;x.am=(x.am||0)+1;x.cred=(x.cred||[]).concat([{by:0,t:h.desc,q:G.n.q,p:{t:h.q.t,k:h.q.k||h.q.area||null,s:Math.sign(h.q.d||0)}}]);x.cos=(x.cos||[]).filter(i=>i!==0).concat([0]);
 log(x,ch,"amend",`${G.me.nm} (${G.me.p}) amendment, accepted by the sponsor: ${h.desc}`);
 b.st="dead";b.why=`Folded into “${x.t}”: ${nm2(m)} took your provision as an amendment, so your own bill was set aside with no loss on the record.`;b.end=G.n.q;b.fold=x.id;log(b,ch,"dead",b.why);if(typeof learnFrom=="function")learnFrom(b);
 for(const i of G.inbox)if(i.st==="open"&&i.bill===b.id&&i!==it){i.st="expired";i.end=G.n.q;i.res="Your provision went into another bill."}
 remember(m,"help",5,"you brought them an amendment that made their bill stronger and asked for nothing else",x.id);
 news(`${nm2(m)} takes ${G.me.nm}’s idea into ${x.t}`,`${m.nm} (${m.p}) accepted an amendment from ${G.me.nm} (${G.me.p}): ${h.desc}`);
 return`${m.nm} took your provision into “${x.t}”. Your own bill is set aside with no loss on the record; if theirs becomes law, the law record names you.`}
// The payoff: the host bill is somebody else's, so the signing moment for the player's own bills never opens for it. This one does.
const mfKept=(c,P)=>!c.p||(P||[]).some(p=>p.t===c.p.t&&(p.k||p.area||null)===c.p.k&&Math.sign(p.d||0)===c.p.s);
function mfRow(b,P){const c=(b&&b.cred||[]).filter(x=>x.by===0&&(!P||mfKept(x,P)));return c.length?["Your idea in the law:",`${c.map(x=>x.t.replace(/[.]+$/,"")).join("; ").replace(/^./,z=>z.toUpperCase())}, added at your request by amendment. You are named as a co-sponsor.`]:null}
function mfLaw(b,P,ov){const c=(b.cred||[]).filter(x=>x.by===0);if(!c.length)return;const f=b.lvl==="F",sp=nmOf(b.sp.id),row=mfRow(b,P);
 if(!row){news(`${b.t} becomes law without your provision`,`${sp}’s bill was signed, but the provision you brought to it was taken out along the way: ${c.map(x=>x.t.replace(/[.]+$/,"")).join("; ")}.`);return}
 const rcs=(b.rc||[]).filter(r=>r.kind!="override").slice(-3);milestone("mfl"+b.id,`Your idea became law inside ${sp}’s ${b.t}`);
 moment("law"+b.id,"Your idea became law",b.t,[row,["Whose bill:",`${sp} sponsored it and gets the bill. You gave up your own to put this in it.`],["What the whole law does:",provSent(P,f)],
  rcs.length?["The vote:",rcs.map(r=>`${CHN[r.ch]} ${r.y}–${r.n}`).join("; ")+(ov?" (veto overridden)":"")+"."]:null,["What next:","It is in force like any other law. Watch the Laws tab to see what it does."]])}
function mfDead(b){const c=(b.cred||[]).filter(x=>x.by===0);if(c.length)news(`Your provision falls with ${b.t}`,`${nmOf(b.sp.id)}’s bill died, and the provision you put into it died with it: ${c.map(x=>x.t.replace(/[.]+$/,"")).join("; ")}. You can file it again as a bill of your own.`)}

// ---- Move 3: a hearing for a vote. A chair of the other party who will not hear a bill for free will sometimes hear it for a promise. Only chairs who keep accounts
// make this trade (dealers, keepers, climbers); a fighter or a crusader will not sell a hearing. The promise goes on the favors ledger (a trade deal on one of their bills, or
// an obligation, G.ob) and is enforced by the same machinery as every other promise: a broken one costs trust (promiseAudience, obBreak).
const MHKIND=new Set(["dealer","keeper","climber"]);
function mhTick(){try{if(G.off<0||G.off>5||G.off==1||G.off==2)return;if(G.inbox.some(i=>i.st==="open"&&(i.sub==="mhear"||i.sub==="mfold"||i.sub==="mccarry")))return;
 for(const b of G.bills){if(b.sp.id!=0||b.req||b.st!="committee"||b.ch!=b.org||b.mhq||b.hfv!=null)continue;
  const C=cmte(b.ch,b.cm),chair=C&&who(C.chair);if(!chair||chair.P||chair.p==G.me.p||chairOK(chair,b,0)||!(b.hs>=2||b.age>=3))continue;
  const k=typeof chType=="function"?chType(chair):"keeper";b.mhq=G.n.q;if(!MHKIND.has(k)||(k=="keeper"&&(chair.rel||0)<0))continue;
  const tb=k=="dealer"&&typeof tradeFor=="function"?tradeFor(chair):null,price=k=="climber"?"the credit: the news will name them as the chair who gave your bill its hearing":k=="keeper"?"your word to vote for their next bill":tb?`your vote on their “${tb.t}”`:"a vote on one of their bills when they call it in";
  post("chair",{key:"mh"+b.id,sub:"mhear",tag:"Your bill",mid:chair.id,bill:b.id,ch:b.ch,pri:11,dl:3,tb:tb?tb.id:null,
   t:`Chair ${chair.nm} will hear “${b.t}” for a price`,
   body:`Chair ${chair.nm} (${chair.p}) has not scheduled a hearing on your bill and is ${k=="dealer"?"a dealer":k=="keeper"?"a keeper of accounts":"a climber"}. ${chair.nm} will schedule one for ${price}. A hearing is not a vote: the committee still decides.`,
   why:"A promise goes on the ledger. Keep it and the chair remembers; break it and the chair, and the people they talk to, will say so. It costs one schedule slot to ask.",
   opts:[{id:"mhyes",l:`${k=="climber"?"Give them the credit":"Promise "+(k=="keeper"?"your word":"a vote")} (1 slot)`},{id:"mhno",l:"No deal"}]});return}}catch(e){}}
function mhAct(it,oid){const b=G.bills.find(x=>x.id==it.bill),chair=who(it.mid);if(oid=="mhno")return"You made no promise.";
 if(!b||b.st!="committee"||b.hfv!=null||!chair||chair.P)return"The bill has moved on.";if(G.cap<1)return"Your schedule is full this quarter.";G.cap--;
 const tb=it.tb!=null?G.bills.find(x=>x.id==it.tb&&!["dead","law"].includes(x.st)):null;let paid="";const ck=typeof chType=="function"?chType(chair):"keeper";
 if(ck=="climber"){b.mhc=1;pub("press",-.15,`${chair.nm} took the credit for giving your bill its hearing`);news(`${nm2(chair)} schedules ${G.me.nm}’s ${b.t}`,`Chair ${chair.nm} (${chair.p}) announced a hearing on ${G.me.nm}’s bill and took the credit for it.`);paid="They will be named as the one who gave it a hearing."}
 else if(tb){mkDeal({k:"trade",by:"me",mid:chair.id,bill:tb.id,t:`vote for ${tb.t}`,side:1});paid=`You promised your vote on “${tb.t}”.`}
 else if(typeof obMake=="function"&&obMake(chair,G.me,b,"vote"))paid=ck=="keeper"?"You gave your word: your vote on their next bill.":"You owe the chair a vote on one of their bills.";else paid="You promised a vote, and the chair will hold you to it.";
 b.hfv=chair.id;b.hfq=G.n.q;b.att=Math.max(b.att||0,.45);b.pq=G.n.q;remember(chair,"help",3,`you promised a vote in return for a hearing on “${b.t}”`,b.id);
 log(b,b.ch,"hearing",`Chair ${chair.nm} (${chair.p}) agreed to schedule a hearing in return for a promised vote.`);
 for(const i of G.inbox)if(i.st==="open"&&i.bill===b.id&&i!==it&&(i.sub==="chair"||/^c/.test(i.key||""))&&i.k==="chair"){i.st="expired";i.end=G.n.q;i.res="The chair agreed to a hearing."}
 return`Chair ${chair.nm} will hear “${b.t}”. ${paid} It is on the ledger.`}
