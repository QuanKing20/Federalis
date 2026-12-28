"use strict";
// What people say over a long career (src/voices.js): nobody runs out of lines after one meeting, a story is told once, and people remember that they have asked before.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
const KINDS = ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"];
function game(sd = 11) {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;tick(1);G.inbox=[];G.mm=[];G.dl=[];G.ob=[];G.cap=9;G.n.q=20;
   globalThis.P=members(pch()).filter(m=>!m.P);P.forEach(m=>{m.mem=[];m.rel=0;delete m.vxu;delete m.tl});
   globalThis.bill=(t,o)=>{const b=mkB(t,[{t:"sp",k:"edu",d:1}],o||{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);b.st="calendar";return b};
   globalThis.meet=(m,b)=>{G.met={};G.cap=9;G.cv=null;talk(m.id,b.id);const L=G.cv.lines.slice(),o=G.cv.opts.map(x=>x.id);G.cv=null;return{L,o}};`);
  return g;
}
const TABLES = `({VX,VXMEM,VXOBJ,VXASK,VXAGAIN,VXAGAIN2,VXPULL,VXWHY,VXPAST,VXLAW,VXSTAGE,VXSAME,VXCRED,VXSHAKY})`;
const walk = `(x,k,out)=>{if(typeof x=="string")out.push([k,x]);else if(typeof x=="function")out.push([k,x("the text changes","vote yes")]);else for(const i in x)walk(x[i],k||(CHT[i]?i:""),out);return out}`;
test("every kind has its own lines for everything, none shared, in the style of the game", () => {
  const g = game(), all = J(g, `(()=>{const walk=${walk};return walk(${TABLES},"",[])})()`);
  assert.ok(all.length > 480, "lines: " + all.length); assert.deepEqual([...new Set(all.map(x => x[0]))].sort(), KINDS.slice().sort());
  const seen = new Map(); for (const [k, t] of all) { assert.ok(!seen.has(t), `said by ${seen.get(t)} and ${k}: ${t}`); seen.set(t, k);
    assert.doesNotMatch(t, /[—!]|--|undefined|'/, t); if (k === "keeper") assert.doesNotMatch(t, /’(t|m|re|ve|ll|d)\b/, t); assert.match(t, /[.?!]$|%[bB]|^[a-z]|^%b|^I (was|wrote)/, t); }
  for (const k of KINDS) for (const w of ["yes", "word", "no", "bye", "lean", "thx", "push", "softY", "softN", "half", "end", "fix", "far", "L", "R"]) assert.ok(g.run(`vxPool({chr:"${k}"},"${w}").length`) >= 2, `${k} ${w}`);
});
test("a person uses every line they have before saying one again, and two of a kind do not say the same thing in a row", () => {
  for (const k of KINDS) {
    const r = J(game(), `(()=>{const [a,b]=P;a.chr=b.chr="${k}";const n=vxPool(a,"no").length,A=[];for(let i=0;i<n*2;i++)A.push(chVoice(a,"no",7));const x=chVoice(a,"softN",7),y=chVoice(b,"softN",7);return{n,A,x,y}})()`);
    assert.ok(r.n >= 4, k); assert.equal(new Set(r.A.slice(0, r.n)).size, r.n); assert.equal(new Set(r.A.slice(r.n)).size >= r.n - 1, true); assert.notEqual(r.A[r.n], r.A[r.n - 1]); assert.notEqual(r.x, r.y, k);
  }
});
test("the same story is not told again for four years, small courtesies are not told at all, and nobody says they heard that they heard", () => {
  const r = J(game(), `(()=>{const m=P[0],b=bill("School Aid Act");m.chr="loyalist";m.mem=[{q:18,k:"help",w:9,t:"you agreed to back their Rail Act",b:91,h:9},{q:17,k:"slight",w:-8,t:"heard that you broke your word to a constituency",b:0,h:9},{q:19,k:"help",w:9,t:"gave you a commitment after a good conversation",b:92,h:9},{q:19,k:"help",w:9,t:"thanked you for working with them",b:93,h:9}];relOf(m);
    const out=[];for(let i=0;i<20;i++){m.mem.forEach(e=>e.q=G.n.q-2);out.push(meet(m,b).L.join(" "));G.n.q++}return out})()`);
  const at = re => r.map((t, i) => re.test(t) ? i : -1).filter(i => i >= 0), rail = at(/Rail Act/), word = at(/promise you made in public/);
  assert.ok(rail.length === 2 && rail[1] - rail[0] >= 16, "told in meetings " + rail); assert.ok(word.length >= 1 && word.length <= 2, "" + word);
  assert.ok(!r.some(t => /good conversation|thanked me|I heard that you broke|constituency/.test(t)), r.join("\n"));
});
test("asked about the same bill again, they say that they were asked before, and notice when it has changed", () => {
  for (const k of KINDS) {
    const r = J(game(), `(()=>{const m=P[0],b=bill("School Aid Act");m.chr="${k}";const V0=V;V=(x,y,o)=>{if(x!==m)return V0(x,y,o);if(o)o.push(["ideo",-1,"it goes against what they believe"]);return -1};const a=meet(m,b).L.join(" ");G.n.q++;const c=meet(m,b).L.join(" ");G.n.q++;b.am=1;const d=meet(m,b).L.join(" ");V=V0;return{a,c,d,S:VXSAME["${k}"]}})()`);
    const has = (t, L) => L.some(x => t.includes(x)); assert.ok(!has(r.a, r.S.flat()), k + " first: " + r.a); assert.ok(has(r.c, r.S[0]), k + " second: " + r.c); assert.ok(has(r.d, r.S[1]), k + " changed: " + r.d);
  }
});
test("someone who doubts the player's word names the promise that was broken", () => {
  for (const k of KINDS) {
    const r = J(game(), `(()=>{const m=P[0];m.chr="${k}";const none=vxObj(m,"word");G.dl=[{id:1,by:"me",k:"pledge",st:"broken",q:4,end:10,t:"act on housing for Ann Lee"},{id:2,by:"me",k:"pledge",st:"broken",q:4,end:12,t:"support Rail Act (pledge to the Teachers’ Union)"}];return{none,L:vxObj(m,"word")}})()`);
    assert.equal(r.none.length, 1); assert.ok(r.L.length >= 2); for (const t of r.L) { assert.match(t, /support Rail Act/); assert.doesNotMatch(t, /\(|%d/); }
  }
});
test("a second request remembers the first: refused, honored or broken, each brought up once", () => {
  const ask = (mem) => J(game(), `Object.keys(CHT).map((k,i)=>{const m=P[i];m.chr=k;m.mem=${mem};const c=()=>post("ask",{key:"t"+i+"_"+G.iid,mid:m.id,sub:"trade",t:"x",body:"Asks."}).body;return[k,c(),c()]})`);
  const L = J(game(), "[VXAGAIN,VXAGAIN2]");
  for (const [w, t] of [["no", "you declined their request (Ann asks you to back “Rail Act”)"], ["yes", "you kept your word: vote for Rail Act"], ["broke", "you broke your word: vote for Rail Act"]])
    for (const [k, a, b] of ask(`[{q:15,k:"x",w:1,t:${JSON.stringify(t)},b:0}]`)) { const S = [L[0][w][k], ...L[1][w][k]]; assert.ok(S.some(s => a.includes(s)), `${k} ${w}: ${a}`); assert.ok(!S.some(s => b.includes(s)), `${k} said it twice: ${b}`); }
  const e = J(game(), `[enAsked({mem:[{q:9,t:"you declined their request (Ann wants your endorsement)"}]}),enAsked({mem:[{q:9,t:"you endorsed their campaign"}]}),enAsked({mem:[{q:9,t:"you declined their request (Ann asks you to back X)"}]})]`);
  assert.deepEqual(e, ["They asked you once before, in 2029, and you declined.", "They asked you once before, in 2029, and you endorsed them.", ""]);
});
test("nobody asks for a vote the player has already promised", () => {
  const r = J(game(), `(()=>{const [a,s,z]=P,b=bill("Rail Act",{id:s.id,p:s.p}),V0=V;V=(x,y,o)=>x===a?1:V0(x,y,o);G.bills=G.bills.filter(x=>x===b);const go=()=>{G.inbox=[];G.ob=[{id:3,cr:a.id,db:0,kind:"vote",st:"open",q:10}];worldTick();return G.inbox.some(i=>i.ob===3)},before=go();G.dl=[{id:9,by:"me",k:"trade",mid:s.id,bill:b.id,st:"open",q:19,t:"vote for Rail Act"}];const after=go();V=V0;return{before,after}})()`);
  assert.deepEqual(r, { before: true, after: false });
});
test("a law many people passed is told differently by each kind, and what only two people did comes first", () => {
  const r = J(game(), `Object.keys(CHT).map((k,i)=>{const m=P[i];m.chr=k;m.mem=[{q:8,k:"ally",w:9,t:"stood with you to pass Roads Act",b:91,h:9},{q:9,k:"ally",w:9,t:"stood with you to pass School Act",b:92,h:9}];const two=gbLines(m,0);m.mem.push({q:12,k:"ally",w:4,t:"you campaigned at their side",b:0,h:9});return[two,gbLines(m,0)]})`);
  assert.equal(new Set(r.map(x => x[0])).size, 7); for (const [two, one] of r) { assert.match(two, /^In 2029, .*Roads Act.*School Act/s); assert.doesNotMatch(two, /I stood with you to pass|%/); assert.match(one, /In 2030, you campaigned at my side\./); }
});
test("at most two people offer to speak in one campaign, in their own words, and the second time they remember the first", () => {
  const r = J(game(), `(()=>{const L=P.filter(m=>m.p===G.me.p).slice(0,3);L.forEach((m,i)=>{m.chr=["keeper","climber","homebody","fighter","dealer"][i];m.mem=[{q:8,k:"help",w:9,t:"you agreed to back their Rail Act",b:91,h:9},{q:12,k:"kept",w:9,t:"you kept your word: vote for Clean Water Act",b:92,h:9}];relOf(m);const M=members(pch()),j=M.indexOf(m);retire(m,"retired");M[j]=nmem(0,m.p);IX=null;(G.bye=G.bye||[]).push({id:m.id,q:14,oq:m.out.q,ch:pch(),a:"box"})});
    G.run="seat";ensureCamp(1);const seen=[];for(let q=0;q<4;q++){gbTick();for(const i of G.inbox.filter(x=>x.sub=="stump"&&x.st=="open"&&x.k=="bye")){seen.push([i.mid,i.body]);inboxAct(i.id,"yes");seen[seen.length-1].push(i.res)}G.n.q++}
    const id=G.camp.id;G.camp.id=id+1000;G.camp.en={};for(const k in G.camp.cs)G.camp.cs[k].el=[];const again=[];for(let q=0;q<3;q++){gbTick();for(const i of G.inbox.filter(x=>x.sub=="stump"&&x.st=="open"&&x.k=="bye")){again.push([i.mid,i.body]);inboxAct(i.id,"no")}G.n.q++}return{seen,again}})()`);
  assert.equal(r.seen.length, 2, JSON.stringify(r)); assert.ok(r.seen.every(x => !/Put me in front of a room/.test(x[1]) && /In 20/.test(x[1]))); assert.notEqual(r.seen[0][2].replace(/^\S+ \S+/, ""), r.seen[1][2].replace(/^\S+ \S+/, ""));
  const back = r.again.filter(x => r.seen.some(s => s[0] === x[0])); assert.equal(r.again.length, 2); assert.ok(!r.seen.some(x => x[0] === r.again[0][0]), "somebody new goes first"); assert.equal(back.length, 1); back.forEach(x => assert.match(x[1], /in 203\d/));
});
test("a constituent who was promised something says what became of it, once", () => {
  const r = J(game(), `(()=>{const c={id:4,lc:2},f=()=>vxConPast(c);const none=f();G.dl=[{id:7,by:"me",k:"pledge",cid:4,st:"broken",q:9,end:15,t:"act on welfare for Ann Lee"}];const a=f(),b=f();G.dl[0].st="kept";const k=f();c.ck=1;const s=f(),z=f();return{none,a,b,k,s,z,V:VXCON}})()`);
  const is = (t, L) => L.some(x => t === x + " "); assert.equal(r.none, ""); assert.ok(is(r.a, r.V.broken), r.a); assert.equal(r.b, ""); assert.ok(is(r.k, r.V.kept)); assert.ok(is(r.s, r.V.solved)); assert.equal(r.z, "");
});
test("someone who was turned away as a pupil does not ask again", () => {
  const r = J(game(), `(()=>{const out=[];for(const told of[0,1]){G.inbox=[];let hit=0;const me=G.me;me.yrs=9;wrS().pr=[];P.forEach(m=>{m.yrs=1;m.p=me.p;m.ideo=me.ideo;m.mem=told?[{q:10,k:"note",w:-.4,t:"you turned them down when they asked for guidance",b:0}]:[]});for(let q=20;q<80;q+=2){G.n.q=q;G.inbox=[];wrTick();if(G.inbox.some(i=>i.sub=="mentee"))hit++}out.push(hit)}return out})()`);
  assert.ok(r[0] > 0, "the test needs somebody to ask"); assert.equal(r[1], 0);
});
test("twelve meetings with one person: no sentence is heard more than three times", () => {
  for (const k of KINDS) {
    const L = J(game(), `(()=>{const m=P[0];m.chr="${k}";const V0=V;V=(x,y,o)=>{if(x!==m)return V0(x,y,o);if(o)o.push(["ideo",-1,"it goes against what they believe"]);return -1};const out=[];let b=bill("School Aid Act");for(let i=0;i<12;i++){if(i%3==0)b=bill("School Aid Act "+i);G.met={};G.cap=9;G.cv=null;talk(m.id,b.id);cvAct("soft");out.push(...G.cv.lines.filter(t=>t.startsWith(m.nm+": ")).map(t=>t.slice(m.nm.length+3,-1)));G.n.q++}V=V0;return out})()`), n = {};
    for (const t of L) for (const s of t.split(/(?<=[.?!]) /)) if (s.length > 12) n[s] = (n[s] || 0) + 1;
    const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; assert.ok(L.length >= 24); assert.ok(top[1] <= 3, `${k}: ${top[1]}× ${top[0]}`);
  }
});
test("drawing a screen uses up nothing, and a save without any of this loads unchanged and plays on", () => {
  const r = J(game(), `(()=>{const m=P[0],b=bill("School Aid Act");m.chr="dealer";m.chk=2;meet(m,b);const s=saveText();chBoxH(m);chOpen(m);chObjTxt(m,1,3);objOf(m,b,b.p);chShaky(m,b,{q:0});chPrice(m,b,1);const pure=saveText()===s;delete G.vx;for(const x of CHALL.flatMap(members)){delete x.vxu;delete x.tl;delete x.vxb;delete x.ak}const old=saveText();loadText(old);const same=saveText()===old;for(let i=0;i<3;i++)tick();return{pure,same,q:G.n.q}})()`);
  assert.deepEqual([r.pure, r.same, r.q], [true, true, 23]);
});
