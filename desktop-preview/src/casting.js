"use strict";
// Casting (docs/research/portrait-casting.md). The painted library is a cast of actors, not a roll call: a person gets a painting when they enter the player's
// story, keeps it for as long as they matter, and the painting can come back years later as somebody else. Everyone else is a directory nameplate.
// Rules (tests/casting.test.js):
//  1. Known people (castKnown) get a face from the free pool; no two known people share one. Pinned people (leaders, chairs, rivals, allies, mentors, nominees,
//     justices, governors, presidents, agency heads) keep their face for life, even after they leave office.
//  2. A face returns to the pool when its holder has been out of the story for 16 quarters and is not pinned. It may go to somebody new only after 60 quarters
//     (15 years) and then only at a different age stage. The holder's own old face is offered back first if they return.
//  3. Allocation runs only at the same explicit points as pid75Sync (new game, quarter, load, filing, import); rendering only reads. No rnd(), no people created.
//  4. Saves from before casting (G.pf75 present, no G.cast) are adopted: every known person keeps the face already shown, every other person keeps theirs
//     until a newly cast person needs it. Then that face is withdrawn and the holder shows a nameplate. Nothing else moves.
//  5. State is G.cast only: {v,lg,f:{id:face},pin:{id:1},seen:{id:q},rel:{face:[q,band]},old:{id:face}}. G.cast is optional in saves (no SAVE_VER change).
const CAST={LEAVE:16,FILL:4,GAP:60,FILL_GAP:8,RESERVE:40,HOME_MAX:160,quiet:0,rank:new Map()};
const castOn=()=>typeof p75On=="function"&&p75On()&&typeof G!="undefined"&&!!G&&!!G.cast&&G.cast.v===1;
const castMax=(a,b)=>a>b?a:b;
function castHold(){const C=G.cast;if(C._k===C.f&&C._n===Object.keys(C.f).length&&C._h)return C._h;const h=new Map();for(const id of Object.keys(C.f).map(Number).sort((a,b)=>a-b))if(!h.has(C.f[id]))h.set(C.f[id],id);
 Object.defineProperty(C,"_h",{value:h,enumerable:false,configurable:true,writable:true});Object.defineProperty(C,"_k",{value:C.f,enumerable:false,configurable:true,writable:true});Object.defineProperty(C,"_n",{value:Object.keys(C.f).length,enumerable:false,configurable:true,writable:true});return h}
// Everyone who belongs to the player's story right now. Pure read. tier "pin" = permanent, "act" = dealt with (while active), "fill" = only seated in the player's own chamber (cast from spare capacity).
// A routine roll-call vote or a note is not a relationship; a favor, a slight, a betrayal, an agreement or any strong memory is.
const castSig=e=>e&&!(e.k==="vote"||e.k==="note"||e.k==="met")||Math.abs(e.w||0)>=10;
function castRecent(m,q){for(const e of m.mem||[])if(castSig(e)&&q-e.q<=CAST.LEAVE)return true;return false}
function castKnown(){const K=new Map(),q=G.n.q;CAST.rank=new Map();const rk={fill:0,act:1,pin:2},put=(id,t)=>{if(typeof id!=="number"||!(id>0))return;if(!K.has(id)||rk[t]>rk[K.get(id)])K.set(id,t)};
 for(const id of pfProminent())put(id,"pin");
 const mine=(typeof pch=="function"?pch():null)||"SH",cms=(G.cm&&G.cm[mine])||[],home=G.home,myCm=new Set();for(const c of cms)if((c.mem||[]).includes(0))for(const id of c.mem)myCm.add(id);
 for(const c of cms)put(c.chair,"act");
 try{const A=typeof wrS=="function"?wrS():null;if(A&&A.mt)put(A.mt.id,"pin")}catch(e){}
 const C=G.camp;if(C&&!C.dead){for(const m of [C.nom&&C.nom.D,C.nom&&C.nom.R,C.ind])if(m&&!m.P)put(m.id,"pin");if(C.seat&&!C.seat.P)put(C.seat.id,"act");for(const m of [...((C.hop&&C.hop.D)||[]),...((C.hop&&C.hop.R)||[])])if(m&&!m.P){put(m.id,"fill");if(!CAST.rank.has(m.id))CAST.rank.set(m.id,1)}}
 for(const s of ((G.sx&&G.sx.st)||[]))if(s.open)for(const c of Object.values(s.cast||{}))if(c&&c.k==="p")put(c.id,"act");
 for(const ch of CHALL){const M=members(ch),big=M.length>CAST.HOME_MAX;
  for(const m of M){if(m.P)continue;
   if(m.rv||m.bt>0||Math.abs(relPeek(m))>=40)put(m.id,"pin");
   else{if(castRecent(m,q))put(m.id,"act");
    else if(G.off>=0&&pch()){const r=ch===mine?castNear(m,mine,home,myCm,big):FEDQ(ch)&&FEDQ(mine)&&m.st===home?0:null;if(r!=null){put(m.id,"fill");const o=CAST.rank.get(m.id);if(o==null||r<o)CAST.rank.set(m.id,r)}}}}}
 for(const m of Object.values(G.pool||{})){if(!m||m.P)continue;if(m.rv||m.bt>0||Math.abs(relPeek(m))>=40)put(m.id,"pin");else{if(castRecent(m,q))put(m.id,"act")}}
 return K}
