"use strict";
// Stretches of a career that had nothing worth deciding (docs/research/dull-stretches.md): the comeback petition and the last term under a term limit.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, c) => JSON.parse(g.run(`JSON.stringify((()=>{${c}})())`) ?? "null");
function start(st, pt = "D", sd = 104) {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"Dull QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;render=function(){}`);
  return g;
}
// CONTROLLED: the player is put out of office in the first quarter of an odd year, with nothing collected.
function out(st = "OH") {
  const g = start(st);
  g.run(`G.n.q=8;G.off=-1;G.me.held=1;G.run="none";G.camp=null;G.me.gr={sig:0};G.cap=4;syncSeat()`);
  return g;
}
const ask = g => J(g, `G.inbox=G.inbox.filter(i=>i.k!="run");const r=rnd;rnd=()=>.9;try{genOut()}finally{rnd=r}const i=G.inbox.find(i=>i.k=="run");return i&&{id:i.id,body:i.body,o:i.opts.map(o=>o.id)}`);

test("the comeback card collects the signatures itself, then lets the player announce", () => {
  const g = out(), c = ask(g);
  assert.deepEqual(c.o, ["pet", "yes", "no"]);
  assert.match(c.body, /50 valid petition signatures and have 0\./); assert.match(c.body, /Filing closes /);
  let n = 0; while (J(g, "return !!runPet()") && n++ < 4) g.run(`inboxAct(${c.id},"pet")`);
  assert.ok(n >= 1 && n <= 4, "slots used " + n); assert.equal(J(g, "return G.cap"), 4 - n, "each drive costs one slot");
  const after = J(g, `const i=G.inbox.find(i=>i.id==${c.id});return{st:i.st,o:i.opts.map(o=>o.id),b:i.body}`);
  assert.equal(after.st, "open"); assert.deepEqual(after.o, ["yes", "no"]); assert.match(after.b, /You have the signatures you need/);
  g.run(`inboxAct(${c.id},"yes")`);
  assert.deepEqual(J(g, "return [G.run,!!(G.camp&&G.camp.fl)]"), ["seat", true], "announced and filed");
});
test("a full schedule collects nothing and leaves the card as it was", () => {
  const g = out(), c = ask(g); g.run(`G.cap=0;inboxAct(${c.id},"pet")`);
  assert.deepEqual(J(g, `const i=G.inbox.find(i=>i.id==${c.id});return[i.st,G.me.gr.sig,i.opts.length]`), ["open", 0, 3]);
});
const FILED = `const i=G.inbox.find(i=>i.key=="file"+NEXTY());return i?{q:G.n.q,id:i.id,o:i.opts.map(o=>o.id),b:i.body,left:filQ(G.home,NEXTY())-(G.n.q-(NEXTY()-2027)*4)}:null`;
for (const st of ["OH", "PA"]) test(`${st}: a candidate without signatures is warned while there is still time to file`, () => {
  const g = out(st); g.run(`G.run="seat";G.camp=buildContest("seat",NEXTY())`);
  let w = null, n = 0; while (!w && n++ < 8) { w = J(g, "genFile();" + FILED); if (!w) g.run("G.n.q++"); }
  assert.ok(w, "a warning appeared"); assert.equal(w.left, 1, "the quarter before the last filing quarter"); assert.deepEqual(w.o, ["pet", "no"]);
  assert.match(w.b, /not on the ballot yet/);
  g.run("genFile()"); assert.equal(J(g, `return G.inbox.filter(i=>i.key=="file"+NEXTY()).length`), 1, "once per election");
});
test("no filing warning for someone who declined, never asked, or already qualified", () => {
  for (const pre of [`G.inbox.push({id:900,k:"run",yr:NEXTY(),st:"done",t:"",body:"",opts:[],q:G.n.q})`, ``, `G.run="seat";G.camp=buildContest("seat",NEXTY());G.me.gr.sig=60`]) {
    const g = out(); g.run(pre); g.run("G.n.q=(NEXTY()-2027)*4+filQ(G.home,NEXTY());genFile()");
    assert.equal(J(g, FILED), null, pre || "nobody asked");
  }
});
test("an unanswered comeback offer comes back as the filing warning, with the run still on it", () => {
  const g = out(); ask(g); g.run("G.n.q=(NEXTY()-2027)*4+filQ(G.home,NEXTY());genFile()");
  const w = J(g, FILED); assert.deepEqual(w.o, ["pet", "yes", "no"]);
  assert.equal(J(g, `return G.inbox.filter(i=>i.k=="run"&&i.st=="open").length`), 1, "one card, not two");
});

// ---- term limits
const serve = (g, off, yrs) => g.run(`G.off=${off};G.me.hy={${off}:${yrs}};G.me.tls={${off}:{y:${yrs},l:G.n.q}};`);
// PLAYED, not set by hand: a safe seat held from the first quarter until the state's limit ends it, then the wait. The first seed that keeps the seat all the way is used.
function toLimit(st, pt, last) {
  for (let sd = 1; sd < 12; sd++) {
    const g = start(st, pt, sd), step = () => g.run('try{G.mm=[];if(G.en)enClose()}catch(e){}if(G.off===0&&!eligP("seat")&&G.run!="seat")G.run="seat";tick(1)'), bars = {};
    let q = 1; for (; q <= last; q++) { step(); if (g.run("G.off") !== 0) break; bars[g.run("NEXTY()")] = g.run('eligP("seat")'); }
    if (q === last) return { g, step, bars };
  }
  assert.fail("no career in eleven kept its seat to the limit");
}
for (const [st, pt, last, lim, back] of [["OH", "R", 31, 8, 2038], ["AR", "R", 47, 12, 2042], ["MI", "D", 47, 12, 0]])
  test(`${st}, played to the limit: ${lim / 2} terms, out at the last election, and ${back ? "back only in " + back : "never back"}`, () => {
    const { g, step, bars } = toLimit(st, pt, last), end = 2026 + lim;
    for (let y = 2028; y < end; y += 2) assert.equal(bars[y], "", y + " is allowed");
    assert.match(bars[end], new RegExp(`to ${lim} years in office`)); assert.equal(g.run("G.off"), -1);
    for (let y = end + 2; y <= end + 6; y += 2) {
      while (g.run("NEXTY()") < y) step();
      const why = g.run('G.off<0?eligP("seat"):"in office"');
      if (back && y >= back) { assert.equal(why, "", "open again in " + y); break; }
      assert.match(why, back ? new RegExp("again in " + back) : /you have served that long$/, "still closed in " + y);
    }
  });
