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
