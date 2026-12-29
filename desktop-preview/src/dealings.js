"use strict";
// Dealings: the seven kinds in character.js applied to what politicians do to each other, and to what the player's own rivals, allies
// and mentor do over the years. Everything here acts on things the game already votes with: commitments on a bill (b.cmt), favors
// (G.fav, G.ob), grudges (mdMark) and dated memories (remember). No random numbers; ties and chances use hn(). See docs/research/npc-character.md.
const dlLive=(b,st)=>!!b&&!b.req&&(st?b.st==st:["committee","calendar"].includes(b.st));
const dlBv=b=>bv(b,b.ver[b.ch]||b.p);
const dlShort=(b,w)=>w.y<w.need-Math.max(2,Math.round(w.need*.12));
const dlNames=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" and "+L[L.length-1];
// ---- a colleague asks for a vote: what moves each kind. [change in willingness, the reason a reporter would give]
function dlWill(c,sp,b){const T=chType(c);
 if(T=="loyalist"){const L=chLeader(c,b.ch),s=L&&b.cmt&&b.cmt[L.id]||0;if(s<0)return[-.35,""];if(s>0)return[.3,`${L.nm} was already for it, and that settled the matter.`];return c.p==sp.p?[.1,"It was their own side asking."]:[-.15,""]}
 if(T=="dealer")return[.25,["","There was some haggling first.","The terms were settled over lunch.","It took three offers.",""][Math.floor(hn(c.id,(b.id||0)+5)*5)%5]];
 if(T=="climber"){const w=whipN(b,b.ch);return w.y>=w.need?[.2,"The count was already looking good."]:[-.15,""]}
 if(T=="crusader")return chOnCause(c,b)?[.25,`It is a bill on ${CATS[c.cat]}, and that was enough.`]:[-.1,""];
 if(T=="homebody")return chOnCause(c,b)?[.15,`It does something about ${CATS[c.cat]}, which is what people at home ask them about.`]:[-.05,""];
 if(T=="fighter")return chType(sp)=="fighter"?[.12,"One fighter knows another."]:[0,""];
 return[-.05,"They gave their word and asked for nothing else."]}
// how likely someone is to honor a favor they owe: a person of their word nearly always, a climber less so on a bill that is losing
const dlHonor=(c,b)=>{const T=chType(c);if(T=="keeper")return 1;if(T=="dealer")return .94;if(T=="climber"){const w=whipN(b,b.ch);return dlShort(b,w)?.7:.92}return .88};
// ---- the floor, once a quarter
function dlFloor(){dlFollow();dlBail()}
// Loyalists go where their leader goes. A leader counts once they have promised a vote, or when their view of a bill on the floor calendar is plain.
function dlFollow(){let n=0;for(const b of G.bills){if(n>=2)break;if(!dlLive(b)||!members(b.ch).length||!G.ld[b.ch])continue;const bb=dlBv(b);
  for(const id of [G.ld[b.ch].lead,G.ld[b.ch].min]){const L=who(id);if(!L||(b.lf||[]).includes(id))continue;
   let s=b.cmt&&b.cmt[id]||0;if(!s&&L.P)s=b.sp.id===0?1:0;else if(!s&&b.st=="calendar"){const v=V(L,bb);s=v>.5?1:v<-.5?-1:0}if(!s)continue;
   const F=members(b.ch).filter(m=>!m.P&&m.id!=id&&m.id!=b.sp.id&&m.p==L.p&&chType(m)=="loyalist"&&!(b.cmt&&b.cmt[m.id])).map(m=>({m,v:V(m,bb)})).filter(x=>x.v*s<.45&&x.v*s>-.45).sort((a,c)=>a.v*s-c.v*s||a.m.id-c.m.id).slice(0,3).map(x=>x.m);
   if(!F.length)continue;b.lf=(b.lf||[]).concat(id);n++;b.cmt=b.cmt||{};const nm=dlNames(F.map(m=>m.nm)),one=F.length==1,ln=L.P?"you":L.nm;
   for(const m of F){if(b.sp.id===0&&s>0)chGive(m,b,`${L.P?"you are their leader":`${L.nm} is with you`}`,"follow");else b.cmt[m.id]=s}
   log(b,b.ch,"whip",`${nm} followed ${ln} ${s>0?"in support":"in opposition"}.`);
   if(b.sp.id===0){if(s>0)digest(`${nm} ${one?"follows":"follow"} ${ln} and ${one?"promises":"promise"} a vote on ${b.t}.`);
    else post("sto",{key:"lf"+b.id+"_"+id,bill:b.id,mid:id,t:`${L.nm} is taking votes with them against “${b.t}”`,body:`${L.nm} is against your bill, and ${nm} ${one?"goes":"go"} where ${L.nm} goes. ${one?"That is one vote":`Those are ${F.length} votes`} you lose for as long as the leader is against you.`,why:"Some members answer to their leader first. Win the leader, or win enough of the others.",dl:2,opts:[{id:"talk",l:`Talk to ${L.nm}`},{id:"ok",l:"Noted"}],pri:2})}
   else buzz("whip",`${nm} ${one?"falls":"fall"} in line behind ${L.P?"you":nm2(L)} ${s>0?"for":"against"} “${b.t}”.`,F.map(m=>m.id).concat(id))}}}