test("a member first elected during the game gets every full term: six in Michigan, two in North Dakota", () => {
  for (const [st, len, terms] of [["MI", 2, 6], ["ND", 4, 2]]) {
    // CONTROLLED: only the service clock runs, through the game's own tlServe, from the quarter after the November 2028 election
    const g = start(st), r = J(g, `G.me.cit=1;G.me.hy={};delete G.me.tls;G.camp=null;const o=[];for(let q=8;q<=7+${terms * len * 4};q++){G.n.q=q;G.off=0;G.me.hy[0]=(G.me.hy[0]||0)+.25;tlServe();if((q-7)%${len * 4}==0)o.push(tlState("SH",Y0()).bar)}return o`);
    assert.deepEqual(r, Array(terms - 1).fill(false).concat([true]), st);
  }
});
test("Ohio: the State Senate stays open, and the House reopens four years after leaving", () => {
  const g = start("OH"); g.run("G.n.q=28"); serve(g, 0, 7);
  assert.equal(J(g, `return eligP("ss")`), "");
  // out of office after the November 2034 election; the seat was last held in the quarter 31 (Q4 2034)
  g.run("G.off=-1;G.me.hy={0:8};G.me.tls={0:{y:8,l:31}}");
  const at = y => J(g, `G.n.q=(${y}-2027)*4;return eligP("seat")`);
  assert.match(at(2036), /again in 2038/); assert.equal(at(2038), "");
});
test("an invitation to run is not replaced by the filing warning in the quarter it arrives", () => {
  const g = out(); ask(g); g.run("G.n.q=(NEXTY()-2027)*4+filQ(G.home,NEXTY())-1");
  const kinds = () => J(g, 'genFile();return G.inbox.filter(i=>i.k=="run"&&i.st=="open").map(i=>i.key=="run"?"run":"file")');
  g.run('G.inbox.find(i=>i.key=="run").q=G.n.q'); assert.deepEqual(kinds(), ["run"]);
  g.run("G.n.q++"); assert.deepEqual(kinds(), ["file"], "still unanswered a quarter later");
});
test("a state that counts both chambers together, or for life, says so and stays closed", () => {
  const g = start("CA"); g.run("G.n.q=44"); serve(g, 0, 11);
  assert.match(J(g, `return eligP("seat")`), /counting both chambers together/); assert.match(J(g, `return eligP("ss")`), /counting both chambers together/);
  g.run(`G.home="NV";G.off=-1;G.me.hy={0:12};G.me.tls={0:{y:12,l:0}};G.n.q=60`);
  assert.match(J(g, `return eligP("seat")`), /12 years in office in a lifetime/); assert.equal(J(g, `return eligP("ss")`), "", "Nevada counts each chamber apart");
});
const LIMITED = "AZ AR CA CO FL LA ME MI MO MT ND NV OH OK SD".split(" ");
test("every state with a limit gets the last-term card and never 'you did not file'", () => {
  for (const st of LIMITED) {
    const g = start(st);
    const r = J(g, `const lim=TLIM["${st}"][0],yr=2028+Math.ceil(lim/4)*4;G.me.hy={0:lim};G.me.tls={0:{y:lim,l:G.n.q}};G.inbox=[];ltTick();
      const c=G.inbox.filter(i=>i.sub=="ltlimit");const y=seatYr();G.n.q=(y-2027)*4+2;G.run="none";G.camp=null;const L=ltOn();const w=L&&ltWhy(L);ltTick();
      return{n:G.inbox.filter(i=>i.sub=="ltlimit").length,b:c[0]&&c[0].body,ss:ltOpenTo().some(o=>o.k=="ss"),both:TLBOTH.has("${st}"),why:L&&L.why,w,all:G.inbox.map(i=>i.body).join(" ")}`);
    assert.equal(r.n, 1, st + ": one card"); assert.match(r.b, new RegExp("limits state (representatives|legislators) to \\d+ years"), st);
    assert.equal(r.why, "limit", st); assert.doesNotMatch(r.w + r.all, /did not file/, st);
    assert.equal(r.ss, !r.both, st + ": the State Senate is offered only where the chambers are counted apart");
    if (r.both) assert.doesNotMatch(r.b, /State Senate/, st); else assert.match(r.b, /State Senate/, st);
  }
});
test("each answer on the term-limit card says what it is for", () => {
  const g = start("OH"); g.run("G.n.q=28"); serve(g, 0, 7.25);
  const said = () => J(g, 'G.inbox=[];G.me.lt={};ltTick();const i=G.inbox.find(i=>i.sub=="ltlimit");return i.opts.map(o=>cxlOf("i:"+i.id+":"+o.id))');
  const a = said(); assert.equal(a.length, 2); assert.match(a[0], /offices the law still leaves open/); assert.match(a[1], /Finish this term first/);
  g.run('G.me.tlg="SH2034"'); assert.match(said()[1], /Run this race as planned\. If you win, that term is your last/);
});
test("a governor at the limit is told the rule; a member who simply missed filing still hears that", () => {
  const g = start("OH"); g.run(`G.off=1;G.gov=G.me;G.me.now="Governor";G.me.tm=2;G.run="none";G.camp=null;G.n.q=46`);
  assert.equal(J(g, "const L=ltOn();return L&&L.why"), "limit"); assert.match(J(g, "return ltWhy(ltOn())"), /two consecutive terms/);
  const h = start("PA"); h.run(`G.n.q=(seatYr()-2027)*4+2;G.run="none";G.camp=null;delete G.me.nr`);
  assert.equal(J(h, "const L=ltOn();return L&&L.why"), "late"); assert.match(J(h, "return ltWhy(ltOn())"), /did not file/);
});
test("the Elections timeline agrees with the card: the State Senate is shown, and the House reopens in 2038", () => {
  const g = start("OH", "R", 101); g.run("G.n.q=28"); serve(g, 0, 7.25);
  const h = g.run("cpRoadH()"), rows = h.split("<tr").slice(2), house = rows.find(r => /State House/.test(r)), dots = [...house.matchAll(/cp-dot cp-([a-z]+)/g)].map(m => m[1]);
  assert.deepEqual(dots.slice(0, 2), ["barred", "barred"], "2034 and 2036"); assert.equal(dots[2], "open", "2038");
  assert.ok(rows.some(r => /State Senate/.test(r)), "the State Senate row");
});