// Who the player is likely to deal with next, in fixed order: home delegation (0), own committees (1), own party caucus in a big chamber (2), everyone in a small chamber (3).
function castNear(m,mine,home,myCm,big){if(FEDQ(mine)&&m.st===home)return 0;if(myCm.has(m.id))return 1;if(!big)return 3;return m.p===G.me.p?2:null}
function castLegacyFace(id){const S=G.pf75;if(!S||S.v!==1)return null;const c=p75Face(S,G.pf||{},id),f=(c&&c.f)||(S.r&&S.r[id]);return p75Valid(f)?f:null}
function castFaceOf(id){const C=G.cast;if(C.f[id]!=null)return C.f[id];if(!C.lg)return null;const f=castLegacyFace(id);if(!f)return null;const h=castHold().get(f);return h!=null&&h!==id?null:f}
function castPlayerFace(){return typeof pid75Player=="function"?pid75Player():null}
function castPick(m,hold,legN,q){const a=lookOf(m),id=m.id,C=G.cast,pe=castPlayerFace(),band=pfBandOf(ageFor(m)),ix=pfIdx();
 const gate=e=>{const r=C.rel[e.i];return!r||String(r[3])===String(id)||q-r[0]>=(r[2]==null?CAST.GAP:r[2])};
 const prev=C.old[id];if(prev&&ix.has(prev)&&!hold.has(prev)&&prev!==pe&&gate({i:prev})&&pfCompatible(a,ix.get(prev)))return prev;
 const bandPen=e=>{const r=C.rel[e.i];return r&&Math.abs(r[1]-band)<2?12:0};
 const score=e=>pfCost(a,e)+pfHash(id,e.i)*.9+(legN.get(e.i)||0)*2.5+bandPen(e);
 let L=PFL.filter(e=>e.i!==pe&&!hold.has(e.i)&&gate(e)&&pfCompatible(a,e)).map(e=>({e,c:score(e)}));
 if(!L.length){ // widen skin tone before giving up; never share, never break the cooldown
  L=PFL.filter(e=>e.i!==pe&&!hold.has(e.i)&&gate(e)&&e.g===(a.g==null?0:a.g)).map(e=>({e,c:score(e)+40}))}
 if(!L.length)return null;
 L.sort((x,y)=>x.c-y.c||(x.e.i<y.e.i?-1:1));const top=L[0].c;let n=1;while(n<L.length&&n<6&&L[n].c<=top+2.5)n++;return L[Math.floor(pfHash(id,"pick")*n)].e.i}
