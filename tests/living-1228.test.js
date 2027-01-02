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
  assert.equal(line("betray", -8, "broke their promise on your Clean Water Act", 0), `Broke ${g(`isF(${M}[3])`) ? "her" : "his"} promise on your Clean Water Act.`);
  assert.match(line("note", 2.5, "Avery Dunn vouched for you"), /^Warmer to you since Avery Dunn vouched for you\.$/);
  assert.match(line("help", 6, "backed them in the leadership fight"), / that you backed (?:him|her) in the leadership fight\.$/);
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
  assert.match(l.card, /“The Ledger”/); assert.match(l.file, /How (?:she|he) got the name/);
  assert.match(J(g, `(()=>{const m=${M}[9];m.nm="<b>X</b> Y";m.nk={k:"ledger",q:1,h:"<img src=x>"};return lvFileH(m)+lvCardH(m)})()`), /^(?!.*<img)(?!.*<b>X)/s, "names and reasons are escaped");
});

test("breaks with the party are counted only on party-line votes", () => {
  const g = start(), r = J(g, `(()=>{const D=${M}.filter(m=>m.p=="D").slice(0,5),R=${M}.filter(m=>m.p=="R").slice(0,5),L=[...D,...R];for(const m of L)delete m.pb;const b={id:77,t:"X"},go=v=>{L.forEach((m,i)=>m.v=v[i]);recVote(L,b,new Set())};
    go([1,1,1,1,0,0,0,0,0,1]);go([1,1,1,0,0,1,1,1,1,0]);go([1,1,1,2,3,0,0,0,0,0]);return L.map(m=>m.pb)})()`);
  assert.deepEqual(r, [[0, 2], [0, 2], [0, 2], [0, 1], [1, 1], [0, 2], [0, 2], [0, 2], [0, 2], [1, 2]]);
});

test("names stay rare, and a career with them is the same every time", () => {
  const run = (o = { st: "TX", sd: 3, pt: "R" }) => { const g = start(o); for (let i = 0; i < 32; i++) g("G.inbox=[];tick(1)"); return J(g, `CHALL.map(ch=>[members(ch).length,members(ch).filter(m=>m.nk).map(m=>[m.id,m.nk,(m.car||[]).some(e=>e.q>m.nk.q&&/^Comeback: won /.test(e.t||""))])])`); };
  const a = run(); assert.deepEqual(a, run());
  const b = run({ st: "OH", sd: 5, pt: "D" }), n = [...a, ...b].reduce((x, c) => x + c[1].length, 0); assert.ok(n >= 3, "somebody earned a name in eight years, over two careers: " + n);
  for (const [size, L] of [...a, ...b]) { assert.ok(L.length <= Math.max(4, size * .05), L.length + " of " + size); const sat = L.filter(x => !x[2]); /* somebody who left with a name and won their way back keeps it, even if it was given to another in between */ assert.equal(new Set(sat.map(x => x[1].k)).size, sat.length); }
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
  assert.ok(g(`(()=>{${M}[2].nk={k:"gold",q:3,h:"Three promises."};${M}[2].oq=[1];tick(1);const t=saveText();const n=${M}[2].id;loadText(t);const m=who(n);return m.nk.k==="gold"&&m.oq[0]===1&&saveText()===t})()`), "saved and opened");
});