// ---- a career saved before the count was corrected (no G.me.tls), and the same rule for other politicians
// CONTROLLED: an Ohio representative in office since 2027; q = quarters served, saved by the older version and loaded again.
function oldSave(q, filed) {
  const g = start("OH");
  g.run(`G.n.q=${q};G.cal=1;G.yrs=${q}/4;G.me.yrs=G.yrs;G.me.hy={0:${q}/4};G.me.sv={tot:${q},run:${q},gap:0,lq:null,d:0};delete G.me.tls;G.cr=50;G.run="seat";G.camp=null`);
  if (filed) g.run(`{G.me.tls={0:{y:1,l:${q}}};ensureCamp();G.camp.fl=1;delete G.me.tls}`);
  const h = load(); h.run("render=function(){}"); assert.equal(h.run(`loadText(${JSON.stringify(g.run("saveText()"))})`), true, "the older save opens");
  return h;
}
const cards = g => J(g, `return G.inbox.filter(i=>i.sub=="ltlimit").map(i=>({t:i.t,b:i.body}))`);
test("an older career already in a fifth Ohio term opens, keeps the term and is told why it is the last", () => {
  const g = oldSave(33, false);
  assert.equal(J(g, "return G.off"), 0); assert.match(J(g, 'return eligP("seat")'), /8 years in office in a row, and you have already served that long/);
  g.run("tick()");
  const c = cards(g); assert.equal(c.length, 1); assert.match(c[0].t, /last term/); assert.match(c[0].b, /Earlier versions of the game counted this limit one term too long/); assert.match(c[0].b, /State Senate/);
  for (let i = 0; i < 4; i++) g.run("tick()");
  assert.equal(J(g, "return G.off"), 0, "the term is finished, not cut short"); assert.equal(cards(g).length, 1, "told once");
});
test("an older career that had filed for a fifth term keeps that race, and only that race", () => {
  const g = oldSave(29, true), yr = J(g, "return G.camp.yr");
  assert.equal(yr, 2034); assert.equal(J(g, 'return eligP("seat")'), "", "the filing stands on loading");
  g.run("tick()"); assert.equal(J(g, "return G.me.tlg"), "SH2034"); assert.equal(J(g, 'return eligP("seat")'), "", "and after the first quarter");
  const c = cards(g); assert.equal(c.length, 1); assert.match(c[0].t, /the next term is your last/); assert.match(c[0].b, /already filed for the 2034 election, so this race stands/);
  assert.equal(J(g, "return tlState('SH',2036).bar"), true, "the term after it is barred");
});
test("an older career that had not filed is stopped by the limit instead", () => {
  const g = oldSave(28, false); assert.match(J(g, 'return eligP("seat")'), /when this term ends/);
  g.run("tick()"); assert.equal(J(g, "return G.me.tlg||0"), 0); assert.match(cards(g)[0].b, /You stay in office until the winner of the 2034 election/);
});
test("an older career out of office gets the seat back after the break the state asks for", () => {
  const g = start("OH"); g.run("delete G.me.tls;G.n.q=40;G.off=-1;G.me.hy={0:8};G.me.sv={tot:32,run:0,gap:8,lq:32,d:1}");
  assert.equal(J(g, "return tlState('SH',2036).bar"), true); assert.equal(J(g, "return tlState('SH',2038).bar"), false);
});
test("other politicians get four Ohio House terms, like the player, and never a fifth", () => {
  const g = start("OH");
  const r = J(g, `const m=members("SH").find(x=>!x.P);const o={};delete m.mv;m.yrs=0;o.term=[];for(let q=1;q<32;q++){G.n.q=q;if(q%4==3){servTick();if(Y0()%2==0)o.term.push(tlOut(m,"SH"))}}
    m.mv=2028;o.won=[2034,2036].map(y=>tlOut(m,"SH",y));G.n.q=4;m.yrs=7;delete m.mv;o.ahead=[2028,2030].map(y=>tlOut(m,"SH",y));m.yrs=6;o.early=tlOut(m,"SH",2028);m.yrs=7;o.runs=willRun(m,"seat",2028,"OH");o.why=tlRace(m,"seat",2028);return o`);
  assert.deepEqual(r.term, [false, false, false, true], "first elected 2026: out in 2034 after four terms");
  assert.deepEqual(r.won, [false, true], "first elected 2028: out in 2036"); assert.deepEqual(r.ahead, [true, true], "the years still to come before the election count"); assert.equal(r.early, false, "seven years by then, not eight"); assert.equal(r.runs, false); assert.equal(r.why, true);
});
test("a term-limited member cannot come straight back, and Michigan's total follows them to the Senate", () => {
  const g = start("OH");
  const r = J(g, `const m=members("SH").find(x=>!x.P);m.mv=Y0()-8;const y=Y0();retire(m,"retired");const o={now:tlBar(m,"SH",y+2),later:tlBar(m,"SH",y+4),sen:tlBar(m,"SS",y+2)};
    G.home="MI";const k=members("SH").find(x=>!x.P&&x!==m);k.mv=Y0()-12;o.mi=tlBar(k,"SS");k.mv=Y0()-6;o.mi6=tlBar(k,"SS");return o`);
  assert.deepEqual(r, { now: true, later: false, sen: false, mi: true, mi6: false });
});
test("over twenty Ohio years no other member sits past eight years in a row", () => {
  const g = start("OH"); g.run("G.off=-1;syncSeat()");
  let bad = 0, seen = 0;
  for (let i = 0; i < 80; i++) { g.run("tick()"); if (i % 8 == 1 && i > 16) { const r = J(g, `const L=G.leg.concat(G.sen).filter(m=>!m.P&&m.mv!=null).map(m=>Y0()-1-m.mv);return[L.filter(y=>y>=8).length,L.length]`); bad += r[0]; seen += r[1]; } }
  assert.ok(seen > 300, "members checked " + seen); assert.equal(bad, 0);
});

