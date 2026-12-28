"use strict";
// Goodbyes (src/farewell.js): people the player has a history with come by when they leave, and turn up again. What they say must have happened.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
function game(sd = 11) {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;tick(1);G.inbox=[];G.mm=[];G.dl=[];G.ob=[];G.cap=9;G.n.q=20;
   globalThis.CH=pch();globalThis.P=members(CH).filter(m=>!m.P);globalThis.MY=mkB("School Aid Act",[{t:"sp",k:"edu",d:1}],{id:0,p:G.me.p},h0(),G.bid++);
   globalThis.bond=(m,k="keeper",neg)=>{m.chr=k;m.mem=neg?[{q:8,k:"betray",w:-14,t:"you broke your word: vote for Rail Act",b:91},{q:17,k:"slight",w:-6,t:"you ran against them",b:0}]:[{q:8,k:"help",w:6,t:"you agreed to back their Rail Act",b:91,h:3},{q:17,k:"kept",w:6,t:"you kept your word: vote for Clean Water Act",b:92,h:3}];relOf(m)};
   globalThis.leave=(m,how)=>{const M=members(CH),i=M.indexOf(m);retire(m,how||"retired");M[i]=nmem(0,m.p);IX=null};
   globalThis.visit=m=>G.inbox.find(i=>i.k=="bye"&&i.mid==m.id&&i.st=="open");`);
  return g;
}
test("someone with a real history comes by and names what happened, in the right years; a stranger does not", () => {
  const r = J(game(), `(()=>{const [a,b,c]=P;bond(a);b.mem=[{q:9,k:"vote",w:6,t:"voted for your School Aid Act",b:7},{q:17,k:"slight",w:-3,t:"heard that you broke your word to a constituency"}];relOf(b);[a,b,c].forEach(m=>leave(m));gbTick();
    const it=visit(a);return{n:G.inbox.filter(i=>i.k=="bye").length,t:it.t,nm:a.nm,body:it.body,b:!!visit(b),c:!!visit(c)}})()`);
  assert.equal(r.n, 1); assert.equal(r.b, false, "everyone votes on bills; that is not a history"); assert.equal(r.c, false);
  assert.equal(r.t, `${r.nm} came to say goodbye`);
  assert.match(r.body, /In 2029, you agreed to back my Rail Act\. In 2031, you gave me your word on Clean Water Act, and you kept it\./);
  assert.match(r.body, /is leaving the State House/); assert.doesNotMatch(r.body, /undefined|null|NaN|\btheir Rail/);
});
test("two people come in a quarter, the ones with the most history; a friend without room waits for the next quarter, and nobody comes twice", () => {
  const r = J(game(), `(()=>{const L=P.slice(0,5);L.forEach((m,i)=>{bond(m,["keeper","keeper","dealer","fighter","climber"][i]);m.mem.forEach(e=>e.w+=i);relOf(m);leave(m)});const seen=()=>G.inbox.filter(i=>i.k=="bye").map(i=>i.mid).sort(),out=[];
    for(let q=0;q<6;q++){gbTick();gbTick();out.push(seen().length);G.n.q++}const late=G.inbox.find(i=>i.k=="bye"&&i.mid==L[0].id);return{first:G.bye.filter(e=>e.q==20).map(e=>e.id),want:[L[4].id,L[3].id],out,uniq:new Set(seen()).size,late:late.body,bw:L.some(m=>"bw" in m)}})()`);
  assert.deepEqual(r.first, r.want); assert.deepEqual(r.out, [2, 4, 5, 5, 5, 5]); assert.equal(r.uniq, 5); assert.equal(r.bw, false);
  assert.match(r.late, /left the State House in 2032\. They came back today/); assert.doesNotMatch(r.late, /is leaving/);
});
test("a death is never crowded out, and a grudge without room does not come back for it later", () => {
  const r = J(game(), `(()=>{const [f,g,h,x]=P;bond(f);[g,h,x].forEach((m,i)=>{bond(m,i==2?"dealer":"fighter",i==2?0:1);m.mem.forEach(e=>e.w*=[4,3,9][i]);m.rv=i==2?0:1;relOf(m)});leave(g,"defeated");leave(x,"defeated");leave(h,"defeated");leave(f,"died");gbTick();const one=G.bye.map(e=>e.id),sub=G.inbox.filter(i=>i.k=="bye"&&i.sub=="funeral").map(i=>i.mid);
    const s=[f,g,h,x].map(m=>gbHist(m).s);G.n.q+=2;gbTick();return{s,first:one[0]===f.id,n:one.length,fun:sub[0]===f.id,h:one.includes(h.id),later:!!visit(h)}})()`);
  assert.ok(r.s.slice(1).every(v => v > r.s[0]), "the test needs three stronger histories than the friend who died");
  assert.deepEqual([r.first, r.n, r.fun, r.h, r.later], [true, 3, true, false, false]);
});
test("only the player’s own government leaves the memory of a dismissal; a legislator is never told “you dismissed me”", () => {
  for (const [who_, push] of [["leg", 0], ["leg", 1], ["gov", 0]]) {
    const r = J(game(), `(()=>{const a=G.ex.ag.S.find(x=>headOf(x)),h=headOf(a);${who_ == "gov" ? "G.off=1;G.gov=G.me;G.me.P=1;" : ""}const s=STY.cor.mk("S",a,h);s.d.guilty=1;s.d.push=${push};s.stg=1;G.n.q+=2;STY.cor.step(s);return{out:h.out&&h.out.how,t:(h.mem||[]).map(e=>e.t),cr:G.ex.cr.filter(c=>c.k=="fired"&&c.hid==h.id).length}})()`);
    assert.equal(r.out, "dismissed"); assert.ok(!r.t.includes("you dismissed them"));
    assert.deepEqual(r.t.filter(t => /dismissed|hearing/.test(t)), who_ == "gov" ? ["your administration dismissed them"] : push ? ["you demanded the hearing that cost them their job"] : []); assert.equal(r.cr, who_ == "gov" ? 1 : 0);
  }
  const g = J(game(), `(()=>{const a=G.ex.ag.S.find(x=>headOf(x)),h=headOf(a),s=STY.cor.mk("S",a,h);G.off=1;G.gov=G.me;G.me.P=1;vacate("S",a,"dismissed","you acted on the allegations");const nw=a.head=P[0].id;s.d.guilty=1;s.stg=1;G.n.q+=2;STY.cor.step(s);return{kept:a.head===nw,mem:h.mem.map(e=>e.t),end:JSON.stringify(s)}})()`);
  assert.equal(g.kept, true, "the successor must not lose the job for what the last one did"); assert.ok(g.mem.includes("you dismissed them")); assert.match(g.end, /had already left/);
});
test("an old save’s false dismissal is dropped, and a real one is kept", () => {
  const r = J(game(), `["corruption finding","you replaced them"].map((why,i)=>{const m=P[i];leave(m,"dismissed");m.mem=[{q:G.n.q,k:"slight",w:-9,t:"you dismissed them",b:0}];m.car=[{q:G.n.q,t:"Dismissed as Attorney General ("+why+")"}];relOf(m);const r0=m.rel;gbTick();return{n:m.mem.length,up:m.rel>r0,how:gbHow(m,{how:"dismissed",q:G.n.q,oq:G.n.q,ch:""})}})`);
  assert.deepEqual(r, [{ n: 0, up: true, how: "was dismissed, and is out of a job" }, { n: 1, up: false, how: "is out of a job, because you dismissed them" }]);
});
test("an older save with the false dismissal is loaded, and the memory is gone a quarter later; a real dismissal stays", () => {
  const r = J(game(), `(()=>{const ids=["corruption finding","you replaced them"].map(why=>{const a=G.ex.ag.S.find(x=>headOf(x)),h=headOf(a);vacate("S",a,"dismissed",why);h.mem=[{q:G.n.q,k:"slight",w:-9,t:"you dismissed them",b:0}];relOf(h);return h.id}),ok=loadText(saveText()),had=ids.map(id=>who(id).mem.length);tick(1);
    return{ok:!!ok,had,now:ids.map(id=>who(id).mem.filter(e=>e.t=="you dismissed them").length),rel:ids.map(id=>Math.sign(who(id).rel)),visit:ids.map(id=>G.inbox.some(i=>i.k=="bye"&&i.mid==id))}})()`);
  assert.deepEqual(r, { ok: true, had: [1, 1], now: [0, 1], rel: [0, -1], visit: [false, true] });
});
test("two people of one kind never use the same lines or end up in the same job", () => {
  const r = J(game(), `Object.keys(CHT).map((k,i)=>{G.bye=[];G.inbox=[];G.n.q+=3;const a=P[2*i],b=P[2*i+1],A=G.me.p;[a,b].forEach(m=>{bond(m,k);m.p=A;leave(m)});gbTick();const x=visit(a).body,y=visit(b).body,w=s=>s.slice(s.indexOf(".")+1).split("In 20")[0];return{k,same:w(x)===w(y),job:gbNow(a,0)===gbNow(b,0),letter:gbNow(a,1)===gbNow(b,1),bad:/undefined|%c/.test(x+y+gbNow(a,0)+gbNow(b,1))}})`);
  assert.equal(r.length, 7); for (const x of r) assert.deepEqual(x, { k: x.k, same: false, job: false, letter: false, bad: false });
});
test("a debt you owe is passed on to a colleague who stays, or refused at a price", () => {
  for (const pick of ["debt", "drop"]) {
    const r = J(game(), `(()=>{const m=P[3];bond(m,"dealer");const o=obMake(m,G.me,MY,"vote");leave(m);gbTick();const it=visit(m),F=gbOf(m.id).f,x=who(F[0]),r0=[relPeek(m),relPeek(x)],ids=it.opts.map(o=>o.id);inboxAct(it.id,"${pick}");
      return{ids,named:it.body.includes(x.nm),open:o.st,cr:o.cr===x.id,lapse:fvBook().me.filter(z=>z.k=="ob"&&z.m.id===x.id).map(z=>z.q),dm:Math.sign(relPeek(m)-r0[0]),dx:Math.sign(relPeek(x)-r0[1])}})()`);
    assert.deepEqual(r.ids, ["debt", "drop"]); assert.equal(r.named, true);
    if (pick == "debt") assert.deepEqual([r.open, r.cr, r.lapse, r.dm, r.dx], ["open", true, [45], 1, 1]); else assert.deepEqual([r.open, r.lapse, r.dm, r.dx], ["lapsed", [], -1, -1]);
  }
});
test("a favor they owe you is spent on two introductions; without one it is a single word with a friend", () => {
  for (const fav of [1, 0]) {
    const r = J(game(), `(()=>{const m=P[3];bond(m);${fav ? `mkDeal({k:"favor",by:"them",mid:m.id,t:"return the favor for x"});` : ""}leave(m);gbTick();const it=visit(m),F=gbOf(m.id).f.map(who),r0=F.map(relPeek),k0=F.map(chKnown);inboxAct(it.id,"vouch");
      return{up:F.map((x,i)=>relPeek(x)>r0[i]),known:F.map((x,i)=>!k0[i]&&chKnown(x)),deal:G.dl.map(d=>d.st),mem:F[0].mem.slice(-1)[0].t,nm:m.nm,his:isF(m)?"her":"his",p:F.every(x=>x.p===m.p&&members(CH).includes(x))}})()`);
    assert.deepEqual(r.up, [true, !!fav]); assert.deepEqual(r.known, [true, !!fav]); assert.deepEqual(r.deal, fav ? ["kept"] : []); assert.equal(r.mem, `${r.nm} vouched for you on ${r.his} last day`); assert.equal(r.p, true);
  }
});
test("a promise to finish their work is kept by a law of yours on it, broken when three years pass, and they write either way", () => {
  for (const [how, law, st] of [["kept", `G.me.acc.push({q:G.n.q,t:"Good Act",iss:[m.cat],ch:CH})`, "kept"], ["other subject", `G.me.acc.push({q:G.n.q,t:"Other Act",iss:["zzz"],ch:CH})`, "broken"], ["nothing", ``, "broken"]]) {
    const r = J(game(), `(()=>{const m=P[3];bond(m,"homebody");G.me.acc=[{q:3,t:"Old Act",iss:[m.cat],ch:CH}];leave(m);gbTick();inboxAct(visit(m).id,"cause");const d=G.dl.find(x=>x.k=="legacy"),led=fvBook().me.find(x=>x.k=="legacy");G.n.q+=3;gbTick();const mid=d.st;${law};G.n.q=d.due-1;gbTick();const before=d.st;G.n.q=d.due;gbTick();
      const L=G.inbox.filter(i=>i.sub=="letter"&&i.mid==m.id).map(i=>i.body);return{mid,before,st:d.st,led:[led.what,led.note],due:qlab(d.due),L,cat:CATS[m.cat],nm:m.nm,rep:G.rep}})()`);
    assert.equal(r.mid, "open", "a law from before the promise does not count"); assert.equal(r.before, st == "kept" ? "kept" : "open"); assert.equal(r.st, st, how); assert.equal(r.L.length, 1); assert.match(r.L[0], st == "kept" ? /Good Act.*refrigerator/ : /three years.*Never mind/);
    assert.deepEqual(r.led, [`Pass a law on ${r.cat}, the work ${r.nm} left unfinished`, `Due ${r.due}.`]);
  }
});
test("a hostile departure: a handshake ends the feud, the last word comes back in your next campaign", () => {
  for (const pick of ["hand", "last"]) {
    const r = J(game(), `(()=>{const m=P[3];bond(m,"keeper",1);m.rv=1;m.rvq=G.n.q;leave(m,"defeated");gbTick();const it=visit(m),b=it.body,r0=m.rel;inboxAct(it.id,"${pick}");const r1=m.rel,rv=!!m.rv;G.n.q+=3;G.run="ss";G.camp=buildContest("ss",Y0()+1);G.camp.hop[G.me.p]=G.camp.hop[G.me.p].concat(G.me).filter((x,i,a)=>a.indexOf(x)===i);const live=!!gbRace(),n0=G.news.length,p0=G.pub.length;gbTick();gbTick();
      return{b,d:Math.sign(r1-r0),rv,live,news:G.news.filter(n=>n.pid===m.id&&/returns to speak against/.test(n.h)).length,pub:G.pub.some(x=>x.t===m.nm+" spoke against you")}})()`);
    assert.match(r.b, /In 2029, you gave me your word on Rail Act, and you broke it\. In 2031, you ran against me\./); assert.equal(r.live, true);
    assert.deepEqual([r.d, r.rv, r.news, r.pub], pick == "hand" ? [1, false, 0, false] : [-1, true, 1, true]);
  }
});
test("a friend offers to speak in your campaign once, and it counts as an endorsement", () => {
  const r = J(game(), `(()=>{const m=P.find(x=>x.p===G.me.p);bond(m);leave(m);gbTick();inboxAct(visit(m).id,"well");G.n.q+=3;G.run="ss";G.camp=buildContest("ss",Y0()+1);const C=G.camp;C.hop[G.me.p]=C.hop[G.me.p].concat(G.me).filter((x,i,a)=>a.indexOf(x)===i);gbTick();const it=G.inbox.find(i=>i.sub=="stump");const e0=cs(C,G.me).end||0;inboxAct(it.id,"yes");const e1=cs(C,G.me).end;G.n.q++;gbTick();
    return{body:it.body,up:e1-e0,back:endBacking(C,m.id)===G.me.id,n:G.inbox.filter(i=>i.sub=="stump").length}})()`);
  assert.match(r.body, /, who .+ now, called about your campaign\. .*In 2029, you agreed to back my Rail Act/); assert.ok(r.up > .1 && r.up < .25, String(r.up)); assert.equal(r.back, true); assert.equal(r.n, 1);
});
test("a death brings a funeral, not a visit; speaking takes a slot and their friends remember it", () => {
  const r = J(game(), `(()=>{const m=P[3];bond(m);leave(m,"died");gbTick();const it=visit(m),F=gbOf(m.id).f.map(who),c0=G.cap;G.cap=0;inboxAct(it.id,"speak");const full=it.st;G.cap=c0;inboxAct(it.id,"speak");G.n.q+=30;const n=G.inbox.length;gbTick();return{t:it.t,b:it.body,full,cap:c0-G.cap,F:F.length,mem:F.every(x=>x.mem.some(e=>e.t==="you spoke at "+m.nm+"’s funeral")),nm:m.nm,after:G.inbox.length-n}})()`);
  assert.equal(r.t, r.nm + " has died"); assert.match(r.b, /in 20\d\d, you (agreed to back their Rail Act|kept your word: vote for Clean Water Act)/); assert.equal(r.full, "open"); assert.equal(r.cap, 1); assert.equal(r.F, 4); assert.equal(r.mem, true); assert.equal(r.after, 0, "the dead do not write");
});
test("a letter comes only when there is something to say, and says something true", () => {
  const r = J(game(), `(()=>{const m=P[3];bond(m);leave(m);gbTick();inboxAct(visit(m).id,"well");G.me.acc=[];const L=()=>G.inbox.filter(i=>i.sub=="letter").length;G.n.q+=14;gbTick();const none=L();G.me.acc=[{q:G.n.q,t:"Bridge Act",iss:["inf"]}];gbTick();const it=G.inbox.find(i=>i.sub=="letter");gbTick();G.n.q+=9;gbTick();return{none,b:it&&it.body,n:L()}})()`);
  assert.equal(r.none, 0); assert.match(r.b, /Bridge Act/); assert.equal(r.n, 1);
});
test("someone who returns to office is announced with how you parted, and the profile keeps it", () => {
  const r = J(game(), `(()=>{const m=P[3];bond(m);leave(m);gbTick();inboxAct(visit(m).id,"well");const h=chBoxH(m);reinstate(m);members(CH)[members(CH).findIndex(x=>!x.P)]=m;IX=null;G.n.q+=2;gbTick();gbTick();return{h,nm:m.nm,d:G.dig.filter(x=>x.t.includes(m.nm+" is back")).map(x=>x.t)}})()`);
  assert.match(r.h, /You carried a box to their car the day they left\. .+ now\./); assert.deepEqual(r.d, [`${r.nm} is back in the State House. You carried a box to their car the day they left.`]);
});
test("silence is noticed; drawing changes nothing; a save keeps it all; an old save needs nothing", () => {
  const r = J(game(), `(()=>{const m=P[3];bond(m);m.nm="A <b>B</b>";leave(m);gbTick();const it=visit(m),a=JSON.stringify(G),h=itemH(it)+chBoxH(m);const same=a===JSON.stringify(G);const s=saveText();loadText(s);const kept=JSON.stringify(gbOf(m.id))===JSON.stringify(JSON.parse(a).bye[0]);const m2=who(m.id),r0=relPeek(m2);G.n.q=it.due;expireInbox();const i2=G.inbox.find(i=>i.id==it.id);const drop=relPeek(m2)<r0;delete G.bye;gbTick();return{same,kept,raw:/<b>B<\\/b>/.test(h),st:i2.st,res:i2.res,drop}})()`);
  assert.equal(r.same, true); assert.equal(r.kept, true); assert.equal(r.raw, false); assert.equal(r.st, "expired"); assert.match(r.res, /You never found the time/); assert.equal(r.drop, true);
});
test("the profile stops offering a talk about a bill once they have left the chamber, and a term limit is called one", () => {
  const r = J(game(), `(()=>{fileBill(MY,CH,false);G.foc=MY.id;const m=P[3];bond(m);const a=proH(m).includes("Talk about “");const M=members(CH),i=M.indexOf(m);retire(m,"retired","Term-limited out of the State House");M[i]=nmem(0,m.p);IX=null;const b=proH(m).includes("Talk about “");gbTick();return{a,b,body:visit(m).body}})()`);
  assert.equal(r.a, true); assert.equal(r.b, false); assert.match(r.body, /has reached the term limit in the State House/);
});
test("goodbyes use no random numbers", () => {
  const r = J(game(), `(()=>{const m=P[3];bond(m);leave(m);const a=R;gbTick();inboxAct(visit(m).id,"vouch");G.n.q+=12;gbTick();return a===R})()`);
  assert.equal(r, true);
});
test("one person does not tell the same story in two meetings running, and an ally’s help is told differently the next time", () => {
  const r = J(game(), `(()=>{fileBill(MY,CH,false);const m=P[3];bond(m,"dealer");m.mem.forEach(e=>e.q=18);relOf(m);const open=()=>{G.met={};G.cap=5;talk(m.id,MY.id);const l=G.cv.lines.slice(0,2);G.cv=null;return l};const a=open(),b=open();
    const tell=()=>{G.inbox=[];G.ob=[];MY.cmt={};return dlAlly(m)?G.inbox.find(i=>i.k=="sto").body:""};V=(x,bb)=>x===P[5]&&!(MY.cmt||{})[P[5].id]?0:x===m?.5:-2;const x=tell(),y=tell();return{a,b,x,y}})()`);
  assert.notEqual(r.a[0], r.b[0]); assert.notEqual(r.a[1], r.b[1]); assert.ok(r.x && r.y); assert.notEqual(r.x, r.y); assert.match(r.y, /debt/);
});
test("first-meeting words are said once; five more meetings open five different ways, whatever the kind and the mood", () => {
  const r = J(game(), `(()=>{const out=[];for(const T of Object.keys(CHV_))for(const w of [0,6,30,-30]){const m=P[4];m.chr=T;m.mem=[];m.chk=0;delete m.mt;delete m.mq;delete m.op;relOf(m);const first=chOpen(m),F=CHV_[T].new.includes(first);m.chk=1;m.mt=1;m.mq=G.n.q;if(w)m.mem=[{q:G.n.q,k:"help",w,t:"x",b:0}];relOf(m);const L=[];for(let i=0;i<5;i++){L.push(chOpen(m));m.mt++}out.push([T,w,F,new Set(L).size,L.some(x=>CHV_[T].new.includes(x))])}return out})()`);
  assert.equal(r.length, 28); for (const [T, w, first, n, again] of r) { assert.equal(first, true, T); assert.equal(n, 5, T + " " + w); assert.equal(again, false, T + " " + w); }
});
test("a later meeting starts from the record: a new law, their votes, the time gone by, each said once", () => {
  const r = J(game(), `(()=>{fileBill(MY,CH,false);const m=P[4];m.chr="keeper";m.mem=[];m.mt=1;m.chk=1;m.mq=G.n.q;relOf(m);const open=()=>{G.met={};G.cap=5;talk(m.id,MY.id);const l=G.cv.lines[0];G.cv=null;return l},out=[];
    G.n.q++;G.me.acc=[{q:G.n.q,t:"Bridge Act",iss:["inf"]}];out.push(open(),open());m.mem.push({q:G.n.q,k:"vote",w:3,t:"voted for your Bridge Act",b:91},{q:G.n.q,k:"vote",w:3,t:"voted for your Road Act",b:92});out.push(open(),open());G.n.q+=9;out.push(open(),open());return out})()`);
  assert.match(r[0], /Bridge Act (is law now|passed\.|again after it was signed)/); assert.doesNotMatch(r[1], /Bridge Act/); assert.match(r[2], /two of your bills/); assert.doesNotMatch(r[3], /two of your bills/); assert.match(r[4], /two years/); assert.doesNotMatch(r[5], /two years/);
});
test("the lines follow the style guide, differ between people, and careful speakers do not clip their words", () => {
  const g = load(), all = J(g, `Object.entries(GBV).flatMap(([k,v])=>Object.values(v).flat().map(t=>[k,t])).concat(Object.entries(GBN).flatMap(([k,L])=>L.map(x=>[k,x[1]])))`);
  assert.equal(new Set(all.map(x => x[1])).size, all.length, "no line is used twice"); assert.ok(all.length > 120);
  for (const [k, t] of all) { assert.doesNotMatch(t, /[—!]/, t); if (k == "keeper") assert.doesNotMatch(t, /’(t|m|re|ve|ll|d)\b/, t); }
});
test("the profile names every shade of a relationship, a cool one included", () => {
  const r = J(game(), `[-60,-20,-8,0,20,50].map(w=>{const m=P[6];m.bt=0;m.mem=[{q:G.n.q,k:"note",w,t:"x"}];relOf(m);return relSent(m)})`);
  assert.equal(new Set(r).size, 6, r.join(" | ")); assert.ok(!r.includes("has not dealt with you")); assert.equal(r[2], "is cool toward you");
});
test("nobody in the chamber opens two meetings running with the same words", () => {
  const r = J(game(), `P.map(m=>{m.mt=0;const a=chOpen(m);m.mt=1;const b=chOpen(m);m.mt=2;return a!==b&&b!==chOpen(m)})`);
  assert.ok(r.length > 20); assert.ok(r.every(x => x), r.filter(x => !x).length + " repeat themselves");
});
test("a friend offers once in a race, and stops offering after being left waiting twice", () => {
  const r = J(game(), `(()=>{const m=P.find(x=>x.p===G.me.p);bond(m);leave(m);gbTick();inboxAct(visit(m).id,"well");G.n.q+=3;G.run="ss";const n=()=>G.inbox.filter(i=>i.sub=="stump").length,out=[];for(let race=0;race<4;race++){G.camp=buildContest("ss",Y0()+1);G.camp.id=900+race;const C=G.camp;C.hop[G.me.p]=C.hop[G.me.p].concat(G.me).filter((x,i,a)=>a.indexOf(x)===i);for(let q=0;q<4;q++){gbTick();G.n.q++;expireInbox()}out.push(n())}return out})()`);
  assert.deepEqual(r, [1, 2, 2, 2]);
});
