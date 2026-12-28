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