// Illinois and New York ask for 500 names: the usual warning came when two quarters of slots could no longer collect them.
for (const st of ["IL", "NY"]) test(st + ": the filing warning comes while the signatures can still be collected, and says so plainly when they cannot", () => {
  let g = null, at = null;
  for (let left = 3; left >= 0 && at === null; left--) { g = start(st); g.run(`G.off=-1;G.me.held=1;G.me.nid=8;G.camp=null;G.me.gr={sig:0};syncSeat();G.run="none";G.n.q=4+filQ(G.home,2028)-${left};G.cap=4;G.inbox=[{id:9001,k:"run",key:"run",yr:2028,st:"expired",q:G.n.q-2,opts:[]}]`);
    if (J(g, 'genFile();return G.inbox.some(i=>i.key=="file2028")')) at = left; }
  assert.ok(at >= 2, "warned " + at + " quarters before filing closes");
  assert.match(J(g, 'return G.inbox.find(i=>i.key=="file2028").body'), new RegExp("closes in " + at + " quarters")); assert.match(J(g, 'return G.inbox.find(i=>i.key=="file2028").t'), /Start collecting now/);
  const id = J(g, 'return G.inbox.find(i=>i.key=="file2028").id');
  assert.doesNotMatch(J(g, `return G.inbox.find(i=>i.id==${id}).body`), /cannot be done in time/);
  for (let q = at; q >= 0; q--) { for (let n = 0; n < 4; n++) if (J(g, "return !!runPet()")) g.run('balDrive("seat")'); if (q) g.run("G.n.q++;balVolTick();G.cap=4"); }
  assert.ok(J(g, 'return petHave("seat")') >= J(g, 'return balOf(G.home,"seat").sig'), "every slot from the warning on is enough");
  g.run('G.me.gr.sig=0;G.cap=1'); assert.match(J(g, 'return balPlan("seat")'), /cannot be done in time: every slot from now until then would bring in about \d+ of the 500/);
});

// ---- how each state counts (docs/research/term-limits.md, every constitution opened 2026-12-28)
const inState = (st, c) => { const g = start("OH"); return J(g, `G.home="${st}";G.n.q=0;${c}`); };
test("a term that would pass the limit is barred where the text says so, and allowed elsewhere", () => {
  // ten years in the House, then a Senate term of four; the Ohio-style alternative is a state that counts each chamber alone
  const ask = st => inState(st, `G.off=0;G.n.q=36;G.me.hy={0:9};G.me.tls={0:{y:9,l:36}};G.run="none";G.camp=null;const T=tlState("SS",2036);return{bar:T.bar,why:eligP("ss")}`);
  for (const st of ["MI", "CA", "OK"]) { const r = ask(st); assert.equal(r.bar, true, st); assert.match(r.why, /12 years in office, counting both chambers together, and another four-year term would take you past that/); }
  assert.equal(ask("AR").bar, false, "Arkansas lets a member finish the term"); assert.equal(ask("NV").bar, false, "Nevada counts each chamber alone");
  assert.equal(inState("MI", `G.off=0;G.n.q=32;G.me.hy={0:8};G.me.tls={0:{y:8,l:32}};return tlState("SH",2034).bar`), false, "a two-year term that ends at twelve is allowed");
  assert.equal(inState("ND", `const m=members("SH").find(x=>!x.P);m.mv=Y0()-5;const a=tlOut(m,"SH");G.home="NV";return[a,tlOut(m,"SH")]`)[0], true, "North Dakota bars a four-year term after five years");
});
test("Arkansas restarts the count after any break, and asks for four years out only after twelve", () => {
  const r = inState("AR", `G.off=-1;G.n.q=30;G.me.hy={0:6};G.me.tls={0:{y:6,l:25}};const a=tlState("SH",2034);G.off=0;G.n.q=32;tlServe();const y=G.me.tls[0].y;
    G.off=-1;G.me.hy={0:12};G.me.tls={0:{y:12,l:47}};G.n.q=50;return{a:a.yrs,y,soon:tlState("SH",2040).bar,later:tlState("SH",2042).bar}`);
  assert.deepEqual(r, { a: 0, y: .25, soon: true, later: false });
  assert.equal(inState("OH", `G.off=-1;G.n.q=30;G.me.hy={0:6};G.me.tls={0:{y:6,l:25}};G.off=0;G.n.q=32;tlServe();return G.me.tls[0].y`), 6.25, "Ohio keeps counting through a short break");
});
test("Montana's limit is described as years in any sixteen, never in a row", () => {
  const w = inState("MT", `G.off=0;G.n.q=31;G.me.hy={0:7.75};G.me.tls={0:{y:7.75,l:31}};return eligP("seat")`);
  assert.match(w, /8 years in office in any sixteen years/); assert.doesNotMatch(w, /in a row/);
});
test("Louisiana's governor is limited to two terms for life", () => {
  assert.deepEqual(inState("LA", `G.off=-1;G.me.gn=2;const a=!!eligP("gov"),l=govLife("LA");G.me.gn=1;return[l,a,eligPerm("gov")]`), [true, true, false]);
});