// Climbers leave a bill that is losing, and the sponsor they leave holds it against them. If the bill is before the player, the sponsor comes asking.
function dlBail(){for(const b of G.bills){if(b.sp.id===0||!dlLive(b)||!b.cmt||!members(b.ch).length)continue;const sp=who(b.sp.id);if(!sp||sp.P)continue;const w=whipN(b,b.ch);if(!dlShort(b,w))continue;
  const F=members(b.ch).filter(m=>!m.P&&m.id!=sp.id&&b.cmt[m.id]>0&&chType(m)=="climber"&&!(b.cos||[]).includes(m.id)).sort((a,c)=>(c.amb||0)-(a.amb||0)||a.id-c.id).slice(0,2);if(!F.length)continue;
  for(const m of F){delete b.cmt[m.id];const i=(G.fav||[]).findIndex(f=>f.c==sp.id&&f.d==m.id&&f.bill==b.id);if(i>=0)G.fav.splice(i,1);mdMark(sp,m,-.3,`left their ${b.t} when the count went bad`)}
  const nm=dlNames(F.map(m=>nm2(m)));log(b,b.ch,"whip",`${dlNames(F.map(m=>m.nm))} withdrew a promised vote as the count fell short.`);
  buzz("broke",`${nm} ${F.length==1?"steps":"step"} away from ${nm2(sp)}’s “${b.t}”. The count stands at ${w.y} of the ${w.need} votes needed.`,F.map(m=>m.id).concat(sp.id));
  dlGap(b,sp,F[0],w);return}}
// What the bill of the player's would this sponsor give a vote to in return? Pure.
function dlSwapFor(sp,b){return G.bills.filter(x=>x.sp.id===0&&dlLive(x)&&x.ch==b.ch&&!(x.cmt&&x.cmt[sp.id])).map(x=>({x,v:V(sp,dlBv(x))})).filter(e=>e.v>-.6&&e.v<.6).sort((a,c)=>a.v-c.v||a.x.id-c.x.id).map(e=>e.x)[0]||null}
function dlGap(b,sp,left,w){if(G.off<0||pch()!=b.ch||sp.rel<-25||myPledge(b))return;const mine=dlSwapFor(sp,b);
 post("ask",{key:"gap"+b.id,mid:sp.id,bill:b.id,mine:mine?mine.id:0,ch:b.ch,sub:"gap",t:`${sp.nm} is losing votes and needs yours`,body:`${left.nm} walked away from ${sp.nm}’s “${b.t}” when the count fell to ${w.y} of the ${w.need} needed. ${sp.nm} (${sp.p}) will ${mine?`promise you a vote on your ${mine.t}`:"owe you a vote on a bill of yours, to be called in when you like,"} for your Yea. “${chLine(sp,"trade")}”`,why:"A sponsor who is losing pays more for a vote than one who is winning. A promise you make here is counted like any other.",dl:2,opts:[{id:"yes",l:mine?"Trade votes with them":"Promise your Yea for a favor owed"},{id:"no",l:"Stay out of it"}],pri:2})}