function castFresh(lg){return{v:1,lg:lg?1:0,f:{},pin:{},met:{},seen:{},rel:{},old:{}}}
function castAdopt(){const C=G.cast,K=castKnown();for(const [id,t] of K){const f=castLegacyFace(id);if(f&&C.f[id]==null){C.f[id]=f;C.seen[id]=G.n.q;if(t==="pin")C.pin[id]=1;if(t!=="fill")C.met[id]=1}}}
function castSync(why){const C=G.cast,q=G.n.q,K=castKnown(),ix=pfIdx();
 for(const [id,t] of K){C.seen[id]=q;if(t==="pin")C.pin[id]=1;if(t!=="fill")C.met[id]=1}
 // release: out of the story for a while, not permanent
 for(const k of Object.keys(C.f)){const id=+k;if(C.pin[id]||K.has(id))continue;if(q-(C.seen[id]==null?q:C.seen[id])<(C.met[id]?CAST.LEAVE:CAST.FILL))continue;
  const f=C.f[id],m=who(id);C.rel[f]=[q,m?pfBandOf(ageFor(m)):0,C.met[id]?CAST.GAP:CAST.FILL_GAP,id];C.old[id]=f;delete C.f[id]}
 let hold=castHold(),legN=new Map();
 if(C.lg){const S=G.pf75||{m:{}};for(const [id,f] of [...Object.entries(S.m||{}),...Object.entries(S.o||{}),...Object.entries(S.r||{})]){if(p75Valid(f)&&C.f[id]==null)legN.set(f,(legN.get(f)||0)+1)}}
 const order=[...K].filter(([id])=>C.f[id]==null).sort((a,b)=>({pin:0,act:1,fill:2}[a[1]])-({pin:0,act:1,fill:2}[b[1]])||(a[1]==='fill'?(CAST.rank.get(a[0])||0)-(CAST.rank.get(b[0])||0):0)||a[0]-b[0]);
 for(const [id,t] of order){const m=who(id);if(!m||m.P)continue;if(t==="fill"&&castAvail()<CAST.RESERVE)break;const f=castPick(m,hold,legN,q);if(f){C.f[id]=f;hold=castHold()}}
 for(const f of Object.keys(C.rel))if(q-C.rel[f][0]>CAST.GAP*2)delete C.rel[f];
 return castStats()}
function castAvail(){const C=G.cast,held=new Set(Object.values(C.f)),pe=castPlayerFace();let cool=0;for(const f of Object.keys(C.rel))if(!held.has(f)&&f!==pe&&G.n.q-C.rel[f][0]<(C.rel[f][2]==null?CAST.GAP:C.rel[f][2]))cool++;return PFL.length-held.size-cool-(pe&&!held.has(pe)?1:0)}
function castStats(){const C=G.cast,R=pid75Roster(),K=castKnown(),by=new Map();let painted=0,known=0,kPainted=0,fill=0,fillPainted=0;
 for(const [,id,m] of R){const f=castFaceOf(id);if(f){painted++;by.set(f,(by.get(f)||0)+1)}}
 const kb=new Map();for(const [id,t] of K){const f=castFaceOf(id);if(t==='fill'){fill++;if(f)fillPainted++}else{known++;if(f)kPainted++}if(f)kb.set(f,(kb.get(f)||0)+1)}
 let shared=0;for(const n of by.values())if(n>1)shared+=n;let ks=0;for(const n of kb.values())if(n>1)ks+=n;
 return{roster:R.length,painted,gaps:R.length-painted,distinct:by.size,sharedPeople:shared,sharedGroups:[...by.values()].filter(n=>n>1).length,library:PFL.length,reused:0,migrated:0,gapIds:[],
  avail:castAvail(),known,knownPainted:kPainted,knownGaps:known-kPainted,seated:fill,seatedPainted:fillPainted,knownShared:ks,pinned:Object.keys(C.pin).length,released:Object.keys(C.rel).length,free:PFL.length-new Set(Object.values(C.f)).size,legacy:C.lg}}