// ---- item 3: the other chamber's leader answers when pressed
// CONTROLLED: a bill of the player's that passed the House waits on the Senate calendar. `nay` sets how many of the leader's party are against it; the leader's own view and temperament are set too.
function waiting({ nay = 0, leader = 1, type = "homebody", opp = 1 } = {}) {
  const g = start("OH", "D", 104);
  g.run(`for(const x of G.bills.slice())if(x.ch=="SS"||x.sp.id==0)G.bills.splice(G.bills.indexOf(x),1);var QPV=V,QLD=who(G.ld.SS.lead),QMJ=G.sen.filter(m=>m.p==G.ld.SS.maj&&m.id!=QLD.id),QAG=new Set(QMJ.slice(0,${nay}).map(m=>m.id));
    var QTB=mkB("Test Road Act",parse("Spend $10 million on infrastructure.",h0(),false).P,{id:0,p:"D"},h0(),G.bid++);fileBill(QTB,"SH",false);QTB.pass.SH=1;QTB.ver.SH=QTB.p;QTB.ver.SS=QTB.p;QTB.ch="SS";QTB.st="calendar";QTB.cal=1;QTB.att=0;QTB.pq=-9;QTB.cos=[];delete QTB.carry;
    V=function(m,b,...r){if(!b||b.t!=QTB.t&&JSON.stringify(b.p)!=JSON.stringify(QTB.p))return QPV(m,b,...r);return m.id===QLD.id?${leader}:QAG.has(m.id)?-1:m.p==QLD.p?1:${opp}};chType=function(m){return m&&m.id===QLD.id?"${type}":"homebody"};G.cap=4;fbTick()`);
  return g;
}
const press = g => { const id = J(g, 'const i=G.inbox.find(i=>i.bill==QTB.id&&i.st=="open"&&i.opts.some(o=>o.id=="fbpress"));return i&&i.id'); assert.ok(id != null, "pressing is offered"); g.run(`inboxAct(${id},"fbpress")`); return J(g, `return G.inbox.find(i=>i.id==${id}).res`); };
const bill = g => J(g, 'const b=G.bills.concat(G.done).find(x=>x.id==QTB.id);return{st:b.st,ch:b.ch,fv:b.fv,rc:b.rc.filter(r=>r.ch=="SS").map(r=>r.q),q:qlab(G.n.q)}');
test("a leader who is for the bill gives a date, and the vote is held on that date", () => {
  const g = waiting(), res = press(g), d = /in (Q\d \d+), when this quarter ends/.exec(res);
  assert.ok(d, res); assert.match(res, /It has the votes today/); assert.equal(J(g, "return G.cap"), 3);
  assert.equal(J(g, 'return G.inbox.some(i=>i.st=="open"&&i.bill==QTB.id&&i.opts.some(o=>o.id=="fbpress"))'), false, "nothing left to press for");
  g.run("tick()"); assert.deepEqual(bill(g).rc, [d[1]], "one Senate roll call, in the quarter named");
});
test("the date holds even if the leader's caucus drifts away before the vote", () => {
  const g = waiting(), res = press(g); assert.match(res, /gave you a date/); g.run("QMJ.forEach(m=>QAG.add(m.id));tick()"); assert.equal(bill(g).rc.length, 1);
});
test("a leader whose caucus is short says by how many, does nothing until then, and calls the bill up when it gets there", () => {
  const g = waiting({ nay: "Math.floor((QMJ.length+1)/2)+3" }), res = press(g), n = +/(\d+) more and /.exec(res)[1];
  assert.match(res, /own party there back it/); const half = J(g, "return Math.ceil((QMJ.length+1)/2)"); assert.ok(n > 1); assert.equal(n, half - J(g, "return QMJ.length+1-QAG.size"));
  for (let i = 0; i < 4; i++) g.run("tick();fbTick()");
  assert.equal(bill(g).rc.length, 0, "no vote while the caucus is short"); assert.equal(bill(g).st, "calendar");
  assert.equal(J(g, 'return G.inbox.some(i=>i.st=="open"&&i.bill==QTB.id&&i.opts.some(o=>o.id=="fbpress"))'), false, "the same answer is not sold twice");
  assert.match(J(g, "return fbLine(QTB).body"), new RegExp(`it needs ${n} more of their own caucus`));
  g.run(`QMJ.filter(m=>QAG.has(m.id)).slice(0,${n}).forEach(m=>QAG.delete(m.id));QTB.att=0;tick()`); assert.equal(bill(g).fv, J(g, "return G.n.q+1"), "scheduled with no more pressing");
  g.run("tick()"); assert.equal(bill(g).rc.length, 1);
});
test("a leader against the bill says no and never schedules it", () => {
  const g = waiting({ leader: -1, opp: -1, nay: 5 }), res = press(g); assert.match(res, /said no/); assert.match(res, /dies in about \d+ quarters/);
  for (let i = 0; i < 10; i++) g.run("tick()"); const b = bill(g); assert.equal(b.rc.length, 0); assert.equal(b.st, "dead");
});
test("where three fifths of the members back a bill the leader opposes, the wait named is the real one", () => {
  const g = waiting({ leader: -1 }), res = press(g), n = +/after (\d+) more quarter/.exec(res)[1]; assert.equal(n, 5);
  for (let i = 0; i < n; i++) g.run("tick()"); assert.equal(bill(g).rc.length, 0); g.run("tick();tick()"); assert.equal(bill(g).rc.length, 1);
});
test("a vote forced in the first chamber binds nobody in the second", () => {
  const g = waiting({ leader: -1 });
  g.run('QTB.ch="SH";QTB.st="calendar";delete QTB.pass.SH;QTB.disch=1;QTB.lref=1;G.act["d"+QTB.id]=1;afterPass(QTB,"SH",QTB.p)');
  assert.deepEqual(J(g, 'return[QTB.ch,!!QTB.disch,!!QTB.lref,!!G.act["d"+QTB.id]]'), ["SS", false, false, false]);
  g.run('QTB.st="calendar";QTB.cal=1;QTB.lda=null;delete QTB.fbq6;G.inbox=[];fbTick()'); const n = +/after (\d+) more quarter/.exec(press(g))[1];
  for (let i = 0; i < n; i++) g.run("tick()"); assert.equal(bill(g).rc.length, 0, "not a quarter sooner than the leader said");
});
test("a petition that already has the names is part of the answer, and the vote comes when the quarter ends", () => {
  const g = waiting({ leader: -1 }); g.run("QTB.disch=1"); assert.match(press(g), /said no.*Enough members have signed.*when this quarter ends/); g.run("tick()"); assert.equal(bill(g).rc.length, 1);
});
test("a date from the leader is kept in a full quarter, and the record does not call it a vote over the leader's objection", () => {
  const g = waiting(); g.run("QTB.disch=1"); assert.match(press(g), /gave you a date/);
  // CONTROLLED: colleagues' announced close votes fill every slot of the Senate's quarter
  g.run('for(let i=0;i<SLOTS.SS+1;i++){const m=members("SS").find(x=>!x.P),b=mkB("Full "+i,[{t:"sp",k:"inf",d:20+i,o:1}],{id:m.id,p:m.p},h0(),G.bid++);fileBill(b,"SS",false);b.st="calendar";b.ver.SS=b.p;b.fv=G.n.q+1;G.bills.unshift(b)}tick()');
  assert.equal(bill(g).rc.length, 1); const h = J(g, 'const b=G.bills.concat(G.done).find(x=>x.id==QTB.id);return JSON.stringify(b.hist)'); assert.match(h, /Passed the State Senate/); assert.doesNotMatch(h, /over the leadership/);
});
test("a dealer names a price; paying it goes on the favor ledger, sets the date, and the save still opens", () => {
  const g = waiting({ nay: 9, type: "dealer", opp: 1 });
  g.run("while(whipN(QTB,'SS').y<whipN(QTB,'SS').need&&QAG.size)QAG.delete([...QAG][0])"); assert.ok(J(g, "return fbAnswer(QTB).k") !== "no");
  g.run("QAG=new Set(QMJ.slice(0,Math.floor((QMJ.length+1)/2)+1).map(m=>m.id))"); const w = J(g, "return whipN(QTB,'SS')"); assert.ok(w.y >= w.need, JSON.stringify(w));
  assert.match(press(g), /named a price/);
  const c = J(g, 'const i=G.inbox.find(i=>i.sub=="fbprice");return{id:i.id,o:i.opts.map(o=>o.id)}'); assert.deepEqual(c.o, ["fbpay", "fbnopay", "talk"]);
  g.run(`inboxAct(${c.id},"fbpay")`); assert.deepEqual(J(g, "return G.ob.filter(o=>o.db===0&&o.st=='open').map(o=>[o.cr===QLD.id,o.kind])"), [[true, "vote"]]);
  const h = load(); h.run("render=function(){}"); assert.equal(h.run(`loadText(${JSON.stringify(g.run("saveText()"))})`), true);
  g.run("tick()"); assert.equal(bill(g).rc.length, 1);
});
test("refusing the price costs nothing and leaves the bill waiting", () => {
  const g = waiting({ type: "dealer" }); g.run("QAG=new Set(QMJ.slice(0,Math.floor((QMJ.length+1)/2)+1).map(m=>m.id))"); press(g);
  const id = J(g, 'return G.inbox.find(i=>i.sub=="fbprice").id'); g.run(`inboxAct(${id},"fbnopay")`);
  assert.equal(J(g, "return (G.ob||[]).filter(o=>o.db===0).length"), 0); g.run("tick();tick()"); assert.equal(bill(g).rc.length, 0);
});