function dlGapAct(it,oid,m,b,done){const mine=G.bills.find(x=>x.id==it.mine);if(!m||m.P||!dlLive(b)||pch()!=b.ch){done("That bill is no longer waiting for a vote.");return}
 if(oid!="yes"){remember(m,"note",-.5,"you stayed out of it when their bill was losing votes",b.id);done(`You stayed out of it. “${chLine(m,"no")}”`);return}
 const fav=!it.mine;if(!fav&&(!dlLive(mine)||mine.ch!=b.ch||mine.cmt&&mine.cmt[m.id])){done("There is nothing of yours left to trade for.");return}
 mkDeal({k:"trade",by:"me",mid:m.id,bill:b.id,t:`vote for ${b.t}`,side:1});if(fav)mkDeal({k:"favor",by:"them",mid:m.id,t:`return the favor for your Yea on ${b.t}`});else chGive(m,mine,`you promised your Yea on their ${b.t}`,"gap");remember(m,"help",3,`you stood by their ${b.t} when others were leaving`,b.id);done(`You promised your Yea on ${b.t}, and ${m.nm} ${fav?"owes you a vote":`promised a vote on your ${mine.t}`}. “${chLine(m,"yes")}”`)}
// ---- leadership fights. base(m) is how a member would vote on views and grudges alone (above 0 = for the challenger).
// Loyalists stand by the sitting leader, someone holding a favor protects whoever owes it, people of their word punish a leader who broke theirs, and climbers wait to see who is ahead.
const dlOwes=(a,b)=>(G.fav||[]).some(f=>f.c==a.id&&f.d==b.id&&f.called==null);
function dlLean(m,L,ch){const T=chType(m);
 if(T=="loyalist")return-.3;if(T=="fighter")return.12;if(T=="keeper")return L.wb?Math.min(.3,.15*L.wb):-.05;
 if(T=="dealer")return(dlOwes(ch,m)?.35:0)-(dlOwes(L,m)?.35:0);return 0}
function dlTally(M,L,ch,base){const R=M.filter(m=>!m.P&&m.id!=L.id&&m.id!=ch.id),late=[],sup=[],inc=[];
 for(const m of R){if(chType(m)=="climber"){late.push(m);continue}(base(m)+dlLean(m,L,ch)>0?sup:inc).push(m)}
 const lead=sup.length-inc.length,push=lead>0?.35:lead<0?-.35:0;for(const m of late)(base(m)+push>0?sup:inc).push(m);
 return{y:sup.length+1,n:inc.length+1,sup,inc,late,lead}}
// the contest in the player's own caucus: friends who said they would follow the player do so
function dlContest(s,stance){const c=s.ch,ld=G.ld[c],L=who(s.lid),ch=who(s.mid);if(!ld||!L||!ch)return null;const M=members(c).filter(m=>m.p==ld.maj);
 return dlTally(M,L,ch,m=>m.rel>=15&&(stance=="chal"||stance=="inc")?(stance=="chal"?2:-2):Math.abs(m.ideo-L.ideo)-Math.abs(m.ideo-ch.ideo)+(ch.amb-L.amb)*.15)}
function dlFightH(s){const r=dlContest(s,""),L=who(s.lid),ch=who(s.mid);if(!r)return"";const loy=r.inc.filter(m=>chType(m)=="loyalist").length,hold=r.inc.concat(r.sup).filter(m=>chType(m)=="dealer"&&(dlOwes(L,m)||dlOwes(ch,m)));
 return[loy?`${loy} member${loy==1?"":"s"} who put${loy==1?"s":""} the party first ${loy==1?"is":"are"} standing by ${L.nm}.`:"",hold.length?`${dlNames(hold.slice(0,2).map(m=>m.nm))} will protect whichever of the two owes them a favor.`:"",r.late.length?`${r.late.length} ${r.late.length==1?"is":"are"} waiting to see who is ahead.`:""].filter(Boolean).join(" ")}
function dlCount(s){const r=dlContest(s,""),L=who(s.lid),ch=who(s.mid);if(!r)return"";const a=dlContest(s,"inc"),b=dlContest(s,"chal");
 return`Your count, if you stay out: ${L.nm} ${r.n}, ${ch.nm} ${r.y}. With you and your friends behind ${L.nm}: ${a.n} to ${a.y}. Behind ${ch.nm}: ${b.y} to ${b.n}.`}
