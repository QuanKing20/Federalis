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
test("Ohio: a representative serves four two-year terms, not five", () => {
  const g = start("OH", "R", 101), seen = [];
  // CONTROLLED clock: only the years served move
  for (const y of [2028, 2030, 2032, 2034]) seen.push(J(g, `G.n.q=(${y}-2027)*4;G.me.hy={0:${y}-2027};G.me.tls={0:{y:${y}-2027,l:G.n.q}};return[NEXTY(),eligP("seat")]`));
  assert.deepEqual(seen.slice(0, 3), [[2028, ""], [2030, ""], [2032, ""]]);
  assert.equal(seen[3][0], 2034); assert.match(seen[3][1], /^Ohio limits state representatives to 8 years in office in a row/);
});
test("Ohio: the State Senate stays open, and the House reopens four years after leaving", () => {
  const g = start("OH"); g.run("G.n.q=28"); serve(g, 0, 7);
  assert.equal(J(g, `return eligP("ss")`), "");
  // out of office after the November 2034 election; the seat was last held in the quarter 31 (Q4 2034)
  g.run("G.off=-1;G.me.hy={0:8};G.me.tls={0:{y:8,l:31}}");
  const at = y => J(g, `G.n.q=(${y}-2027)*4;return eligP("seat")`);
  assert.match(at(2036), /again in 2038/); assert.equal(at(2038), "");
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
test("a governor at the limit is told the rule; a member who simply missed filing still hears that", () => {
  const g = start("OH"); g.run(`G.off=1;G.gov=G.me;G.me.now="Governor";G.me.tm=2;G.run="none";G.camp=null;G.n.q=46`);
  assert.equal(J(g, "const L=ltOn();return L&&L.why"), "limit"); assert.match(J(g, "return ltWhy(ltOn())"), /two consecutive terms/);
  const h = start("PA"); h.run(`G.n.q=(seatYr()-2027)*4+2;G.run="none";G.camp=null;delete G.me.nr`);
  assert.equal(J(h, "const L=ltOn();return L&&L.why"), "late"); assert.match(J(h, "return ltWhy(ltOn())"), /did not file/);
});
test("the Elections timeline agrees with the card: the State Senate is shown, and the House reopens in 2038", () => {
  const g = start("OH", "R", 101); g.run("G.n.q=28"); serve(g, 0, 7);
  const h = g.run("cpRoadH()"), rows = h.split("<tr").slice(2), house = rows.find(r => /State House/.test(r)), dots = [...house.matchAll(/cp-dot cp-([a-z]+)/g)].map(m => m[1]);
  assert.deepEqual(dots.slice(0, 2), ["barred", "barred"], "2034 and 2036"); assert.equal(dots[2], "open", "2038");
  assert.ok(rows.some(r => /State Senate/.test(r)), "the State Senate row");
});