// ---- item 4: ideas for a whole career, not only the first bill
test("the drafting desk offers new ideas once the first bill is finished, never one already filed, and none while the very first bill is moving", () => {
  const g = start("OH", "D", 7);
  const first = J(g, "return starterIdeas().map(x=>x.text)"); assert.equal(first.length, 3); assert.match(g.run("starterH()"), /Where to start/);
  g.run(`var QFB=mkB("X Act",parse(${JSON.stringify(first[0])},h0()).P,{id:0,p:"D"},h0(),G.bid++);fileBill(QFB,"SH",false)`);
  assert.equal(J(g, "return starterIdeas().length"), 0, "the first bill comes first");
  g.run("QFB.st='law';G.bills.splice(G.bills.indexOf(QFB),1);G.done.unshift(QFB);G.fl=0");
  const seen = [first[0]];
  for (let i = 0; i < 6; i++) {
    const v = J(g, "return starterIdeas()"); assert.equal(v.length, 3, "after " + (i + 1) + " bills"); assert.equal(new Set(v.map(x => x.area)).size, 3);
    for (const x of v) assert.ok(!seen.includes(x.text), "repeated: " + x.text);
    const h = g.run("starterH()"); assert.match(h, /Ideas for your next bill/); assert.match(h, /None of your bills is moving/); assert.doesNotMatch(h, /have not filed a bill yet/);
    seen.push(v[0].text); g.run(`{const b=mkB("Y Act",parse(${JSON.stringify(v[0].text)},h0()).P,{id:0,p:"D"},h0(),G.bid++);b.org=b.ch="SH";b.st="dead";G.done.unshift(b)}`);
  }
});
test("a member with earlier bills still gets ideas while one is moving, but not after filing this quarter", () => {
  const g = start("OH", "D", 7);
  g.run('for(const [t,x] of [["Old Act","Raise the sales tax by 0.1 points."],["Live Act","Raise the cigarette tax by $0.10."]]){const p=parse(x,h0()).P.length?parse(x,h0()).P:parse("Raise the sales tax by 0.2 points.",h0()).P,b=mkB(t,p,{id:0,p:"D"},h0(),G.bid++);if(t=="Old Act"){b.org=b.ch="SH";b.st="dead";G.done.unshift(b)}else fileBill(b,"SH",false)}G.fl=0');
  assert.equal(J(g, "return starterIdeas().length"), 3); assert.match(g.run("starterH()"), /One of your bills is moving\./);
  g.run("G.fl=1"); assert.equal(J(g, "return starterIdeas().length"), 0, "one filing a quarter is enough");
});
test("every larger idea is a bill the desk can read, at its own level of government", () => {
  const g = start("OH"); assert.deepEqual(J(g, "return STARTERS2.filter(x=>{const r=parse(x[0],h0(),false);return r.bad.length||!r.P.length}).concat(STARTERS2_F.filter(x=>{const r=parse(x[0],h0(),true);return r.bad.length||!r.P.length})).map(x=>x[0])"), []);
});