// ---- the reason, in their own words: the strongest living memory of something the player did (never something they did themselves)
function dlCause(m,pos,n=0){const L=(m.mem||[]).filter(e=>e.t&&!["note","met","end","old"].includes(e.k)&&(pos?wt(e)>.7:wt(e)<-.7)).filter(e=>/^(you|your|backed)\b/.test(e.t)).sort((a,b)=>Math.abs(wt(b))-Math.abs(wt(a)));return L[n%Math.min(3,L.length||1)]||null} // n: how often they have already told the player something, so the same story is not told twice running
const dlCap=t=>t.replace(/^./,c=>c.toUpperCase());
const DLWHY={keeper:[t=>`${t}. I said I would remember that.`,t=>`${t}. I do not forget that kind of thing.`],dealer:[t=>`${t}. Now we’re even.`,t=>`${t}. That bill just came due.`],fighter:[t=>`${t}. That’s who I want next to me.`,t=>`${t}. You had this coming.`],loyalist:[t=>`${t}. Our side looks after its friends.`,t=>`${t}. People on my side talk about that.`],
 climber:[t=>`${t}. It was good for both of us.`,t=>`${t}. I had to explain that on television.`],crusader:[t=>`${t}. You were there when it counted.`,t=>`${t}. I came here to stop that.`],homebody:[t=>`${t}. Folks at home still bring it up.`,t=>`${t}. I haven’t felt right about it since.`]};
function dlSays(m,pos,n=0){const e=dlCause(m,pos,n);if(!e)return"";const T=chType(m),t=chFirst(e.t),L=[DLWHY[T][pos?0:1](dlCap(t)),...VXWHY[T][pos?0:1].map(x=>vxFill(x,t))];return L[(Math.floor(hn(m.id||0,5)*L.length)+n+Math.floor(G.n.q/2))%L.length]}
// A friend here is someone with a warm memory of the player: ordinary working friendships settle around 10 to 20 points, and few ever pass 30.
// ---- after a roll call on the player's bill: the member whose history with the player decided their own vote says so. rows are taken before the vote is remembered.
function dlHistory(M,b){if(b.sp.id!==0)return[];const bb=dlBv(b),up=[],dn=[];
 for(const m of M){if(m.P||m.v>1||Math.abs(m.rel||0)<3)continue;const h=.005*m.rel+(m.rel>0&&b.cmt&&b.cmt[m.id]>0?1.6:0),v=V(m,bb);if(m.v===1&&h>0&&v-h<=0){const t=dlSays(m,1);if(t)up.push([m,t])}else if(m.v===0&&h<0&&v-h>0){const t=dlSays(m,0);if(t)dn.push([m,t])}}
 const top=(L,s)=>L.sort((a,c)=>s*(c[0].rel-a[0].rel)||a[0].id-c[0].id)[0];return[top(up,1),top(dn,-1)].filter(Boolean)}
