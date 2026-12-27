"use strict";
// Portrait casting: a face belongs to a person while they matter, never to two known people at once, and returns only after a long cooldown.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const FLAGS = "?storage=idb&saveworker=1&tfui=1&pid75=1&ch80=1&ch79=on&ch76=on&ch70c=B&ch70h=A&ch67l=A&ch67s=B&ch59=on&ch59v=A&elx=1&ofx=1&ch89=1&ch57cat=1&ch92=1&ch94=1&ch95=1&ch96=1&ch97=1&ch98=1&ch100=1&ch101=1&ch102=1&ch103=1&ch104=1&ch105=1&ch106=1&ch107=1&ch109=1&techsave=1"; // the shipped launcher's query (tools/runtime-profile/launch.cjs)
function game(seed, q, flags = FLAGS, st = "OH") {
  const run = runtime(ROOT);
  run(`location.search=${JSON.stringify(flags)};render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt: "D", sd: seed, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`);
  for (let i = 0; i < q; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
  return run;
}
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
test("known people are painted and never share a face; the unmet show a directory nameplate", () => {
  const run = game(2, 24);
  const r = J(run, `(()=>{const K=castKnown(),by={};let miss=0;for(const [id] of K){const e=pfPick(who(id));if(!e){miss++;continue}(by[e.i]=by[e.i]||[]).push(id)}
   const dup=Object.values(by).filter(a=>a.length>1).length;const st=pid75Stats();return{n:K.size,miss,dup,painted:st.painted,roster:st.roster}})()`);
  assert.ok(r.n > 30, "a real cast of known people: " + r.n);
  assert.equal(r.miss, 0, "every known person has a painting");
  assert.equal(r.dup, 0, "no two known people share a face");
  assert.ok(r.painted < r.roster, "the unmet are not painted");
  const plate = run(`(()=>{const K=castKnown();const m=members("USH").find(x=>!x.P&&!K.has(x.id));return portrait(m,64)})()`);
  assert.match(plate, /class="pt pf-plate pf-plate-[DRI] /);
  assert.ok(!plate.includes("<img"));
});
test("a nameplate escapes the name and reads without allocating anything", () => {
  const run = game(2, 2);
  const html = run(`(()=>{const m={id:99999991,nm:'<img src=x onerror=alert(1)> Zed',p:"R"};const before=JSON.stringify(G.cast);const h=portrait(m,80);return [h,before===JSON.stringify(G.cast)]})()`);
  assert.ok(!html[0].includes("<img"), "no raw markup");
  assert.equal(html[1], true, "rendering does not change casting state");
});
test("pinned people keep their face for life and released faces wait out the cooldown", () => {
  const run = game(3, 0), seen = {}, holders = {};
  let viol = [];
  for (let q = 1; q <= 64; q++) {
    run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
    const s = J(run, `({q:G.n.q,f:G.cast.f,pin:G.cast.pin,met:G.cast.met})`);
    for (const [id, f] of Object.entries(s.f)) {
      if (s.pin[id] && seen[id] && seen[id] !== f) viol.push("pinned face changed " + id);
      seen[id] = f;
      const h = holders[f];
      if (h && h.id !== id && s.q - h.q < (h.met ? 60 : 8)) viol.push(`face ${f} ${h.id}->${id} after ${s.q - h.q}q (met ${h.met}) q${s.q} rel ${JSON.stringify(J(run,"G.cast.rel[\""+f+"\"]"))} old ${JSON.stringify(J(run,"[G.cast.old[\""+h.id+"\"],G.cast.old[\""+id+"\"]]"))}`);
    }
    const now = new Set(Object.values(s.f));
    for (const [id, f] of Object.entries(s.f)) holders[f] = { id, q: s.q, met: !!s.met[id] };
    for (const f of Object.keys(holders)) if (!now.has(f) && holders[f].q === undefined) delete holders[f];
  }
  assert.deepEqual(viol, []);
});
test("the same seed casts the same faces, and a saved and reloaded game keeps them", () => {
  const a = J(game(4, 12), "G.cast"), b = J(game(4, 12), "G.cast");
  assert.deepEqual(a, b);
  const run = game(4, 12);
  const before = J(run, `Object.fromEntries(members("SH").map(m=>[m.id,(pfPick(m)||{}).i||null]))`);
  const text = run("saveText()");
  const run2 = runtime(ROOT);
  run2(`location.search=${JSON.stringify(FLAGS)};render=()=>{};startFresh()`);
  assert.equal(run2(`loadText(${JSON.stringify(text)})`), true);
  assert.deepEqual(J(run2, `Object.fromEntries(members("SH").map(m=>[m.id,(pfPick(m)||{}).i||null]))`), before);
});
test("casting never changes the simulation: the same seed plays out the same with and without portraits", () => {
  const strip = run => J(run, `(()=>{const g=JSON.parse(JSON.stringify(G));delete g.cast;delete g.pf75;delete g.pf;delete g.cat102;return g})()`);
  const a = strip(game(5, 16)), b = strip(game(5, 16, ""));
  assert.deepEqual(a.n, b.n);
  assert.deepEqual(a.leg.map(m => m.id), b.leg.map(m => m.id));
  assert.deepEqual(a.pool && Object.keys(a.pool), b.pool && Object.keys(b.pool));
});
test("a career saved before casting keeps every face it shows", () => {
  const run = game(6, 10);
  // Rebuild what an older save holds: the original allocation for everyone, no casting state.
  run(`delete G.cast;delete G.pf75;delete G.pf;_castSync("new")`);
  const ids = J(run, `pid75Roster().map(r=>r[1])`);
  const shows = () => J(run, `Object.fromEntries(pid75Roster().map(r=>[r[1],(G.cast?castFaceOf(r[1]):castLegacyFace(r[1]))||null]))`);
  const before = shows();
  assert.ok(ids.every(id => before[id]), "the old save paints everyone");
  run(`pid75Sync("load")`);
  assert.equal(run("G.cast.lg"), 1);
  const known = J(run, `[...castKnown().keys()]`);
  const after = shows();
  for (const id of known) assert.equal(after[id], before[id], "known person " + id + " keeps their face");
  // anyone else changes only by giving up a face that a known person now holds (the nameplate replaces a shared painting)
  const heldByKnown = new Set(known.map(id => after[id]));
  for (const id of ids) if (after[id] !== before[id]) {
    assert.equal(after[id], null, "person " + id + " is never given a different face");
    assert.ok(heldByKnown.has(before[id]), "person " + id + " lost a face nobody known holds");
  }
  // someone new who enters the story is cast without sharing a known person's face
  for (let i = 0; i < 12; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
  const dup = J(run, `(()=>{const by={};for(const [id] of castKnown()){const e=pfPick(who(id));if(e)(by[e.i]=by[e.i]||[]).push(id)}return Object.values(by).filter(a=>a.length>1).length})()`);
  assert.ok(dup <= 2, "legacy sharing among known people is bounded: " + dup);
});
test("someone you deal with is painted at once, on the same screen, and rendering never casts", () => {
  const run = game(2, 2);
  const r = J(run, `(()=>{const K=castKnown();const m=members("USH").find(x=>!x.P&&!K.has(x.id));const before=!!pfPick(m);portrait(m,64);const still=!!pfPick(m);
   remember(m,"help",8,"backed your bill");const after=pfPick(m);const again=pfPick(m);return{before,still,after:after&&after.i,again:again&&again.i}})()`);
  assert.equal(r.before, false);
  assert.equal(r.still, false, "drawing the card does not cast");
  assert.ok(r.after, "the dealing casts the person immediately");
  assert.equal(r.again, r.after);
});
test("the nameplate shows party, chamber and seat at card size and initials alone at circle size", () => {
  const run = game(2, 2);
  const [big, small] = J(run, `(()=>{const K=castKnown();const m=members("USH").find(x=>!x.P&&!K.has(x.id));return[portrait(m,120),portrait(m,28)]})()`);
  assert.match(big, /<u>(Dem|Rep|Ind)<\/u>.*<i>U\.S\. House<\/i><s>[A-Z]{2}-?\d*<\/s>/);
  assert.match(small, /pf-plate-xs/);
});