// ---- item 5: a group's position comes to the desk when it matters
// CONTROLLED: one colleague's bill that business groups care about, with the count, the standing and the rest of the desk set by hand.
function group({ y = 80, rel = 0, desk = 1, own = 0, deal = "", ago = 1 } = {}) {
  const g = start("OH");
  return J(g, `const P=parse("Raise the minimum wage by $3.",h0()).P,m=members("SH").find(x=>!x.P);G.bills=[];const b=mkB("Wage Act",P,{id:${own}?0:m.id,p:m.p},h0(),G.bid++);fileBill(b,"SH",false);b.st="calendar";b.ver.SH=b.p;
    for(const k in G.grp)G.grp[k].rel=${rel};G.dl=[];if("${deal}")for(const k in G.grp)G.dl.push({k:"pledge",by:"me",mid:0,bill:-1,grp:k,st:"${deal}",q:G.n.q-${ago},t:"x"});G.gpq={};
    G.inbox=${desk}?[{id:9001,k:"ask",st:"open",q:G.n.q,opts:[{id:"a"},{id:"b"}]}]:[];const ids=new Set(members('SH').filter(x=>!x.P).slice(0,${y}).map(x=>x.id));V=x=>ids.has(x.id)?1:-1;const r=rnd;rnd=()=>.1;try{genGrp()}finally{rnd=r}const i=G.inbox.find(i=>i.k=="grp");return i?i.body:null`);
}
test("a routine group position stays off a desk that already has something to decide", () => { assert.equal(group(), null); });
test("the same position comes when the quarter would otherwise be empty", () => { assert.match(group({ desk: 0 }), /Wage Act/); });
test("a close count, a history or your own bill brings the group to the desk, and the card says which", () => {
  assert.match(group({ y: 47 }), /The count is close \(\d+ Yea, \d+ Nay, \d+ undecided; 50 needed\), so a few votes, yours included, may decide it/); assert.equal(group({ y: 54 }), null, "four over is not close");
  assert.match(group({ rel: 30 }), /count you as a friend/); assert.match(group({ rel: -30 }), /have been against you/);
  assert.match(group({ deal: "broken" }), /broke your last pledge/); assert.match(group({ deal: "kept" }), /kept your last pledge/); assert.match(group({ own: 1 }), /It is your bill/); assert.equal(group({ deal: "broken", ago: 9 }), null, "an old pledge is not news forever");
});