function dlHistoryTell(R,b){for(const[m,t]of R){const y=m.v===1;digest(`${m.nm} voted ${y?"Yea":"Nay"} on ${b.t} because of you. “${t}”`);log(b,b.ch,"vote",`${m.nm} (${m.p}), on voting ${y?"Yea":"Nay"}: “${t}”`)}}
// ---- the player's own people. At most one ally and one rival act in a quarter, each does so about once a year, and always in the way of their kind.
const dlDue=(m,n)=>G.n.q-(m.da==null?-99:m.da)>=n;
const dlAllies=()=>{const mt=wrS().mt,M=members(pch()).filter(m=>!m.P&&!m.rv&&(m.rel>=9&&dlCause(m,1)||mt&&mt.id==m.id));return M.sort((a,b)=>(mt&&mt.id==b.id)-(mt&&mt.id==a.id)||b.rel-a.rel||a.id-b.id).slice(0,5)};
const dlRivals=()=>members(pch()).filter(m=>!m.P&&(m.rv&&m.rel<0||m.rel<=-12||m.rel<=-6&&dlCause(m,0))).sort((a,b)=>a.rel-b.rel||a.id-b.id).slice(0,3);
const dlUndecided=(b,f,lo=-.45,hi=.2)=>{const bb=dlBv(b);return members(b.ch).filter(m=>!m.P&&!(b.cmt&&b.cmt[m.id])&&(!f||f(m))).map(m=>({m,v:V(m,bb)})).filter(x=>x.v>lo&&x.v<hi).sort((a,c)=>c.v-a.v||a.m.id-c.m.id).map(x=>x.m)[0]||null};
const dlMine=()=>G.bills.filter(b=>b.sp.id===0&&dlLive(b)&&b.ch==pch()).sort((a,b)=>(b.st=="calendar")-(a.st=="calendar")||a.id-b.id);
function dlPeople(){if(G.off<0||!pch()||!G.ld[pch()])return;for(const m of dlAllies())if(dlDue(m,4)&&dlAlly(m)){m.da=G.n.q;break}
 if(!(typeof sxOpen=="function"&&sxOpen().some(s=>s.k=="rvl")))for(const m of dlRivals())if(dlDue(m,4)&&dlRival(m)){m.da=G.n.q;break}}
function dlTell(m,b,t,pos,body,why){const s=dlSays(m,pos,m.dn||0)||(pos?chVoice(m,"thx",G.n.q):"");m.dn=(m.dn||0)+1;
 post("sto",{key:(pos?"al":"rl")+m.id+"_"+G.n.q,mid:m.id,...(b?{bill:b.id}:{}),t,body:`${body}${s?` ${m.nm}: “${s}”`:""}`,why,dl:2,opts:[...(b?[{id:"go",l:"Open the bill"}]:[]),{id:"ok",l:"Noted"}],pri:pos?1:2})}
