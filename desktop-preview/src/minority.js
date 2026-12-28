"use strict";
// Moves for a member of the minority party (docs/research/minority-moves.md).
// Real minority members do not pass bills by being nicer to the chair: they find a majority member to carry the idea, they get it amended into
// a majority member's bill, and they trade a vote for a hearing. This file holds those moves. None of them changes the odds for a bill the player
// does not act on; each one costs a schedule slot and leaves a debt or a record with the people it touches.
// It never creates people, never draws a random number (chances use hn) and never changes state while rendering. Fields it writes
// (b.mc, b.mcq, b.mca) are optional, so older saves load unchanged.

const MCOPS=new Set(["mcno","mc0","mc1","mc2","mc3","mc4","mc5"]);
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
function mcTick(){try{if(G.off<0||G.off>5||G.off==1||G.off==2||!G.bills)return;
 if(G.inbox.some(i=>i.st==="open"&&i.sub==="mccarry"))return; // one offer at a time
 for(const b of G.bills){if(b.sp.id!=0||b.req||b.st!="committee"||b.mc!=null||b.mcq||b.ch!=b.org)continue;
  const C=cmte(b.ch,b.cm),chair=C&&who(C.chair);if(!chair||chair.P||chair.p==G.me.p||chairOK(chair,b,0))continue;if(!(b.hs>=1||b.age>=2))continue;
  const c=mcCands(b,chair);b.mcq=G.n.q;if(!c.length)continue;
  const line=m=>{const k=typeof chType=="function"?chType(m):"keeper",a=MCASK[k]||MCASK.keeper;return`${nm2(m)} (${m.p}) would carry it and wants ${a.ask}.`};
  post("chair",{key:"mc"+b.id,sub:"mccarry",tag:"Your bill",mid:c[0].id,bill:b.id,ch:b.ch,pri:13,dl:3,cands:c.map(m=>m.id),
   t:`“${b.t}” needs a ${chair.p} member to carry it`,
   body:`Chair ${chair.nm} (${chair.p}) will not hear a bill from the other party, and the committee is ${chair.p}-led. A ${chair.p} member who carries it as lead co-sponsor changes how the chair and the members of that party see it; you stay the author. ${c.map(line).join(" ")}`,
   why:"Asking costs one schedule slot. The carrier gets the credit they asked for, may be criticized by their own caucus, and expects what they asked for.",
   opts:[...c.map((m,i)=>({id:"mc"+i,l:`Ask ${nm2(m)} to carry it (1 slot)`})),{id:"mcno",l:"Not now"}]})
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
 b.mc=m.id;b.cos=(b.cos||[]).filter(x=>x!==m.id).concat([m.id]);b.mca=G.n.q;
 remember(m,"help",4,`they carried your bill, “${b.t}”, though the committee chair is of their own party`,b.id);
 log(b,b.ch,"carry",`${nm} (${m.p}) became lead co-sponsor and will carry the bill with ${G.me.nm}. ${k=="climber"?"":"Nothing in the text changed."}`);
 if(!b.mcq2)news(`${nm} backs ${G.me.nm}’s ${b.t}`,`${nm} (${m.p}) joins the bill as lead co-sponsor${k=="climber"?" and takes the lead role":""}. ${G.me.nm} (${G.me.p}) remains its author.`);
 // their own caucus may not like it: a loyal member is the most exposed; the roll is fixed by the bill and the member
 const hit=hn(b.id*7+m.id,31)<.12+.4*(m.loy||.5);
 if(hit){remember(m,"slight",-2,"carrying your bill cost them with their own caucus",b.id);buzz("leader",`${nm} took criticism from colleagues for carrying ${G.me.nm}’s ${b.t}.`,[m.id]);price+=` Their caucus did not like it, and ${m.nm} knows who asked.`}
 return`${nm} will carry “${b.t}” with you. ${price}`.trim()}