// ---- item 6: the Rebuilding card
const rebuild = (g, c = "") => J(g, `G.sx.st=G.sx.st.filter(x=>x.k!="out");${c};const s=STY.out.mk();sxAsk(s);const a=sxAskOf(s),i=G.inbox.find(i=>i.sid==s.id&&i.st=="open");return{sid:s.id,top:a.top,opts:a.opts.map(o=>({id:o.id,g:o.g,w:o.w||"",lock:!!o.lock})),desk:i.opts.map(o=>o.id),body:i.body}`);
test("the Rebuilding card puts three choices that can be taken now on the desk, each with its reason, and keeps the rest in the file", () => {
  const g = out(), r = rebuild(g); assert.equal(r.top.length, 3); assert.deepEqual(r.desk, [...r.top, "go"]);
  assert.deepEqual(r.opts.slice(0, 3).map(o => o.id), r.top); for (const o of r.opts.slice(0, 3)) { assert.equal(o.lock, false); assert.equal(o.g, "What fits now"); assert.ok(o.w.length > 20); assert.ok(!r.body.includes(o.w), "the reason stands once, on its own button"); }
  assert.ok(r.opts.length > 6, "the other choices are still in the case file"); assert.ok(r.opts.slice(3).every(o => o.g !== "What fits now"));
});
test("the three choices follow the situation and what was just done", () => {
  const g = out();
  const odd = rebuild(g, "G.n.q=8;G.me.nid=10;G.me.oo=null;oo()").top, race = rebuild(g, "G.n.q=5;G.me.nid=70").top;
  assert.ok(race.includes("camp"), "an election year: " + race); assert.ok(!odd.includes("camp"), "an odd year: " + odd); assert.notDeepEqual(odd, race);
  const r = rebuild(g, "G.n.q=8;G.me.nid=10;G.cap=4"), first = r.top[0]; g.run(`sxDo(${r.sid},"${first}")`);
  const next = J(g, `const s=G.sx.st.find(x=>x.id==${r.sid});G.n.q++;STY.out.step(s);return STY.out.ask(s).top`); assert.equal(next.length, 3); assert.ok(!next.includes(first), `${first} was done last quarter: ${next}`);
});
test("every kind of story has a name of its own", () => { assert.deepEqual(J(start("OH"), "return Object.keys(STY).filter(k=>!SXC[k]||SXC[k][2]===SXC.gen[2])"), []); });
test("taking a quarter off is one quarter: the Rebuilding card is back the next one", () => {
  const g = out(), r = rebuild(g, "G.cap=4"); g.run(`sxDo(${r.sid},"ign")`);
  assert.equal(J(g, `return G.inbox.some(i=>i.sid==${r.sid}&&i.st=="open")`), false, "this quarter is off");
  g.run("tick()"); assert.equal(J(g, `return G.inbox.filter(i=>i.sid==${r.sid}&&i.st=="open").length`), 1);
});
test("after one choice the desk card still lists only what fits", () => {
  const g = out(), r = rebuild(g, "G.cap=4"); g.run(`sxDo(${r.sid},"${r.top[0]}")`);
  const o = J(g, `const i=G.inbox.find(i=>i.sid==${r.sid}&&i.st=="open");return i&&i.opts.map(o=>o.id)`); if (o) assert.ok(o.length <= 4, o.join()); else assert.equal(J(g, `return G.sx.st.find(x=>x.id==${r.sid}).pend`), 0);
});
test("a crew story carries its own title, so the desk and the quarter report can name it", () => {
  const g = out(), t = J(g, `const s=sxMake("crw",G.home,{},{tt:"A neighborhood meeting"},"x");const a=STY.crw.ask;STY.crw.ask=()=>null;sxAsk(s);STY.crw.ask=a;return s.t`); assert.equal(t, "A neighborhood meeting");
});
test("no kind of story is named twice in the registry", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/story.js"), "utf8"), reg = src.slice(src.indexOf("SXC={"), src.indexOf("OUTX={"));
  const keys = [...reg.matchAll(/(\w+):\["#/g)].map(m => m[1]); assert.ok(keys.length > 30, "read " + keys.length); assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i), []);
});
test("an open filing warning keeps up: its count, its deadline and its answers follow the game, and it closes once there is nothing left to do", () => {
  const g = out("OH"); g.run(`G.inbox.push({id:901,k:"run",yr:NEXTY(),st:"expired",t:"",body:"",opts:[],q:G.n.q});G.n.q=(NEXTY()-2027)*4+filQ(G.home,NEXTY())-1;genFile()`);
  const c = J(g, FILED); assert.ok(c, "the warning is up"); assert.match(c.b, /closes next quarter/); assert.deepEqual(c.o, ["pet", "yes", "no"]);
  g.run("G.n.q++;G.me.gr={sig:20};runFresh()"); let n = J(g, FILED);
  assert.match(n.b, /closes after this quarter/); assert.doesNotMatch(n.b, /next quarter/); assert.match(n.b, /have 20\b/); assert.deepEqual(n.o, ["pet", "yes", "no"]);
  g.run("G.me.gr={sig:49};G.me.ptk='seat';if(G.me.pt==null)G.me.pt=presTerms(G.me);balVolTick()"); n = J(g, FILED); assert.ok(g.run('petHave("seat")') >= 50, "the volunteers finished the petition");
  assert.deepEqual(n.o, ["yes", "no"], "no answer that would do nothing"); assert.match(n.b, /You have the signatures you need/);
  g.run(`G.run="seat";runFresh()`); assert.equal(J(g, `return G.inbox.find(i=>i.id==${c.id}).st`), "done", "nothing left to decide");
});
test("the comeback card says how many signatures a slot brings, not that you only learn something", () => {
  const g = out(), c = ask(g), t = J(g, `const o=chxNow("i:${c.id}:pet"),f=(o.sure||[]).find(f=>f.t=="sig"),had=petHave("seat");inboxAct(${c.id},"pet");return{w:f&&f.w,real:petHave("seat")-had,say:(o.sure||[]).map(f=>chxSay(f).h).join(" ")}`);
  assert.ok(t.real > 0); assert.equal(t.w, t.real, "the promised number is the number collected"); assert.match(t.say, new RegExp(t.real + " valid signatures")); assert.doesNotMatch(t.say, /learn more/);
});