function dlAlly(m){const b=dlMine().find(x=>dlUndecided(x)||Object.values(x.cmt||{}).includes(-1));if(!b)return false;const T=chType(m),win=(x,how,body)=>{chGive(x,b,how,"ally");log(b,b.ch,"whip",body);dlTell(m,b,`${m.nm} brought you a vote on “${b.t}”`,1,body,"An ally helps in their own way, and only for as long as they have a reason to.");return true};
 if(m.id==b.sp.id)return false;let x;const alt=L=>L[(m.dn||0)%L.length]; // the second and third time an ally helps, it is told as a second and a third time
 if(T=="keeper"){if(credOf().c<.5)return false;x=dlUndecided(b);return!!x&&win(x,`${m.nm} vouched for your word`,alt([`${m.nm} told ${x.nm} that your word is good. ${x.nm} took it and promised a vote on ${b.t}.`,`${x.nm} asked around about you, and asked ${m.nm} first. The answer was one sentence long, and it got you a vote on ${b.t}.`,`${m.nm} offered ${x.nm} their own word beside yours. That settled it, and ${x.nm} is promised to ${b.t}.`]))}
 if(T=="dealer"){x=dlUndecided(b);if(!x||(G.ob||[]).some(o=>o.cr==m.id&&o.db===0&&o.st=="open")||!obMake(m,G.me,b,"vote"))return false;return win(x,`${m.nm} arranged it`,alt([`${m.nm} spent a favor of their own to get you ${x.nm}’s vote on ${b.t}. Nobody works for nothing: you now owe ${m.nm} one.`,`${m.nm} has been trading again. ${x.nm} has promised you a vote on ${b.t}, and ${m.nm} has what they wanted, which is you in their debt again.`,`${x.nm} owed ${m.nm} from years back. ${m.nm} called it in for ${b.t} and moved the debt to your name.`]))}
 if(T=="fighter"){x=members(b.ch).filter(z=>!z.P&&!z.rv&&b.cmt&&b.cmt[z.id]===-1).map(z=>[V(z,dlBv(b)),z]).sort((a,c)=>c[0]-a[0]||a[1].id-c[1].id).map(z=>z[1])[0];if(!x)return false;delete b.cmt[x.id];const say=t=>t.replace(/%n/g,()=>m.nm).replace(/%x/g,()=>x.nm).replace(/%b/g,()=>b.t),t=say(vxTurn(m,"brawl",VXBRAWL));log(b,b.ch,"whip",t);dlTell(m,b,say(alt(VXBRAWLT)),1,t,"The vote is not yours yet, but it is no longer promised against you.");return true}
 if(T=="loyalist"){x=dlUndecided(b,z=>z.p==m.p&&z.p==G.me.p);return!!x&&win(x,`${m.nm} asked them as a matter of party`,alt([`${m.nm} made your ${b.t} a matter of party in the caucus room, and ${x.nm} promised a vote.`,`${m.nm} sat down next to ${x.nm} at the caucus lunch and did not get up until ${b.t} had another vote.`,`${m.nm} read out the names of everyone in the party who was already for ${b.t}, and then looked at ${x.nm}. That was enough.`]))}
 if(T=="climber"){const w=whipN(b,b.ch);if(dlShort(b,w))return false;x=dlUndecided(b);return!!x&&win(x,`${m.nm} put it in the news`,alt([`${m.nm} went on television for ${b.t}, with their own name first. ${x.nm} saw it and wants to be on the same side.`,`${m.nm} held a press conference about ${b.t} and left an empty chair beside them. ${x.nm} was sitting in it by the second question.`,`${m.nm} told a reporter that ${b.t} is going to pass. ${x.nm} read that, and would rather be early than late.`]))}
 if(T=="crusader"){if(!chOnCause(m,b))return false;x=dlUndecided(b,null,-.6,.2);return!!x&&win(x,`${m.nm} talked to them about ${CATS[m.cat]}`,alt([`${m.nm} spent an evening with ${x.nm} on what ${CATS[m.cat]} means to the people waiting for it. ${x.nm} promised a vote on ${b.t}.`,`${m.nm} drove ${x.nm} out to meet some of the people ${b.t} is for. They came back late, and ${x.nm} is promised to it.`,`${m.nm} left a stack of letters about ${CATS[m.cat]} on ${x.nm}’s desk. ${x.nm} read them all and promised a vote on ${b.t}.`]))}
 x=dlUndecided(b);return!!x&&win(x,`people at home asked them to`,alt([`${m.nm} knows people in ${x.nm}’s district. They called, politely and often, and ${x.nm} promised a vote on ${b.t}.`,`${m.nm} had ${x.nm} over for supper. ${b.t} came up around the pie, and ${x.nm} promised a vote.`,`${m.nm} and ${x.nm} share a road home. Somewhere along it ${x.nm} came around on ${b.t}.`]))}