test("retired paintings: never handed out in a new career, kept where somebody already has one", () => {
  const six = ["studio0015", "studio0017", "studio0018", "studio0019", "studio0024", "studio0028"], g = start({ st: "GA", sd: 10 });
  assert.deepEqual(J(g, `[...PF_OUT].slice(0,6)`), six); assert.equal(J(g, `PFL.filter(e=>PF_OUT.has(e.i)).length`), 13, "the paintings themselves are still there");
  g(`${M}.forEach(m=>remember(m,"help",3,"you signed their bill",0))`); const used = J(g, `Object.values(G.cast.f)`); assert.ok(used.length > 80, "painted: " + used.length); assert.ok(!used.some(f => six.includes(f)));
  assert.ok(J(g, `(()=>{const a=castFree(0,999)+castFree(1,999)+castFree(2,999);delete G.cast.out;return castFree(0,999)+castFree(1,999)+castFree(2,999)>a})()`), "a career from before keeps the whole library");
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

test("a person is he or she everywhere on the card and file, the verbs agree, and what people say aloud is left alone", () => {
  const g = start(), T = (f, t) => g(`heT(${M}.find(m=>isF(m)===${f}||isF(m)==${f ? 1 : 0}),${JSON.stringify(t)})`);
  assert.equal(T(true, "Lost the seat, and won their way back. They bring up both; they never trade votes, and they’re proud. They won. They release themselves."), "Lost the seat, and won her way back. She brings up both; she never trades votes, and she’s proud. She won. She releases herself.");
  assert.equal(T(false, "They carry them while they are waiting. They do not. “They will never agree,” they say."), "He carries him while he is waiting. He does not. “They will never agree,” he says.");
  const bad = J(g, `(()=>{const out=[];for(const k of Object.keys(CHT))for(const f of [0,1]){const m=${M}.find(x=>(isF(x)?1:0)===f),old=m.chr;m.chr=k;m.mt=3;m.nk={k:"back",q:1,h:"Won their way back."};remember(m,"help",3,"you stood with them on their first bill",0);
    for(const h of [proH(m),personCardH(m,"Member"),chFactH(m),chTagH(m)]){const t=h.replace(/<p class="memo"[\\s\\S]*?<\\/p>/,"").replace(/“[^”]*”/g,"").replace(/<[^>]*>/g,"|");for(const x of t.match(/[^|]*\\b(?:they|them|their|theirs|themselves)\\b[^|]*/gi)||[])out.push(k+": "+x);for(const x of t.match(new RegExp("[^|]*\\\\b(?:"+(f?"he|him|his":"she|her|hers")+")\\\\b[^|]*","gi"))||[])out.push(k+" wrong word: "+x);for(const x of t.match(/\\b(?:he|she) (?:keep|want|walk|are|have|do|take|need)\\b/gi)||[])out.push(x)}m.chr=old}return[...new Set(out)].slice(0,6)})()`);
  assert.deepEqual(bad, []);
});
test("years in office are years served, and the first win keeps its year through time away", () => {
  const g = start(), r = J(g, `(()=>{const m=${M}.find(m=>m.yrs>=4),y=firstYr(m),was=m.yrs,i=G.leg.indexOf(m);G.leg[i]=heir(m,"SH");G.n.q=15;m.yrs+=4;chron(m,"x");pool()[m.id]=m;m.fw=null;delete m.fw;m.out={q:15};m.lv="SH";const left=firstYr(m);G.n.q=31;const away=firstYr(m);
    const n=${M}.find(x=>x!==m&&x.yrs>=4);G.n.q=0;const b=firstYr(n);G.n.q=15;n.yrs+=4;retire(n,"Lost the State House seat to A B");G.n.q=24;const out=firstYr(n);return{y,left,away,b,out,bio:bioOf(n).includes("first won office in "+b),served:n.yrs}})()`);
  assert.equal(r.left, r.y); assert.equal(r.away, r.y); assert.equal(r.out, r.b); assert.ok(r.bio);
});
test("nobody in a chamber shares a small habit until all are used, and it never changes", () => {
  const g = start(), r = J(g, `(()=>{const L=${M}.slice(0,60);for(const m of L)remember(m,"help",2,"you helped them with the road bill",0);const none=L.filter(m=>lvNotice(m)).length;lvHabits();const a=L.map(m=>lvNotice(m));const more=${M}.slice(60,120);for(const m of more)remember(m,"help",2,"you helped them with the road bill",0);lvHabits();const n={};for(const m of L.concat(more))n[m.hbt]=(n[m.hbt]||0)+1;return{none,uniq:new Set(L.map(m=>m.hbt)).size,same:JSON.stringify(a)===JSON.stringify(L.map(m=>lvNotice(m))),most:Math.max(...Object.values(n)),used:Object.keys(n).length,all:LVB.note.length}})()`);
  assert.equal(r.none, 0); assert.equal(r.uniq, 60); assert.ok(r.same); assert.equal(r.most, 2); assert.equal(r.used, r.all);
});
test("somebody who earns a nickname gets a face while a painting that suits them is free", () => {
  const g = start(), r = J(g, `(()=>{const m=members("USS").find(m=>!m.P&&m.st!==G.home&&!castFaceOf(m.id)&&!castKnown().has(m.id)),b=castKnown().get(m.id)||null;m.nk={k:"back",q:0,h:"Won."};return{b,a:castKnown().get(m.id)}})()`);
  assert.equal(r.b, null); assert.equal(r.a, "act");
});
test("the year stands with the bill, not after the vote count", () => {
  const g = start(), r = J(g, `${M}.slice(0,40).map(m=>{m.mem=[];m.rel=0;G.n.q=2;remember(m,"help",1.5,"stood with you on Clean Water Act, a vote that came down to one",0);G.n.q=12;return lvLine(m)})`);
  for (const t of r) { assert.match(t, / in 2027/); assert.doesNotMatch(t, /(?:one|vote|spared) in 2027|%/); }
});
test("in a narrow window names on the roster are whole words, and the file goes above the list when there is no room beside it", { skip: (() => { try { require("playwright"); return false; } catch (e) { return "playwright is not installed"; } })(), timeout: 90000 }, async () => {
  const { chromium } = require("playwright"), { start: launch } = require("../desktop-preview/tools/runtime-profile/launch.cjs"), game = launch(path.resolve(__dirname, "../desktop-preview"), { testPort: 30931, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    for (const w of [600, 820]) {
      const p = await b.newPage({ viewport: { width: w, height: 900 } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(400);
      await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "PA", pt: "D", sd: 14, nm: "Dana Whitfield", start: "office", age: 40, se: "safe" }); G.intro = 0; G.mm = []; tab = "People"; render(); openPro(members("SH").find(m => !m.P).id); }); await p.waitForSelector(".r80-row .r80-who b"); await p.waitForTimeout(600);
      const r = await p.evaluate(() => { const bad = []; for (const e of [...document.querySelectorAll(".r80-row .r80-who b")].slice(0, 25)) { const t = e.firstChild; if (!t || !e.offsetWidth) continue; let i = 0; for (const word of t.data.split(" ")) { const R = document.createRange(); R.setStart(t, i); R.setEnd(t, i + word.length); if (new Set([...R.getClientRects()].map(x => Math.round(x.top))).size > 1) bad.push(t.data); i += word.length + 1; } }
        return { n: document.querySelectorAll(".r80-row").length, bad, list: Math.round(document.querySelector(".r80-main").getBoundingClientRect().width) }; });
      assert.ok(r.n > 50); assert.deepEqual(r.bad, [], w + " wide"); assert.ok(r.list > 280, `${w} wide: the list is ${r.list} wide`); await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});
test("somebody appointed gets no campaign story and no seat to keep", () => {
  // the same people, once as members and once as somebody named to a post (apptd() in exec.js: a competence score, no seat)
  const g = start(), r = J(g, `(()=>{const as=x=>({...x,id:x.id+800000,cmp:60,st:"",dist:0,nsj:0}),L=${M}.slice(0,150),m=as(L[4]);m.wnt=1;m.mt=3;const full=lvBio(L[4]).split(". ").length;return{ap:L.map(as).every(x=>apptd(x)),before:L.some(x=>apptd(x)),o:[lvBio(m)+" "+L.map(x=>lvBio(as(x))).join(" "),lvWant(m),lvCardH(m).includes("Wants")],again:lvBio(L[4]).split(". ").length,full}})()`);
  assert.equal(r.ap, true); assert.equal(r.before, false);
  assert.doesNotMatch(r.o[0], /\b(?:ran (?:for|because|on|against|after|to)|to run|candidate|race|campaign sign|opponent|yard sign|filing fee|politician|politics|office after|campaign)\b/); assert.equal(r.o[1], ""); assert.equal(r.o[2], false); assert.equal(r.again, r.full);
});
test("somebody who has died is written about in the past, and the living keep the biography they had", () => {
  const g = start(), r = J(g, `(()=>{const L=${M}.slice(0,150),a=L.map(m=>lvBio(m));for(const m of L)m.out={q:1,how:"died"};const d=L.map(m=>lvBio(m)),full=bioOf(L[0]);for(const m of L)delete m.out;return{d,full,same:JSON.stringify(a)===JSON.stringify(L.map(m=>lvBio(m))),kept:a.filter((x,i)=>x===d[i]).length}})()`);
  for (const t of [...r.d, r.full]) { assert.ok(t.length > 60); assert.doesNotMatch(t, /\b(?:still|is|are|has|have|says|does|denies|answers)\b/, t); }
  assert.ok(r.same); assert.ok(r.kept > 20, "unchanged where nothing was in the present: " + r.kept);
});
test("he or she is used only for the person themselves: a group, somebody else in the memory and the name of a bill keep their own words", () => {
  const g = start(), T = (f, t) => J(g, `heT(${M}.find(m=>(isF(m)?1:0)===${f}),${JSON.stringify(t)})`), same = [
    "Three promises to colleagues and to you, every one of them kept.", "In 2031, five colleagues were there: Ann Lee and Bo Cruz among them.", "you shook Gus Sutter’s hand on their last day", "Has not forgotten that Harold Moreno vouched for you on their last day in 2031.",
    "you voted for the Protect Their Pensions Act", "voted against your Let Them Work Act"];
  for (const f of [0, 1]) for (const t of same) assert.equal(T(f, t), t);
  assert.equal(T(1, "you voted for their Protect Their Pensions Act. They left."), "you voted for her Protect Their Pensions Act. She left.");
  assert.equal(T(0, "you told them what you thought of them on their last day"), "you told him what you thought of him on his last day");
  // a title typed in small letters, and every place it is printed in the file
  const r = J(g, `(()=>{const t="pay them what they earned";G.arch=G.arch||[];G.arch.push({id:9e5,t,st:"law",sp:{id:0}});const m=${M}.find(m=>isF(m));m.mem=[];remember(m,"help",6,"you co-sponsored their "+t,0);m.vr=m.vr||[];const x=proH(m),s=chFirst(m.mem[0].t);return{x:x.replace(/<[^>]*>/g,"|"),s,l:lvLine(m)}})()`);
  assert.match(r.l, /her pay them what they earned/); assert.match(r.x, /you co-sponsored her pay them what they earned/); assert.match(r.s, /my pay them what they earned/);
});
test("in a grudge, the word is for whoever it speaks of: the one who remembers, or the colleague whose own promise it was", () => {
  const g = start(), r = J(g, `(()=>{const L=${M},a=L.find(m=>isF(m)),b=L.find(m=>!isF(m)),out=[];for(const[x,y]of[[a,b],[b,a]])for(const w of ["challenged them for the leadership","was ousted by them","voted to replace them","left their Roads Act when the count went bad","kept their word on a favor","broke their word after a co-sponsorship"]){x.gr={};mdMark(x,y,-.6,w);out.push([isF(x)?"she":"he",w,proH(x).replace(/<[^>]*>/g,"|").match(/(?:Holds a grudge against|Is grateful to) [^|]*/)[0].split(": ")[1]])}return out})()`);
  assert.equal(r.length, 12);
  for (const [who, w, t] of r) { const f = /^(kept|broke) /.test(w) ? who == "he" : who == "she"; assert.equal(t, w.replace("them", f ? "her" : "him").replace("their", f ? "her" : "his") + ".", who + ": " + w); }
});
test("the name “Good as Gold” and the banker’s name read right in the file", () => {
  const g = start(), r = J(g, `(()=>{const out=[];for(const f of [0,1]){const m=${M}.find(m=>(isF(m)?1:0)===f);m.kept=LVRULE.GOLD;m.wb=0;const owed=new Map([[m.id,${M}.filter(x=>x!==m).slice(0,LVRULE.BANK+4)]]);for(const e of lvEarned(m,new Map(),owed)){m.nk={k:e.k,q:1,h:e.h};out.push(proH(m).replace(/<[^>]*>/g,"|").match(/got the name[^|]*[|]+([^|]*)/)[1].trim())}}return out})()`);
  assert.ok(r.filter(t => /every one of them kept[.]$/.test(t)).length === 2, r.join(" / ")); assert.equal(r.filter(t => /colleagues owed (?:him|her) a favor at once, including /.test(t)).length, 2, r.join(" / ")); for (const t of r) assert.doesNotMatch(t, /(?:of|among) (?:him|her)\b/);
});
