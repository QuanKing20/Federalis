"use strict";
// People you remember (src/living.js): the line on a card, earned names, wants, biographies, promises that come back, and the retired paintings.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const start = (o = {}) => { const g = runtime(ROOT, FLAGS); g(`render=()=>{};startFresh();newGame(${JSON.stringify({ st: "PA", pt: "D", sd: 14, nm: "Dana Whitfield", start: "office", age: 40, se: "safe", ...o })});G.intro=0;MN.on=0;G.inbox=[]`); return g; };
const J = (g, s) => JSON.parse(g(`JSON.stringify(${s})`)), M = `members("SH").filter(m=>!m.P)`;
const bill = (t = "Clean Water Act") => `(()=>{const b={id:9001,t:${JSON.stringify(t)},sp:G.me,ch:"SH",org:"SH",lvl:"S",st:"calendar",qn:G.n.q,p:G.bills[0].p,ver:{SH:G.bills[0].ver.SH},cmt:{},hist:[],cm:G.bills[0].cm};G.bills.push(b);return b})()`;

test("the line on a card says what happened, in its year, and grows old with it", () => {
  const g = start(), line = (k, w, t, age = 0) => J(g, `(()=>{const m=${M}[3];m.mem=[];m.rel=0;G.n.q=2;remember(m,${JSON.stringify(k)},${w},${JSON.stringify(t)},0);G.n.q=2+${age};return lvLine(m)})()`);
  assert.match(line("betray", -14, "you broke your word: vote for Clean Water Act", 2), /that you broke your promise to vote for Clean Water Act\.$/);
  assert.match(line("betray", -14, "you broke your word: vote for Clean Water Act", 24), /^(Has not forgotten|Can still tell you|Keeps bringing up) that you broke .* in 2027\.$/);
  assert.equal(line("help", 2, "endorsed your campaign", 8), "Endorsed your campaign in 2027.");
  assert.equal(line("betray", -8, "broke their promise on your Clean Water Act", 0), "Broke their promise on your Clean Water Act.");
  assert.match(line("note", 2.5, "Avery Dunn vouched for you"), /^Warmer to you since Avery Dunn vouched for you\.$/);
  assert.match(line("help", 6, "backed them in the leadership fight"), / that you backed them in the leadership fight\.$/);
  assert.equal(line("ally", 1.7, "you called to stay in touch"), "", "a courtesy is not a story");
  assert.equal(line("help", 3, "kept the plants available"), "", "a note that never mentions the player is not a line about them");
  assert.equal(J(g, `lvLine(${M}[9])`), "", "nothing happened, so nothing is said");
  assert.equal(J(g, `(()=>{const m=${M}.find(m=>m.p==="D");m.mem=[];for(const[i,y]of[1,1,0].entries())remember(m,"vote",y?3:-.5,(y?"voted for":"voted against")+" your Act "+i,i+1);return lvLine(m)})()`), "Voted for two of your bills and against one.");
});

test("every memory the game can write makes a clean line or none", () => {
  const g = start(), dir = path.join(ROOT, "src"), texts = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/remember\([^,;]+,"[a-z]+",[^,;]+,"([^"]+)"/g)) texts.push(m[1]);
  assert.ok(texts.length > 120, "memories found: " + texts.length);
  const out = J(g, `(${JSON.stringify(texts)}).map(t=>{const m=${M}[3];m.mem=[];m.rel=0;remember(m,"help",4,t,0);return[t,lvLine(m)]})`), said = out.filter(x => x[1]);
  assert.ok(said.length > 90, "lines: " + said.length);
  for (const [t, l] of said) { assert.match(l, /^[A-Z].*\.$/, t); assert.doesNotMatch(l, /undefined|%|that they |that that|\byou you\b|!/, t + " -> " + l); assert.match(l, /\byou\b|\byour\b/i, t + " -> " + l); }
});