function dlRival(r){const T=chType(r),B=dlMine(),b=B[0],me=G.me,W=t=>{dlTell(r,b&&dlLive(b)?b:null,`${r.nm} moved against you`,0,t,"A rival works in their own way. The grievance is the thing to settle; the attacks stop when the relationship recovers.");return true};
 const spread=(L,t,body)=>{if(!L.length)return false;for(const x of L)remember(x,"slight",-1.2,t,0);return W(body.replace("%",dlNames(L.map(x=>x.nm))))},near=f=>members(pch()).filter(x=>!x.P&&x.id!=r.id&&x.rel>-20&&f(x)).sort((a,c)=>hn(a.id,G.n.q)-hn(c.id,G.n.q)||a.id-c.id).slice(0,3);
 const oppose=how=>{const x=b&&dlUndecided(b,z=>z.id!=r.id,-.3,.3);if(!x)return false;b.cmt=b.cmt||{};b.cmt[x.id]=-1;log(b,b.ch,"whip",`${r.nm} won ${x.nm}’s promise to oppose the bill.`);return W(how(x))};
 if(T=="keeper"){const d=(G.dl||[]).filter(z=>z.by=="me"&&z.st=="broken").sort((a,c)=>c.end-a.end)[0];if(d)return spread(near(()=>true),`${r.nm} showed them a promise you broke`,`${r.nm} carries a list of promises you have broken. “${dlCap(chWhy(d.t))}” is on it, and % have now read it.`);return oppose(x=>`${r.nm} sat down with ${x.nm} and went through your ${b.t} line by line. ${x.nm} has promised to oppose it.`)}
 if(T=="dealer"){for(const y of B)for(const d of G.dl){if(d.st!="open"||d.by!="them"||d.k!="vote"||d.bill!=y.id||d.wv||!(y.cmt&&y.cmt[d.mid]>0))continue;const x=who(d.mid);if(!x||x.P||x.id==r.id||x.rel>=30||chType(x)=="keeper"||G.inbox.some(i=>i.sub=="waver"&&i.st=="open"))continue;
   const s=dlSays(r,0);d.wv=1;chWarn(x,y,d,{t:`${r.nm} has offered them a better deal`,say:`${r.nm} came to see me, and it was a good offer. I thought you should hear it from me first.`,fix:"Match it: owe them a favor",owe:1},`${r.nm} is not hiding it.${s?` “${s}”`:""}`);return true}
  return oppose(x=>`${r.nm} paid for ${x.nm}’s vote against your ${b.t} with a favor of their own.`)}
 if(T=="loyalist"){const L=chLeader(r,pch());if(!L||L.P||L.id==r.id)return oppose(x=>`${r.nm} reminded ${x.nm} which side they are on. ${x.nm} has promised to oppose your ${b.t}.`);remember(L,"slight",-2.5,`${r.nm} told them you cannot be trusted`,0);return W(`${r.nm} went to ${L.nm} about you. ${L.nm} listened.`)}
 if(T=="crusader")return spread(near(x=>x.cat==r.cat),`${r.nm} told them you are no friend of their cause`,`${r.nm} has been telling everyone who works on ${CATS[r.cat]} that you are not one of them. % heard it.`)||oppose(x=>`${r.nm} told ${x.nm} that your ${b.t} is wrong, not merely mistaken. ${x.nm} has promised to oppose it.`);
 const law=(G.done||[]).find(z=>z.sp.id===0&&z.st=="law"&&G.n.q-(z.qn??-99)<8);
 if(T=="climber"){pub("press",-.4,`${r.nm} ${law?`took credit for your ${law.t}`:"used you to get on television"}`);const t=law?`${r.nm} is on television explaining how they made ${law.t} happen. You wrote it.`:`${r.nm} has found that attacking you gets them on the evening news, and they were on it again this week.`;news(law?`${r.nm} claims credit for ${law.t}`:`${r.nm} turns on ${me.nm}`,t,undefined,r);return W(t)}
 if(T=="fighter"){pub("press",-.4,`${r.nm} went after you on the floor`);news(`${r.nm} goes after ${me.nm} on the floor`,`${r.nm} (${r.p}) named ${me.nm} in a floor speech and took no questions afterward.`,undefined,r);return W(`${r.nm} went after you by name on the floor and did not lower their voice.`)}
 pub("press",-.4,`${r.nm} held a meeting about you in your district`);return W(`${r.nm} held a meeting in a church hall in your district. They were sad about you, not angry, and people listened.`)}
// ---- a mentor knows their own kind: each meeting points out one colleague who deals the way they do. Called by mtMeet().
const DLMT={keeper:"%s is like me. Give your word, keep it, and never offer a trade.",dealer:"%s will always make a deal. Owe them one, and pay it back before they ask twice.",fighter:"Don’t dance around %s. Ask straight out, and don’t touch the text afterward.",loyalist:"Don’t waste time on %s. Go to the leader, and %s comes along for free.",climber:"%s wants to be seen. Bring a microphone, and make sure you’re winning.",crusader:"%s cares about %c. Talk about anything else and you’ve lost the room.",homebody:"%s only wants something to take home. Make it %c."};
function dlTip(mt){const ch=pch();if(!ch)return"";const T=chType(mt),b=dlMine()[0],bb=b&&dlBv(b),x=members(ch).filter(m=>!m.P&&m.id!=mt.id&&!chKnown(m)&&chType(m)==T).map(m=>({m,s:bb?Math.abs(V(m,bb)):hn(m.id,3)})).sort((a,c)=>a.s-c.s||a.m.id-c.m.id).map(e=>e.m)[0];
 if(!x)return"";x.tip=1;if(!x.chr)x.chr=T;const n=(mt.tn||0)+1;mt.tn=n;if(n>3)return` ${n%2?`They also told you about ${x.nm}, who deals the way they do.`:`They had a word to say about ${x.nm}: another of their own kind.`}`;return` ${mt.nm}: “${vxTurn(mt,"tip",[DLMT[T],...VXTIP2[T]]).replace(/%s/g,x.nm).replace("%c",CATS[x.cat]||"the people at home")}”`}