const _castSync=pid75Sync,_castRoster=pid75Roster,_castStats=pid75Stats,_castPick=pfPick,_castSvg=portraitSvg;
pid75Roster=function(){return CAST.quiet?[]:_castRoster.apply(this,arguments)};
pid75Sync=function(why){
 if(!p75On()||!PFL.length||typeof G=="undefined"||!G||!G.me||!G.n)return _castSync.apply(this,arguments);
 if(!G.cast||G.cast.v!==1){G.cast=castFresh(!!(G.pf75&&G.pf75.v===1&&G.pf75.init));if(G.cast.lg)castAdopt()}
 let r;
 if(G.cast.lg)r=_castSync.apply(this,arguments);
 else{CAST.quiet=1;try{r=_castSync.apply(this,arguments)}finally{CAST.quiet=0}}
 const s=castSync(why);return G.cast.lg?r:s};
pid75Stats=function(){return castOn()&&!G.cast.lg?castStats():_castStats.apply(this,arguments)};
pfPick=function(m){if(!castOn()||!m||m.P)return _castPick(m);const id=m.id;if(typeof id!=="number"||!(id>0))return null;const f=castFaceOf(id);return f&&pfIdx().has(f)?pfIdx().get(f):null};
pfPick.memo=_castPick.memo;
// Directory nameplate: initials, party, seat. Used wherever nobody has been cast yet. Escaped, no image, no allocation.
function castSeat(m){for(const ch of CHALL){if(members(ch).includes(m)){const d=m.dist,st=m.st||G.home||"";return ch==="USS"?["U.S. Senate",st]:ch==="USH"?["U.S. House",st+(d?"-"+d:"")]:ch==="SS"?["State Senate",st+(d?" SD "+d:"")]:["State House",st+(d?" HD "+d:"")]}}return[(G.pool&&G.pool[m.id])?"Former":"",m.st||""]}
const CAST_PARTY={D:"Dem",R:"Rep",I:"Ind"};
function castPlate(m,sz,cls){const s=Math.max(16,Math.min(1024,Number(sz)||64)),h=Math.round(s*1.2),nm=String(m.nm||"").replace(/<[^>]*>/g,""),w=nm.split(/\s+/).filter(Boolean),
 ini=((w[0]||"?")[0]+(w.length>1?w[w.length-1][0]:"")).toUpperCase(),p=m.p==="D"||m.p==="R"?m.p:"I",seat=s>=40?castSeat(m):["",""];
 return`<span class="pt pf-plate pf-plate-${p}${s<36?" pf-plate-xs":""} ${esc(cls||"")}" role="img" aria-label="${esc(nm+", "+(CAST_PARTY[p])+(seat[0]?", "+seat[0]:"")+(seat[1]?" "+seat[1]:""))}" style="--pw:${s}px;--ph:${h}px"><u>${CAST_PARTY[p]}</u><b>${esc(ini)}</b><i>${esc(seat[0])}</i><s>${esc(seat[1])}</s></span>`}
portraitSvg=function(m,sz,cls){if(castOn()&&m&&!m.P&&pfOn()&&!pfPick(m))return castPlate(m,sz,cls);return _castSvg.apply(this,arguments)};
// A dealing is an explicit action: the person it concerns is cast at once, so their painting shows on the same screen. Seat-only people wait for the quarter.
const _castRemember=remember;
remember=function(m,k,w){const r=_castRemember.apply(this,arguments);
 try{if(castOn()&&!CAST.quiet&&castSig({k,w})&&m&&!m.P&&typeof m.id==="number"&&m.id>0&&G.cast.f[m.id]==null&&who(m.id)===m)castNow(m)}catch(e){}return r};
function castNow(m){const C=G.cast,q=G.n.q;C.seen[m.id]=q;C.met[m.id]=1;const f=castPick(m,castHold(),new Map(),q);if(f){C.f[m.id]=f;castHold()}}