test("a name is earned by something counted, once, and the reason is true", () => {
  const g = start(); g(`for(const c of CHALL)for(const m of members(c)){delete m.nk;delete m.pb;delete m.hb;m.kept=0;m.car=[]}G.fav=[];G.n.q=30;G.news=[]`);
  assert.equal(J(g, `(lvNames(),CHALL.flatMap(c=>members(c)).filter(m=>m.nk).length)`), 0, "nobody is named for nothing");
  const r = J(g, `(()=>{const L=${M},m=L[5],x=L[6];m.pb=[9,14];x.pb=[8,14];lvNames();lvNames();return{m:m.nk,x:x.nk||null,news:G.news.map(n=>n.h||n[1]||"").filter(h=>/They call/.test(h)),n:lvNick(m),p:m.p,car:m.car.map(e=>e.t)}})()`);
  assert.equal(r.n, "The Holdout"); assert.equal(r.m.h, `Broke with the ${r.p == "D" ? "Democrats" : "Republicans"} on 9 of 14 party-line votes.`);
  assert.equal(r.x, null, "one Holdout in a chamber at a time"); assert.equal(r.news.length, 1, "the papers hear of it once"); assert.ok(r.car.some(t => /The Holdout/.test(t)));
  const l = J(g, `(()=>{const m=${M}[8];m.mem=[];G.n.q=10;remember(m,"betray",-14,"you broke your word: vote for Clean Water Act",0);const one=(lvNames(),m.nk||null);G.n.q=18;remember(m,"betray",-14,"you broke your word: vote for School Roof Act",0);lvNames();return{one,h:m.nk.h,k:lvNick(m),card:lvCardH(m),file:lvFileH(m)}})()`);
  assert.equal(l.one, null); assert.equal(l.k, "The Ledger"); assert.match(l.h, /vote for Clean Water Act in 2029 and vote for School Roof Act in 2031/);
  assert.match(l.card, /“The Ledger”/); assert.match(l.file, /How they got the name/);
  assert.match(J(g, `(()=>{const m=${M}[9];m.nm="<b>X</b> Y";m.nk={k:"ledger",q:1,h:"<img src=x>"};return lvFileH(m)+lvCardH(m)})()`), /^(?!.*<img)(?!.*<b>X)/s, "names and reasons are escaped");
});

test("breaks with the party are counted only on party-line votes", () => {
  const g = start(), r = J(g, `(()=>{const D=${M}.filter(m=>m.p=="D").slice(0,5),R=${M}.filter(m=>m.p=="R").slice(0,5),L=[...D,...R];for(const m of L)delete m.pb;const b={id:77,t:"X"},go=v=>{L.forEach((m,i)=>m.v=v[i]);recVote(L,b,new Set())};
    go([1,1,1,1,0,0,0,0,0,1]);go([1,1,1,0,0,1,1,1,1,0]);go([1,1,1,2,3,0,0,0,0,0]);return L.map(m=>m.pb)})()`);
  assert.deepEqual(r, [[0, 2], [0, 2], [0, 2], [0, 1], [1, 1], [0, 2], [0, 2], [0, 2], [0, 2], [1, 2]]);
});

test("names stay rare, and a career with them is the same every time", () => {
  const run = () => { const g = start({ st: "TX", sd: 3, pt: "R" }); for (let i = 0; i < 32; i++) g("G.inbox=[];tick(1)"); return J(g, `CHALL.map(ch=>[members(ch).length,members(ch).filter(m=>m.nk).map(m=>[m.id,m.nk])])`); };
  const a = run(); assert.deepEqual(a, run());
  const n = a.reduce((x, c) => x + c[1].length, 0); assert.ok(n >= 3, "somebody earned a name in eight years: " + n);
  for (const [size, L] of a) { assert.ok(L.length <= Math.max(4, size * .05), L.length + " of " + size); assert.equal(new Set(L.map(x => x[1].k)).size, L.length); }
});

test("what they want shows only once the player has learned it", () => {
  const g = start(), r = J(g, `(()=>{const m=${M}.find(m=>!m.mt&&!m.chk&&!chKnown(m));m.mem=[];m.gl=[];m.obj={k:"policy",cat:"hou"};const a=lvWant(m);m.wnt=1;const b=lvWant(m);m.obj={k:"chair",com:G.cm.SH[0].id};G.cm.SH[0].chair=m.id;const c=lvWant(m);G.cm.SH[0].chair=-1;return[a,b,c,lvWant(m)]})()`);
  assert.equal(r[0], ""); assert.equal(r[1], "a law on housing"); assert.match(r[2], /^to keep the .+ gavel$/); assert.match(r[3], /^to chair the .+ Committee$/);
});