// ---- the first two years: every other quarter two colleagues of kinds the player has not met want the same lunch hour, one from each side of the aisle where there is one.
// No label is shown; they simply talk the way they talk. Whoever is left out notices a little.
function dlHello(){const me=G.me,here=id=>members(pch()).some(m=>m.id==id);for(const it of G.inbox||[])if(it.k=="ask"&&it.sub=="hello"&&it.st=="open"&&(!pch()||!here(it.mid)||it.m2&&!here(it.m2)))it.st="expired"; // a visit lapses when either of them has left the chamber
 if(G.off<0||!pch()||(me.fy||[]).length>=7||(G.yrs||0)>2.1||(me.yrs||0)>2.1||me.fq!=null&&G.n.q-me.fq<2)return;const F=me.fy=me.fy||[],seen=new Set(F),M=members(pch()).filter(m=>!m.P&&!m.rv);for(const m of M)if(m.chk)seen.add(chType(m));
 const L=M.filter(m=>!m.chk&&!seen.has(chType(m))).sort((a,c)=>(c.p==me.p)-(a.p==me.p)||hn(a.id,G.n.q+61)-hn(c.id,G.n.q+61)||a.id-c.id),x=L[0],Y=x?L.filter(m=>chType(m)!=chType(x)):[],y=Y.find(m=>m.p!=x.p&&m.cat!=x.cat)||Y.find(m=>m.p!=x.p)||Y[0];if(!x)return;
 let jb="";const say=m=>{F.push(chType(m));const hi=vxHi(m),job=jb?"":(jb=vxJob(m));return`${m.nm} (${m.p}${jobSay(m)?`, ${jobSay(m)}`:""}) ${VXCALL[(F.length-1+Math.floor(hn(G.pws||1,61)*VXCALL.length))%VXCALL.length]} “${hi}”${job?` On the way out they talk about the job they had before politics: “${job}”`:""}`};
 if(!y){F.push(chType(x));digest(`${x.nm} (${x.p}) stopped by to say hello.`);return}
 me.fq=G.n.q;const o=m=>({l:`Take ${m.nm} to lunch`,pick:{mid:m.id,role:jobSay(m)?dlCap(jobSay(m)):"",want:CATS[m.cat]||"the people at home",wantL:"Cares about"}});
 post("ask",{key:"hi"+x.id,mid:x.id,m2:y.id,sub:"hello",t:"Two colleagues, one lunch hour",body:`${say(x)} ${say(y)} Both have the same hour free this week, and you have one lunch.`,why:"People here want different things for the same vote. Over lunch you learn what one of them wants. The other hears where you ate.",dl:2,opts:[{id:"yes",...o(x)},{id:"two",...o(y)},{id:"no",l:"Eat at your desk"}],pri:1})}
function dlLunch(m){const c=(G.cm&&G.cm[pch()]||[]).find(c=>c.mem.includes(m.id)&&G.bills.some(b=>b.sp.id===0&&!b.req&&b.st==="committee"&&b.com===c.k));return`Learn what ${m.nm} wants for a vote.${c?` They sit on the committee that has your bill.`:""}`}
function dlHelloAct(it,oid,m,b,done){const o=it.m2?who(it.m2):null;if(oid=="two"){const t=m;m=o;it.lo=t&&t.id}else it.lo=o&&o.id;if(!m||m.P){done("They have left the chamber.");return}
 if(oid=="no"){done(o?"You ate at your desk. They had lunch with each other.":"You will catch them another time.");return}
 m.chk=(m.chk||0)+1;if(!m.chr)m.chr=chType(m);remember(m,"met",1.5,"you made time for them when you were new",0);const l=who(it.lo);if(l&&l!==m&&!l.P)remember(l,"slight",-1,`you had lunch with ${m.nm} instead`,0);done(`You sat down with ${m.nm}. “${chHint(m)}”`)}
