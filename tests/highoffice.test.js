"use strict";
// Friends in high places (src/highoffice.js): someone the player has a real history with becomes governor or President, gets in touch once, and that history opens or closes a door.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
function game(sd = 11, st = "OH") {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;tick(1);G.inbox=[];G.mm=[];G.dl=[];G.ob=[];G.cap=9;G.n.q=20;G.ho=undefined;hoTick();
   globalThis.CH=pch();globalThis.P=members(CH).filter(m=>!m.P&&m.p===G.me.p);
   globalThis.bond=(m,k="keeper",neg)=>{m.chr=k;m.mem=neg?[{q:8,k:"betray",w:-14,t:"you broke your word: vote for Rail Act",b:91},{q:17,k:"slight",w:-6,t:"you ran against them",b:0}]:[{q:8,k:"help",w:6,t:"you agreed to back their Rail Act",b:91,h:3},{q:17,k:"kept",w:6,t:"you kept your word: vote for Clean Water Act",b:92,h:3}];relOf(m)};
   globalThis.rise=(m,k="gov")=>{setExec(k,m,"defeated");hoTick()};globalThis.call=m=>G.inbox.find(i=>i.k=="high"&&i.sub=="call"&&i.mid==m.id);
   globalThis.bill=(gap,p)=>{const x=G.gov,b=mkB("School Aid Act",[{t:"sp",k:"edu",d:2}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,CH,false);const iz=(bv(b,b.ver[b.ch]||b.p).iz??bv(b,b.p).i);x.p=G.me.p;x.ideo=iz+gap;return b};`);
  return g;
}
test("a friend who becomes governor calls once and names what happened; a stranger does not, and an office held before is not news", () => {
  const r = J(game(), `(()=>{const [a,b]=P;hoTick();const old=G.inbox.length;b.mem=[];rise(b);const str=!!call(b);bond(a);rise(a);const it=call(a);hoTick();G.n.q++;hoTick();return{old,str,t:it.t,b:it.body,n:G.inbox.filter(i=>i.k=="high").length,nm:a.nm,ids:it.opts.map(o=>o.id)}})()`);
  assert.equal(r.old, 0); assert.equal(r.str, false); assert.equal(r.t, `Governor ${r.nm} called you`); assert.equal(r.n, 1);
  assert.match(r.b, /is now governor of Ohio\./); assert.match(r.b, /In 2029, you agreed to back my Rail Act\. In 2031, you gave me your word on Clean Water Act, and you kept it\./);
  assert.deepEqual(r.ids, ["visit", "name", "favor", "well"]);
});
test("every kind has its own words for every moment, warm and cold, and none is broken", () => {
  const r = J(game(), `Object.keys(CHT).map((k,i)=>{const w=P[2*i],c=P[2*i+1];bond(w,k);bond(c,k,1);rise(w);const a=call(w).body;rise(c);return{k,a,b:call(c).body,yes:hoSay(w,"yes"),no:hoSay(w,"no"),V:Object.values(HOV[k]).flat().join(" ")}})`);
  assert.equal(r.length, 7);
  for (const f of ["yes", "no"]) assert.equal(new Set(r.map(x => x[f])).size, 7);
  assert.equal(new Set(r.map(x => x.a.split("“")[1].slice(0, 30))).size, 7); assert.equal(new Set(r.map(x => x.b.split("“")[1].slice(0, 30))).size, 7);
  for (const x of r) { assert.doesNotMatch(x.a + x.b + x.yes + x.no, /undefined|null|NaN|%c/, x.k); assert.match(x.b, /In 2029, you gave me your word on Rail Act, and you broke it/); assert.doesNotMatch(x.V, /—|\butilize\b/); }
  const careful = r.find(x => x.k == "keeper").V; assert.doesNotMatch(careful, /[a-z]’(s|t|re|ll|ve|d|m)\b/, "a careful speaker does not clip words");
});
test("a favor kept for a bill buys one signature through the ordinary request, and only within reach", () => {
  for (const [gap, ok] of [[1.7, true], [2.6, false]]) {
    const r = J(game(), `(()=>{const a=P[0];bond(a);rise(a);inboxAct(call(a).id,"favor");const d0=G.dl.filter(d=>d.k=="favor"&&d.st=="open").length,b=bill(${gap});const veto=vetoes(G.gov,b,bv(b,b.ver[b.ch]||b.p));signAsk(b.id);const it=G.inbox.find(i=>i.k=="sign"&&i.bill==b.id),ids=it?it.opts.map(o=>o.id):[],body=it?it.body:"";if(ids.includes("old"))inboxAct(it.id,"old");const t0=JSON.stringify(b.p);
      signAsk(b.id);return{d0,veto,ids,labels:it?it.opts.map(o=>o.l).join("|"):"",body,res:it&&it.res,fav:G.dl.filter(d=>d.k=="favor").map(d=>d.st),sign:G.dl.filter(d=>d.k=="sign"&&d.bill==b.id&&d.st=="open").length,say:hoSay(a,"no")}})()`);
    assert.ok(!r.ids.length || !/Strike #/.test(r.labels)); assert.equal(r.d0, 1); assert.equal(r.veto, true, "the test needs a bill the governor would veto"); assert.equal(r.ids.includes("old"), ok);
    if (ok) { assert.deepEqual(r.fav, ["kept"]); assert.equal(r.sign, 1); assert.match(r.res, /will sign “School Aid Act” as it stands/); } else { assert.deepEqual(r.fav, ["open"]); assert.equal(r.sign, 0); }
  }
});
test("the promised signature is honored at the desk", () => {
  const r = J(game(), `(()=>{const a=P[0];bond(a);rise(a);inboxAct(call(a).id,"favor");const b=bill(1.7);signAsk(b.id);inboxAct(G.inbox.find(i=>i.k=="sign").id,"old");b.st="exec";b.fin=b.ver[b.ch]||b.p;const v=vetoes(G.gov,b,bv(b,b.fin));execStep(b);return{v,st:b.st,d:G.dl.find(d=>d.k=="sign").st}})()`);
  assert.deepEqual(r, { v: true, st: "law", d: "kept" });
});
test("a grudge leaves only the highest price, until the player admits a part in it; a deep one takes more than that", () => {
 for (const deep of [0, 1]) {
  const r = J(game(), `(()=>{const deep=${deep};const a=P[0];const alts=[{a:1,gain:.2},{a:2,gain:.7}];bond(a,"keeper",1);a.mem.forEach(e=>e.w*=deep?1:.5);relOf(a);a.rv=1;rise(a);const it=call(a),t=it.t,ids=it.opts.map(o=>o.id),cold=hoStiff(a,alts).map(x=>x.a),H=hoPersonH(a),c0=G.cap;inboxAct(it.id,"mend");const mid=hoTie(a);return{t,ids,cold,H,cap:c0-G.cap,mid,warm:hoStiff(P[1],alts).map(x=>x.a),after:hoStiff(a,alts).length,rv:!!a.rv}})()`);
  assert.match(r.t, /has not forgotten$/); assert.deepEqual(r.ids, ["well", "mend", "none"]); assert.deepEqual(r.cold, [2]); assert.deepEqual(r.warm, [1, 2]);
  assert.match(r.H, /a signature from them costs more/); assert.equal(r.cap, 1); assert.equal(r.rv, false); assert.deepEqual([r.mid, r.after], deep ? [-1, 1] : [0, 2]);
 }
});
test("a visit takes a slot and raises public pressure on the issue shown; it never happens once they have left office", () => {
  for (const gone of [0, 1]) {
    const r = J(game(), `(()=>{const a=P[0];bond(a);rise(a);inboxAct(call(a).id,"visit");hoTick();const early=G.inbox.some(i=>i.sub=="visit");${gone ? "setExec('gov',P[1],'defeated');" : ""}G.n.q++;hoTick();hoTick();const V=G.inbox.filter(i=>i.sub=="visit"),it=V[0];if(!it)return{early,n:0,v:!!G.ho.v};const k=it.opts[0].id.slice(2),s0=G.sal[k]||0,c0=G.cap;inboxAct(it.id,it.opts[0].id);return{early,n:V.length,cap:c0-G.cap,up:+((G.sal[k]||0)-s0).toFixed(2),v:!!G.ho.v,k:!!CATS[k]}})()`);
    assert.deepEqual(r, gone ? { early: false, n: 0, v: false } : { early: false, n: 1, cap: 1, up: 1.2, v: false, k: true });
  }
});
test("a name put forward is remembered by the colleague, who keeps their seat", () => {
  const r = J(game(), `(()=>{const a=P[0];bond(a);rise(a);const c=who(hoOf(a.id).c),r0=relPeek(c);inboxAct(call(a).id,"name");return{up:relPeek(c)>r0,m:c.mem.slice(-1)[0].t,ch:chOf(c)===CH,p:c.p===a.p,nm:a.nm}})()`);
  assert.deepEqual(r, { up: true, m: `you put their name forward with Governor ${r.nm}`, ch: true, p: true, nm: r.nm });
});
test("backing a friend's run puts them in the field and helps; running yourself afterward breaks your word", () => {
  const r = J(game(11, "OH"), `(()=>{G.n.q=12;G.gov.tm=2;G.gov.p=G.me.p;const a=P.find(m=>eligible(m,"gov"));P.forEach(m=>{m.mem=[];relOf(m)});bond(a);a.yrs=6;a.amb=.8;a.sc=0;const plain=JSON.stringify(buildContest("gov",Y0(),{npc:1}).hop.D.map(m=>m.id));hoRunAsk();hoRunAsk();const L=G.inbox.filter(i=>i.sub=="run"),it=L[0];inboxAct(it.id,"back");const e1=G.ho.run.e;const C=buildContest("gov",Y0(),{npc:1});const o={n:L.length,who:it.mid===a.id,was:JSON.parse(plain).includes(a.id),field:C.hop.D.includes(a),end:C.cs[a.id].end,e1,lead:(()=>{const l=G.ld[CH],k=l.lead;l.lead=0;const v=hoWord();l.lead=k;return v})(),size:C.hop.D.length};G.run="gov";hoTick();o.mem=a.mem.slice(-1)[0].t;o.run=!!G.ho.run;return o})()`);
  assert.deepEqual(r, { n: 1, who: true, was: false, field: true, end: .4, e1: .4, lead: .8, size: 3, mem: "you backed them for governor, and then ran yourself", run: false });
});
test("no former President becomes a governor's candidate; one who already governs in an older save is named as such", () => {
  const r = J(game(), `(()=>{const x=nmem(0,"D");Object.assign(x,{hi:3,pt:1,yrs:12,amb:.95,cash:90,out:{q:4,how:"retired"}});bornAt(x,55);G.pool[x.id]=x;const gov=hopefuls("gov","D",5,false).includes(x);bond(x);rise(x);return{gov,b:call(x).body,H:hoPersonH(x),plain:hoPersonH(P[5])}})()`);
  assert.equal(r.gov, false); assert.match(r.b, /governor of Ohio, after having been President\./); assert.match(r.H, /was President before this/); assert.equal(r.plain, "");
});
test("when the friend loses, the party rival who became governor holds it against the player; the other party’s winner hardly does", () => {
 for (const own of [1, 0]) {
  const r = J(game(), `(()=>{const a=P[0],w=own?P[3]:members(CH).find(m=>!m.P&&m.p!==G.me.p),alts=[{a:1,gain:.2},{a:2,gain:.7}];w.mem=[];relOf(w);bond(a);G.ho.run={id:a.id,yr:Y0(),g:G.gov.id,e:.8};setExec("gov",w,"defeated");hoTick();const it=call(w),o={rel:relPeek(w)<=-6,tie:hoTie(w),stiff:hoStiff(w,alts).length,t:it?it.body:"",run:!!G.ho.run,nm:a.nm};if(it){G.cap=3;inboxAct(it.id,"mend");o.after=hoTie(w)}return o})()`.replace(/own\?/, own + "?"));
  assert.equal(r.run, false); assert.equal(r.tie, own ? -1 : 0); assert.equal(r.stiff, own ? 1 : 2); assert.equal(r.rel, !!own);
  if (own) { assert.ok(r.t.includes(`you backed ${r.nm} against me for governor`), r.t); assert.equal(r.after, 0); } else assert.equal(r.t, "");
 }
});
test("the race is remembered with its own year, though the winner takes office the year after", () => {
  const r = J(game(), `(()=>{const a=P[0],w=P[3];w.mem=[];relOf(w);bond(a);G.ho.run={id:a.id,yr:2030,g:G.gov.id,e:.4};G.n.q=16;setExec("gov",w,"defeated");hoTick();return call(w).body})()`);
  assert.match(r, /In 2030, you backed/); assert.doesNotMatch(r, /2031/);
});
test("a former President who already governs faces a contested election, and leaves at the term limit", () => {
  const r = J(game(), `(()=>{const x=nmem(0,"D");Object.assign(x,{hi:3,pt:1,yrs:12,amb:.95,cash:90});bornAt(x,55);G.pool[x.id]=x;setExec("gov",x,"defeated");const go=(tm)=>{x.tm=tm;const C=buildContest("gov",2030,{npc:1});return{runs:C.runs,inn:C.hop.D.includes(x),n:C.hop.D.length+C.hop.R.length}};const cap=govCap(G.home);return{cap,a:go(1),b:go(cap)}})()`);
  assert.equal(r.cap, 2); assert.deepEqual([r.a.runs, r.a.inn], [true, true]); assert.ok(r.a.n >= 4, String(r.a.n)); assert.deepEqual([r.b.runs, r.b.inn], [false, false]);
});
test("the card says what is at stake before the player chooses", () => {
  const r = J(game(), `(()=>{G.n.q=12;G.gov.tm=2;G.gov.p=G.me.p;const a=P.find(m=>eligible(m,"gov"));P.forEach(m=>{m.mem=[];relOf(m)});bond(a);a.yrs=6;a.amb=.8;a.sc=0;hoRunAsk();return itemH(G.inbox.find(i=>i.sub=="run"))})()`);
  assert.match(r, /the slots are gone whoever wins/); assert.match(r, /rival from your own party becomes governor, they will hold it against you/); assert.match(r, /If the other party wins, you lose only the slots/);
});
test("campaigning beside the friend costs three slots and counts for more", () => {
  const r = J(game(), `(()=>{G.n.q=12;G.gov.tm=2;G.gov.p=G.me.p;const a=P.find(m=>eligible(m,"gov"));P.forEach(m=>{m.mem=[];relOf(m)});bond(a);a.yrs=6;a.amb=.8;a.sc=0;hoRunAsk();const it=G.inbox.find(i=>i.sub=="run");G.cap=2;inboxAct(it.id,"road");const no=it.st;G.cap=4;inboxAct(it.id,"road");return{no,cap:G.cap,e:G.ho.run.e}})()`);
  assert.deepEqual(r, { no: "open", cap: 1, e: .8 });
});
test("an older save with a former President as governor plays on: they load, serve and lose or leave only by an election", () => {
  const r = J(game(), `(()=>{const x=nmem(0,"D");Object.assign(x,{hi:3,pt:1,yrs:12,amb:.95,cash:90});bornAt(x,55);G.pool[x.id]=x;setExec("gov",x,"defeated");delete G.ho;const ok=loadText(saveText()),id=x.id,seen=[];const g=G.gov;const same=g.id===id&&g===G.pool[id];for(let i=0;i<12;i++){const was=G.gov.id,q=G.n.q;G.mm=[];if(G.en)enClose();tick(1);if(G.gov.id!==was)seen.push([q%4,!!who(id),!!(who(id).out||who(id).now)])}return{ok:!!ok,same,alive:!!who(id)&&who(id).nm===g.nm,seen,gov:!!G.gov.nm}})()`);
  assert.equal(r.ok, true); assert.equal(r.same, true); assert.equal(r.alive, true); assert.equal(r.gov, true);
  assert.ok(r.seen.length <= 2); for (const s of r.seen) assert.deepEqual(s, [2, true, true], "the office changes hands only at the election, and the person is still known");
});
test("an older save in the middle of a governor’s race against a former President finishes that race", () => {
  const r = J(game(), `(()=>{G.n.q=12;const x=nmem(0,"R");Object.assign(x,{hi:3,pt:1,yrs:12,amb:.95,cash:90,out:{q:4,how:"retired"}});bornAt(x,55);G.pool[x.id]=x;G.run="gov";G.camp=buildContest("gov",Y0());const C=G.camp;C.hop.R=[x];C.cs[x.id]=csNew(C,x);delete G.ho;const ok=loadText(saveText()),id=x.id,D=G.camp,inR=D.hop.R[0]===G.pool[id];const yr=D.yr,cid=D.id;let end=null;for(let i=0;i<4&&!end;i++){G.mm=[];tick(1);if(D.res)end=D.res}
    return{ok:!!ok,inR,nom:D.nom.R&&D.nom.R.id===id,done:!!end,sh:end&&end.sh>0&&end.sh<100,known:!!who(id),gov:!!G.gov.nm}})()`);
  assert.deepEqual(r, { ok: true, inR: true, nom: true, done: true, sh: true, known: true, gov: true });
});
test("a favor from the executive ends with the office; silence is noted; nothing is random; drawing and saving change nothing", () => {
  const g = game(), r = J(g, `(()=>{const a=P[0],b=P[1];bond(a);const r0=R;rise(a);const same=r0===R;inboxAct(call(a).id,"favor");const s0=JSON.stringify(G);hoPersonH(a);chBoxH(a);fvLedgerH();const pure=JSON.stringify(G)===s0;bond(b);rise(b);G.n.q+=3;expireInbox();return{same,pure,fav:G.dl.find(d=>d.k=="favor").st,res:call(b).res,a:hoOf(b.id).a}})()`);
  assert.equal(r.pure, true); assert.equal(r.fav, "void"); assert.match(r.res, /never called back/); assert.equal(r.a, "no");
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/highoffice.js"), "utf8").replace(/\/\/.*$/gm, ""); assert.doesNotMatch(src, /\brnd\(|Math\.random|\bgs\(\)/);
  const s = J(g, `(()=>{const t=saveText(),L=JSON.stringify(G.ho),ok=loadText(t);return{ok:!!ok,same:JSON.stringify(G.ho)===L}})()`); assert.deepEqual(s, { ok: true, same: true });
});
