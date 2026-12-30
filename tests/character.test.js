"use strict";
// Seven temperaments (desktop-preview/src/character.js, docs/research/npc-character.md): what a politician wants for a promise, how they talk,
// what they remember and when they break with the player.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const KINDS = ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"];
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function game(sd = 21, st = "OH") {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"Kind QA",start:"office",age:40});G.intro=0;MN.on=0;for(let i=0;i<3;i++)tick();
    globalThis.mkBill=(t,p)=>{const b=mkB(t,p,{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);return b};
    globalThis.B=mkBill("School Aid Act",[{t:"sp",k:"edu",d:1}]);
    // a colleague of a given kind whose view of the bill is set by hand, so that only the temperament differs
    globalThis.cast=(T,o={})=>{const c=pch(),L=G.ld[c],m=members(c).find(x=>!x.P&&x.id!=L.lead&&x.id!=L.min&&x.p==(o.p||"D")&&!x.used&&x.id!=cmte(c,B.cm).chair&&!G.bills.some(b=>b.sp.id==x.id)&&(o.cat?x.cat==o.cat:x.cat!="edu")&&V(x,bv(B,B.p))>(o.lo??.46)&&V(x,bv(B,B.p))<=(o.hi??9));if(!m)throw Error("no "+T);m.used=1;m.chr=T;m.mem=[];relOf(m);return m};
    globalThis.meet=(m,b=B)=>{G.cap=9;G.met={};G.cv=null;talk(m.id,b.id);return G.cv}`);
  return g;
}
const own = (g, id) => J(g, `{cmt:!!(B.cmt&&B.cmt[${id}]>0),deal:G.dl.filter(d=>d.mid==${id}&&d.by=="them").map(d=>[d.k,d.st]),ob:(G.ob||[]).filter(o=>o.cr==${id}&&o.st=="open").length}`);

test("every kind exists in ordinary legislatures and none dominates", () => {
  const n = Object.fromEntries(KINDS.map(k => [k, 0])); let all = 0;
  for (const [sd, st] of [[21, "OH"], [22, "TX"], [23, "VT"]]) {
    const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:40})`);
    const c = J(g, "CHALL.flatMap(members).filter(m=>!m.P).map(chType)"); for (const k of c) { n[k]++; all++; }
    const home = new Set(J(g, "members(pch()).filter(m=>!m.P).map(chType)")); assert.ok(home.size >= 6, `${st}: ${home.size} kinds in the player's own chamber`);
  }
  for (const k of KINDS) assert.ok(n[k] / all > .07 && n[k] / all < .25, `${k}: ${(n[k] / all * 100).toFixed(1)}%`);
});
test("asked for the same vote on the same bill, the seven kinds give seven different answers and set different terms", () => {
  const g = game(), said = new Set(), terms = {};
  for (const T of KINDS) {
    const r = J(g, `(()=>{B.cmt={};const m=cast("${T}"),cv=meet(m);cvAct("ask");const L=G.cv.lines;return{id:m.id,nm:m.nm,last:L[L.length-1],open:L[0],opts:G.cv.opts.map(o=>o.id),cmt:!!(B.cmt&&B.cmt[m.id])}})()`);
    said.add(r.last.replace(r.nm, "")); terms[T] = r;
  }
  assert.equal(said.size, 7, "no two kinds answer alike");
  assert.ok(terms.keeper.cmt, "someone who keeps their word gives it when asked");
  for (const [T, o] of [["dealer", "ch:owe"], ["fighter", "ch:hold"], ["climber", "ch:show"], ["crusader", "ch:cause"], ["homebody", "ch:home"]]) {
    assert.ok(terms[T].opts.includes(o), `${T} names their price`); assert.equal(terms[T].cmt, false, `${T} does not promise for free`);
  }
});
test("paying the price wins the promise, and each price is a real cost", () => {
  const g = game();
  const pay = (T, opt) => J(g, `(()=>{const m=cast("${T}");meet(m);cvAct("ask");const c0=G.cap,am0=B.am||0;cvAct("${opt}");return{id:m.id,slots:c0-G.cap,am:(B.am||0)-am0,cos:(B.cos||[]).includes(m.id)}})()`);
  const c = pay("climber", "ch:show"); assert.ok(own(g, c.id).cmt); assert.equal(c.slots, 1); assert.ok(c.cos, "the credit is shared");
  const d = pay("dealer", "ch:owe"); assert.ok(own(g, d.id).cmt); assert.equal(own(g, d.id).ob, 1, "you owe them one");
  const x = pay("crusader", "ch:cause"); assert.ok(own(g, x.id).cmt); assert.equal(J(g, `G.dl.filter(z=>z.k=="cause"&&z.by=="me"&&z.mid==${x.id}&&z.st=="open").length`), 1);
  const h = pay("homebody", "ch:home"); assert.ok(own(g, h.id).cmt); assert.equal(h.am, 1, "the bill's text changed for their district");
});
test("a dealer holding an IOU will not extend a second one", () => {
  const g = game();
  const r = J(g, `(()=>{const m=cast("dealer");meet(m);cvAct("ask");cvAct("ch:owe");B.cmt={};meet(m);cvAct("ask");return{o:G.cv.opts.map(o=>o.id),l:G.cv.lines.filter(x=>x.startsWith(m.nm)).at(-1)}})()`);
  assert.ok(!r.o.includes("ch:owe")); assert.match(r.l, /already owe me one/);
});
test("a loyalist follows their leader: no promise until the leader is on board, then a free one", () => {
  const g = game();
  const r = J(g, `(()=>{const m=cast("loyalist"),L=chLeader(m,B.ch),V0=V;V=(x,b,o)=>x===L?-1:V0(x,b,o);meet(m);cvAct("ask");const no={cmt:!!(B.cmt&&B.cmt[m.id]),l:G.cv.lines.filter(x=>x.startsWith(m.nm)).at(-1),leader:L.nm};
    B.cmt={[L.id]:1};meet(m);cvAct("ask");const yes=!!B.cmt[m.id];V=V0;return{no,yes}})()`);
  assert.equal(r.no.cmt, false); assert.ok(r.no.l.includes(r.no.leader), "the leader is named"); assert.equal(r.yes, true);
});
test("pressing for an answer works on a fighter and backfires on someone who keeps their word", () => {
  const g = game(), press = T => J(g, `(()=>{const m=cast("${T}",{lo:.05,hi:.45});meet(m);const has=G.cv.opts.some(o=>o.id=="ch:push");cvAct("ch:push");return{has,cmt:!!(B.cmt&&B.cmt[m.id]),rel:m.mem.reduce((a,e)=>a+e.w,0)}})()`);
  const f = press("fighter"), k = press("keeper");
  assert.ok(f.has && k.has); assert.ok(f.cmt && f.rel > 0); assert.ok(!k.cmt && k.rel < 0);
});
test("someone who keeps their word refuses vote trades and refuses a person who breaks theirs", () => {
  const g = game();
  const r = J(g, `(()=>{let m;do{m=cast("keeper",{lo:-.5,hi:.45})}while(!fixesFor(m,B,B.p,objOf(m,B,B.p).key).some(f=>f.ok));const x=mkB("Their Road Act",[{t:"sp",k:"inf",d:1}],{id:m.id,p:m.p},h0(),G.bid++);fileBill(x,pch(),false);x.hd=1;
    meet(m);const t=!!tradeFor(m),k=G.cv.opts.map(o=>o.id);m.chr="loyalist";meet(m);const l=G.cv.opts.map(o=>o.id);
    G.dl.push({id:9001,k:"trade",by:"me",mid:0,t:"vote for X",st:"broken",q:G.n.q,end:G.n.q});const m2=cast("keeper");meet(m2);cvAct("ask");return{t,k,l,cmt:!!(B.cmt&&B.cmt[m2.id]),line:G.cv.lines.filter(x=>x.startsWith(m2.nm)).at(-1)}})()`);
  assert.ok(r.t && r.l.includes("trade"), "scenario: a trade is possible"); assert.ok(!r.k.includes("trade"));
  assert.equal(r.cmt, false); assert.match(r.line, /broke your word/);
});
test("the same event is remembered longer or shorter by different kinds, and older memories keep their old weight", () => {
  const g = game();
  const left = (T, k, w, q) => J(g, `(()=>{const m={id:77,chr:"${T}",mem:[]};G.me.id=G.me.id;remember(m,"${k}",${w},"x",0);G.n.q+=${q};const v=wt(m.mem[0]);G.n.q-=${q};return v})()`);
  assert.ok(left("keeper", "betray", -8, 60) < 2 * left("loyalist", "betray", -8, 60), "a betrayal lasts far longer with a keeper");
  assert.ok(left("fighter", "slight", -4, 0) < left("loyalist", "slight", -4, 0), "a fighter flares up");
  assert.ok(left("fighter", "slight", -4, 12) > left("loyalist", "slight", -4, 12), "and cools down");
  assert.ok(left("homebody", "help", 4, 24) > 1.5 * left("loyalist", "help", 4, 24), "a kindness lasts");
  assert.equal(J(g, `(()=>{const e={q:G.n.q-12,k:"help",w:4,t:"x",b:0};return wt(e)})()`), 2, "a memory saved before this feature decays exactly as before");
});
// each kind has one thing that makes them walk; the warning gives the player a chance, and silence loses the promise
const shake = {
  fighter: "B.am=(B.am||0)+1",
  loyalist: "globalThis.V1=V;const L=chLeader(m,B.ch);V=(x,b,o)=>x===L?-1:V1(x,b,o)",
  climber: "B.st='calendar';V=x=>x===m?.5:-1",
  keeper: "G.dl.push({id:9001,k:'trade',by:'me',mid:0,t:'vote for the Rail Act',st:'broken',q:G.n.q,end:G.n.q})",
  dealer: "remember(m,'vote',-1.5,'you voted against their Road Act',4242)",
  crusader: "G.dl.find(d=>d.mid==m.id&&d.by=='them').xc=1",
  homebody: "G.dl.find(d=>d.mid==m.id&&d.by=='them').tag='home'"
};
for (const T of KINDS) test(`${T}: warns before walking, stays if it is put right, and leaves if ignored`, () => {
  for (const answer of ["fix", null]) {
    const g = game();
    const r = J(g, `(()=>{G.inbox=[];G.cap=9;const m=cast("${T}");chGive(m,B,"");chTick();const quiet=!G.inbox.some(i=>i.sub=="waver");${shake[T]};chTick();const it=G.inbox.find(i=>i.sub=="waver");if(!it)return{quiet};
      const c0=G.cap,o={quiet,t:it.t,body:it.body,opts:it.opts.map(o=>o.id),mid:it.mid==m.id};
      ${answer ? `inboxAct(it.id,"fix")` : `G.n.q=it.due;expireInbox()`};const d=G.dl.find(d=>d.mid==m.id&&d.by=="them");
      return{...o,cmt:!!(B.cmt&&B.cmt[m.id]>0),st:d.st,res:it.res,item:it.st,betray:m.mem.some(e=>e.k=="betray"),paid:c0-G.cap+(G.ob||[]).filter(x=>x.cr==m.id).length+(B.am||0)}})()`);
    assert.ok(r.quiet, "no warning while the promise is safe"); assert.ok(r.mid, "a warning arrives from that person"); assert.deepEqual(r.opts, ["fix", "go"]);
    if (answer) { assert.ok(r.cmt && r.st === "open", r.res); assert.ok(r.paid >= 1, "putting it right costs something"); }
    else { assert.equal(r.cmt, false); assert.equal(r.st, "void"); assert.match(r.res, /took the promise back/); assert.equal(r.betray, false, "they told you first, so it is not a betrayal"); }
  }
});
test("a promise to a cause is kept by a Yea and broken by a Nay on the next bill it covers, and guides the default vote", () => {
  for (const vote of [1, 0, null]) {
    const g = game();
    const r = J(g, `(()=>{const m=cast("crusader");meet(m);cvAct("ask");cvAct("ch:cause");const x=mkB("Cause Act",[{t:"sp",k:m.cat,d:1}],{id:m.id,p:m.p},h0(),G.bid++);fileBill(x,pch(),false);
      const M=members(pch()),bb=bv(x,x.p),pl=myPledge(x);${vote === null ? "" : `G.act["v"+x.id]=${vote};`}const yes=ballots(M,bb,x);relUpdate(M,x,yes);const d=G.dl.find(d=>d.k=="cause");return{st:d.st,v:G.me.v??M.find(z=>z.P).v,pl,nm:m.nm}})()`);
    assert.ok(r.pl.includes(r.nm), "the vote card says a promise covers it");
    if (vote === 0) assert.equal(r.st, "broken"); else { assert.equal(r.v, 1); assert.equal(r.st, "kept"); }
  }
});
test("what they remember is said in the first person", () => {
  const g = game();
  for (const [t, w] of [["voted for your School Act", "I voted for your School Act"], ["you signed their Road Act", "you signed my Road Act"], ["you ran against them in the primary", "you ran against me in the primary"],
    ["broke their promise on your School Act", "I broke my promise on your School Act"], ["you vetoed Rail Act, which they voted for", "you vetoed Rail Act, which I voted for"], ["heard that you broke your word to Ann Lee", "I heard that you broke your word to Ann Lee"],
    ["you declined their request (Ann asks you to back “Protect them and their kids”)", "you declined my request (Ann asks you to back “Protect them and their kids”)"]]) assert.equal(g.run(`chFirst(${JSON.stringify(t)})`), w);
});
test("a temperament is learned by dealing with someone, shown on the profile, and never written by drawing a screen", () => {
  const g = game();
  const r = J(g, `(()=>{const m=cast("dealer");delete m.chr;delete m.chk;const T=chType(m),before=saveText();const h0_=proH(m),c0=personCardH(m,"");const same=saveText()===before;meet(m);cvAct("ask");const mid=convoH(),b2=saveText(),h1=proH(m),c1=personCardH(m,"");return{T:heT(m,CHT[T].n),h0_,c0,h1,c1,mid,same,same2:saveText()===b2}})()`);
  assert.ok(r.same && r.same2, "drawing changed nothing"); assert.match(r.h0_, /You do not know this about/); assert.ok(!r.h0_.includes(r.T) && !r.c0.includes(r.T));
  assert.ok(r.h1.includes(r.T) && r.c1.includes(r.T) && r.mid.includes(r.T));
});
test("the same choices give the same conversation, and a career continues identically after a reload", () => {
  const play = reload => { const g = game(33); g.run(`globalThis.m1=cast("climber");meet(m1);cvAct("ask");cvAct("ch:show");globalThis.m2=cast("fighter");meet(m2);cvAct("ask");cvAct("ch:hold");globalThis.K=JSON.stringify(G.cv.lines);G.cv=null`);
    if (reload) g.run("loadText(saveText())"); g.run("for(let i=0;i<5;i++)tick()"); return [g.run("K"), J(g, "CHALL.flatMap(members).map(m=>[m.id,m.rel,m.chr||'',m.v])"), J(g, "[G.dl,G.ob,G.inbox.map(i=>i.t+i.res)]")]; };
  const a = play(false); assert.deepEqual(play(false), a); assert.deepEqual(play(true), a);
});
test("a save made before temperaments loads unchanged and works", () => {
  const g = game();
  g.run(`for(const m of CHALL.flatMap(members)){delete m.chr;delete m.chk;for(const e of m.mem||[])delete e.h}`);
  const a = g.run("saveText()"); g.run(`globalThis.OLD=saveText();loadText(OLD)`); assert.equal(g.run("saveText()"), a, "loading adds nothing");
  assert.equal(J(g, "CHALL.flatMap(members).some(m=>m.chr)"), false); g.run("for(let i=0;i<3;i++)tick()"); assert.ok(J(g, "CHALL.flatMap(members).filter(m=>!m.P).every(m=>CHT[chType(m)])"));
});
test("player-typed bill titles are escaped wherever a temperament repeats them", () => {
  const g = game();
  const h = g.run(`(()=>{const m=cast("fighter");B.t='<img src=x onerror=1>';chGive(m,B,"","hold");m.chk=2;return chBoxH(m)})()`); assert.ok(!h.includes("<img")); assert.ok(h.includes("&lt;img"));
});
test("spoken lines follow the style guide: no em dashes, no exclamation-mark hype, and people who weigh their words do not clip them", () => {
  const s = fs.readFileSync(path.join(__dirname, "../desktop-preview/src/character.js"), "utf8"), g = load();
  assert.ok(!/[—!]”|“[^”\n]*—/.test(s));
  const k = J(g, `Object.entries(CHV_.keeper).flatMap(([k,v])=>typeof v=="function"?[v("X","Y")]:[].concat(v)).concat(Object.values(CHPAST.keeper),CHASK.trade.keeper,CHASK.no.keeper,CHASK.yes.keeper,CHASK.endorse.keeper)`); assert.ok(k.length > 20);
  for (const l of k) assert.ok(!/’(t|m|re|ve|ll|d)\b/.test(l), l);
  assert.equal(new Set(KINDS.flatMap(T => J(g, `[].concat(CHV_.${T}.warm,CHV_.${T}.new,CHV_.${T}.cold,CHV_.${T}.back,CHV_.${T}.word,Object.values(CHPAST.${T}))`))).size, KINDS.length * 22, "no line is shared between kinds");
});
test("one vote is one vote, and a job from before politics is told apart from the greeting", () => {
  const g = game(), r = J(g, `(()=>{B.st="calendar";const O=members(pch()).filter(m=>!m.P),m=O[0],out={};m.chr="climber";const V0=V;G.act["v"+B.id]=0;
    for(const n of[0,1,2,3]){const yes=new Set(O.slice(1,1+n).map(x=>x.id));V=(x,b,o)=>yes.has(x.id)?2:-2;const y=whipN(B,B.ch).y,s=chShaky(m,B,{q:0});if(s)out[y]=s.say}V=V0;
    const j=members(pch()).find(x=>!x.P&&x.job&&chJobLine(x));j.chk=0;const lines=meet(j).lines.join("|");return{out,job:chJobLine(j),inTalk:lines.includes(chJobLine(j))}})()`);
  assert.ok(Object.keys(r.out).length >= 3 && r.out[1] && r.out[2], JSON.stringify(r.out));
  assert.match(r.out[1], /hearing 1 vote\. You need \d+/); assert.match(r.out[2], /hearing 2 votes\. You need \d+/); if (r.out[0]) assert.match(r.out[0], /not heard one vote/);
  assert.ok(r.job.length > 5 && !r.job.startsWith(" ")); assert.equal(r.inTalk, false);
});
test("four serious slights: a fighter and a climber stay rivals for four years, someone who puts home first lets it go after two, and one slight still fades as before", () => {
  const r = J(game(), `(()=>{const out={};const q0=G.n.q,L=G.leg.filter(x=>!x.P&&x.id);["fighter","climber","keeper","homebody","dealer"].forEach((T,i)=>{const m=L[i],o=L[i+10];G.n.q=q0;for(const x of[m,o]){x.chr=T;x.mem=[];x.rv=1;x.rvq=q0}
    for(let k=0;k<4;k++)remember(m,"slight",-8,"you broke a promise",0);remember(o,"slight",-8,"you broke a promise",0);const at=n=>{G.n.q=q0+n;rivalLapse();return[relOf(m),m.rv]};out[T]={now:relOf(m),y2:at(8),y4:at(16),one:relOf(o)}});G.n.q=q0;return{...out,dig:G.dig.filter(d=>/keeping count/.test(d.t)).length}})()`);
  for (const T of ["fighter", "climber", "keeper"]) { assert.ok(r[T].y2[0] <= -20 && r[T].y4[0] <= -20, T + JSON.stringify(r[T])); assert.equal(r[T].y4[1], 1, T); assert.ok(r[T].y4[0] > r[T].now, T + " still fades"); assert.ok(r[T].one >= -6, T + " one slight " + r[T].one); }
  for (const T of ["homebody", "dealer"]) { assert.equal(r[T].y2[1], 0, T + JSON.stringify(r[T])); assert.ok(r[T].y4[0] > -20); }
  assert.equal(r.dig, 3, "the player is told once about each of the three");
});