test("biographies differ, fit the job, and never change", () => {
  const g = start(), L = J(g, `${M}.map(m=>[m.job,lvBio(m),bioOf(m),lvBio(m)])`);
  const same = new Map(); for (const [, b] of L) same.set(b, (same.get(b) || 0) + 1);
  assert.equal(Math.max(...same.values()), 1, "no two members share a biography");
  const jobs = J(g, `JOBS.map(j=>j[0].replace(/^retired /,"")).filter(j=>!LVB.job[j])`); assert.deepEqual(jobs, [], "every job has its own details");
  for (const [, b, full, again] of L) { assert.equal(b, again); assert.ok(full.startsWith(b)); assert.doesNotMatch(full, /%|undefined|\ba (?!us|uni)[aeiou]|!/i, full); }
  const g2 = start({ st: "OH", sd: 5 }), A = J(g, `${M}.slice(0,40).map(lvBio)`), B = J(g2, `${M}.slice(0,40).map(lvBio)`); assert.ok(A.filter((x, i) => x === B[i]).length <= 1, "another career has other people");
});

const OLD = (k, t, q0 = 0, q1 = 16) => `(()=>{const L=${M};for(const m of L){m.mem=[];m.rel=0}G.dl=[];G.bills=G.bills.filter(b=>b.sp.id!==0);const b=${bill()};G.n.q=${q0};const bb=dlBv(b),m=L.map(m=>({m,v:V(m,bb)})).sort((a,c)=>Math.abs(a.v)-Math.abs(c.v))[0].m;remember(m,${JSON.stringify(k)},${k == "kept" ? 6 : -14},${JSON.stringify(t)},0);G.n.q=${q1};G.inbox=[];globalThis.__m=m;globalThis.__b=b;lvReturn();return{n:G.inbox.length,it:G.inbox[0]&&{t:G.inbox[0].t,b:G.inbox[0].body,o:G.inbox[0].opts.map(o=>o.id),sub:G.inbox[0].sub},cmt:b.cmt[m.id]||0,rel:relPeek(m)}})()`;
test("a promise broken years ago comes back when the player needs that vote, and the answer counts", () => {
  assert.equal(J(start(), OLD("betray", "you broke your word: vote for School Roof Act", 0, 8)).n, 0, "not after two years");
  const g = start(), r = J(g, OLD("betray", "you broke your word: vote for School Roof Act")); assert.equal(r.n, 1); assert.match(r.it.t, /2027/); assert.match(r.it.b, /School Roof Act/); assert.deepEqual(r.it.o, ["own", "again", "past"]);
  assert.equal(J(g, `(G.n.q+=8,G.inbox=[],lvReturn(),G.inbox.length)`), 0, "each promise comes back once");
  const ans = id => { const g = start(); J(g, OLD("betray", "you broke your word: vote for School Roof Act")); return J(g, `(()=>{G.cap=2;const r=relPeek(__m),it=G.inbox[0];inboxAct(it.id,${JSON.stringify(id)});return{d:relPeek(__m)-r,cap:G.cap,st:it.st,res:it.res,deals:G.dl.filter(d=>d.mid===__m.id).map(d=>d.k+":"+d.by),cmt:__b.cmt[__m.id]||0,s:JSON.parse(JSON.stringify(G.dl)).length}})()`); };
  const own = ans("own"), again = ans("again"), past = ans("past");
  assert.ok(own.d >= 3 && own.cap === 1 && own.st === "done", JSON.stringify(own)); assert.ok(again.deals.includes("cause:me") && again.cap === 2, JSON.stringify(again)); assert.ok(past.d < 0 && past.st === "done", JSON.stringify(past));
  const g3 = start(); J(g3, OLD("betray", "you broke your word: vote for School Roof Act")); assert.ok(J(g3, `(()=>{const r=relPeek(__m);G.n.q=G.inbox[0].due+1;const w=relPeek(__m);expireInbox();return[G.inbox[0].res,(__m.mem.slice(-1)[0]||{}).w]})()`)[1] < 0, "silence is an answer too");
});
test("a promise kept years ago is worth a vote, and both are said in a meeting", () => {
  const g = start(), r = J(g, OLD("kept", "you kept your word: vote for School Roof Act")); assert.equal(r.it.sub, "oldkept"); assert.equal(r.cmt, 1); assert.match(r.it.b, /2027/);
  for (const [k, t] of [["betray", "you broke your word: vote for School Roof Act"], ["kept", "you kept your word: vote for School Roof Act"], ["betray", "broke their promise on your School Roof Act"]])
    for (const T of ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"]) { const s = J(g, `(()=>{const m=${M}[7];m.chr=${JSON.stringify(T)};m.mt=2;m.oq=[];m.mem=[];G.n.q=0;remember(m,${JSON.stringify(k)},-9,${JSON.stringify(t)},0);G.n.q=20;const a=chPast(m);lvSpend(m,a.old);const b=chPast(m);return[a.t,b?b.k:""]})()`); assert.match(s[0], /2027/, T); assert.doesNotMatch(s[0], /%|undefined|!/); assert.ok(!/^old/.test(s[1]), "said once"); }
});

test("screens only read, and a career with all of this opens again unchanged", () => {
  const g = start(); for (let i = 0; i < 10; i++) g("tick(1)");
  assert.ok(g(`(()=>{const a=JSON.stringify(G);${M}.forEach(m=>{personCardH(m,"x");proH(m);lvFileH(m)});officePeopleH();return JSON.stringify(G)===a})()`));
  assert.ok(g(`(()=>{${M}[2].nk={k:"gold",q:3,h:"Three promises."};${M}[2].oq=[1];const t=saveText();const n=${M}[2].id;loadText(t);const m=who(n);return m.nk.k==="gold"&&m.oq[0]===1&&saveText()===t})()`), "saved and opened");
});

test("retired paintings: never handed out in a new career, kept where somebody already has one", () => {
  const six = ["studio0015", "studio0017", "studio0018", "studio0019", "studio0024", "studio0028"], g = start({ st: "GA", sd: 10 });
  assert.deepEqual(J(g, `[...CAST_RETIRED]`), six); assert.equal(J(g, `PFL.filter(e=>CAST_RETIRED.has(e.i)).length`), 6, "the paintings themselves are still there");
  g(`${M}.forEach(m=>remember(m,"help",3,"you signed their bill",0))`); const used = J(g, `Object.values(G.cast.f)`); assert.ok(used.length > 80, "painted: " + used.length); assert.ok(!used.some(f => six.includes(f)));
  assert.ok(J(g, `(()=>{delete G.cast.rt;return castLib().length===PFL.length})()`), "a career from before keeps the whole library");
  assert.equal(J(g, `(()=>{const id=+Object.keys(G.cast.f)[0];G.cast.f[id]="studio0017";const t=saveText();loadText(t);tick(1);return G.cast.f[id]})()`), "studio0017");
});

test("one event is not the same sentence on every card, habits are spread out, and independents are described as independents", () => {
  const g = start(), r = J(g, `(()=>{const L=${M},out=L.map(m=>{const old=m.mem;m.mem=[];m.rel=0;remember(m,"help",1.5,"stood with you on Clean Water Act, a vote that came down to one",0);const t=lvLine(m);m.mem=old;return t}),n={};for(const m of L){const k=lvAt(m,26,LVB.note);n[k]=(n[k]||0)+1}return{out:[...new Set(out)],n:Object.values(n),people:L.length,notes:LVB.note.length}})()`);
  assert.equal(r.out.length, 4, r.out.join(" / ")); for (const t of r.out) assert.match(t, /^[A-Z].*Clean Water Act.*\.$/);
  assert.ok(r.n.length > r.notes * .85, "habits in use: " + r.n.length); assert.ok(Math.max(...r.n) <= r.people * .06, "one habit too often: " + Math.max(...r.n));
  const bios = J(g, `(()=>{const m=${M}[0],o=m.fac;m.fac="";const t=bioOf(m);m.fac=o;return t})()`);
  assert.match(bios, / and an independent/); assert.doesNotMatch(bios, /in the Independent/);
  assert.equal(g(`lvTwice([["Roads Act",2029],["Roads Act",2031]])`), "Roads Act in 2029 and again in 2031"); assert.equal(g(`lvTwice([["Roads Act",2029],["Water Act",2031]])`), "Roads Act in 2029 and Water Act in 2031");
});
