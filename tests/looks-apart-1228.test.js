"use strict";
// People the player deals with are painted with different looks, look-alikes go to people rarely met, and the corrected ages apply to new careers only (docs/research/portrait-casting.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const start = (st, pt, sd) => { const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt, sd, nm: "Dana Whitfield", start: "office", age: 40, se: "safe" })});G.intro=0;MN.on=0;G.inbox=[]`); return run };
// pairs of dealt-with people (and the player) whose paintings a player would take for the same person
const PAIRS = `(()=>{const L=[...castDealt().keys()].map(castFaceOf).filter(Boolean).concat(castPlayerFace()||[]).map(castLook),n=new Map();for(const k of L)n.set(k,(n.get(k)||0)+1);let p=0;for(const c of n.values())p+=c*(c-1)/2;return{people:L.length,p}})()`;
const live = (run, quarters) => { for (let q = 0; q < quarters; q++) run(`{if(G.en)enClose();G.mm=[];G.inbox=[];const ch=pch();if(ch){const M=members(ch).filter(m=>!m.P),b=G.bills.find(x=>x.ch===ch&&!x.req);for(let i=0;b&&i<3;i++){G.cap=9;G.cv=null;talk(M[Math.floor(hn(G.n.q>>1,i)*M.length)].id,b.id)}G.cv=null}tick(1)}`) };

test("few of the people the player deals with look alike, in every kind of state", () => {
  let now = 0, before = 0, people = 0; const N = [["OH", "D", 1], ["TX", "R", 2], ["CA", "D", 3], ["GA", "R", 4], ["WI", "D", 5]];
  for (const [st, pt, sd] of N) { const a = start(st, pt, sd), b = start(st, pt, sd); b("castApart=()=>{};G.cast=castFresh();castSync('test')"); live(a, 12); live(b, 12); const x = J(a, PAIRS); now += x.p; people += x.people; before += J(b, PAIRS).p; }
  assert.ok(people / N.length > 30, "enough people to judge by: " + people);
  assert.ok(now / N.length <= 4, "look-alike pairs per career: " + now / N.length); assert.ok(now * 3 < before, `${now} pairs, ${before} without the rule`);
});
test("the leaders and the player's own face come from different looks when there are enough of them", () => {
  const run = start("OH", "D", 6), r = J(run, `(()=>{const m=members("USH").find(x=>!x.P&&G.cast.f[x.id]==null&&lookOf(x).g===0),a=lookOf(m),pe=PFL.find(e=>pfCompatible(a,e)&&castLook(e.i)!==e.i&&PFL.some(x=>x!==e&&castLook(x.i)===castLook(e.i)&&pfCompatible(a,x)));
    castPlayerFace=()=>pe.i;G.cast.f={};const alone=castPick(m,new Map(),new Map(),0,"pin",new Map());
    // a friend who wears that first choice sends the next person to another look
    const f=PFL.find(x=>x.i!==alone&&castLook(x.i)===castLook(alone))||{i:alone},K=new Map([[999,"pin"]]);return{own:castLook(alone)===castLook(pe.i),next:castLook(castPick(m,new Map([[f.i,999]]),new Map(),0,"act",K))===castLook(alone)}})()`);
  assert.deepEqual(r, { own: false, next: false });
});
test("a face already given stays, however many look like it", () => {
  const run = start("PA", "R", 7), r = J(run, `(()=>{G.cast=castFresh();const g=castApart;castApart=()=>{};castSync("old");castApart=g;const was={...G.cast.f};castSync("now");return{n:Object.keys(was).length,moved:Object.keys(was).filter(id=>G.cast.f[id]!==was[id]).length}})()`);
  assert.ok(r.n > 30); assert.equal(r.moved, 0);
});
test("five people age in the corrected order in a new career, and as before in a career that already showed them", () => {
  const run = start("OH", "D", 8), ids = ["cast071", "cast299", "studio2018", "studio2032", "studio2019"], ord = () => J(run, `${JSON.stringify(ids)}.map(i=>pfStages(pfIdx().get(i)))`);
  const fixed = ["fabgced", "fabgced", "abcdefg", "abcdefg", "abdcfeg"], old = ["fabgcde", "fabgcde", "abcdfeg", "abcdfeg", "abcdefg"];
  assert.deepEqual(ord(), fixed); assert.equal(run("loadText(saveText())"), true); assert.deepEqual(ord(), fixed, "saved with the career");
  run("delete G.cast.ag"); assert.deepEqual(ord(), old, "begun in an earlier build"); run("G.cast={v:1,off:1}"); assert.deepEqual(ord(), old);
  run("MN.on=1;MN.v='new'"); assert.deepEqual(ord(), fixed, "choosing a portrait for a new career while an older one is open"); run("MN.v='main'"); assert.deepEqual(ord(), old);
  for (const o of fixed) assert.equal([...o].sort().join(""), "abcdefg", "every painting is still used once");
  assert.equal(run("[...pfIdx().keys()].filter(i=>pfAgeFix.has(i)).length"), 5);
});
const BILL = `(()=>{const b=mkB("Minimum Wage Act",[{t:"mw",d:2}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);return b})()`;
test("the swing votes on the player's bill are painted when it is introduced, and a low stock leaves them for the meeting", () => {
  const run = start("TX", "D", 11), a = J(run, `(()=>{const was={...G.cast.f},b=${BILL},f=swing(b).map(x=>G.cast.f[x.m.id]).filter(Boolean);return{n:swing(b).length,had:swing(b).filter(x=>was[x.m.id]!=null).length,now:f.length,own:new Set(f).size,looks:new Set(f.map(castLook)).size,moved:Object.keys(was).filter(id=>G.cast.f[id]!==was[id]).length,met:swing(b).some(x=>was[x.m.id]==null&&G.cast.met[x.m.id])}})()`);
  assert.ok(a.n >= 4 && a.had < a.n, JSON.stringify(a)); assert.equal(a.now, a.n); assert.equal(a.own, a.n, "no face twice"); assert.equal(a.moved, 0); assert.ok(a.looks >= a.n - 1, "different looks: " + JSON.stringify(a)); assert.equal(a.met, false, "being listed is not a meeting");
  const run2 = start("TX", "R", 4), b = J(run2, `(()=>{for(const g of [0,2])for(const e of PFL){if(castFree(g,999)<40)break;if(e.g===g&&!Object.values(G.cast.f).includes(e.i)&&!G.cast.rel[e.i])G.cast.rel[e.i]=[G.n.q,0,60,-1]}
    const was={...G.cast.f},b=${BILL},L=swing(b).map(x=>x.m.id),u=L.find(id=>G.cast.f[id]==null),same=L.every(id=>G.cast.f[id]===was[id]);G.cap=4;talk(u,b.id);return{same,met:G.cast.f[u]!=null}})()`);
  assert.deepEqual(b, { same: true, met: true });
});
test("opening the bill's campaign and other screens changes no vote, election, event or face", () => {
  const play = open => { const run = start("TX", "D", 11), seen = {}; let moved = 0; run("document.getElementById=()=>document.body;globalThis.queueMicrotask=()=>{}");
    for (let q = 0; q < 12; q++) { run(`{if(pch()&&!G.bills.some(b=>b.sp.id===0&&!b.req&&b.ch===pch()))${BILL};if(G.en)enClose();G.mm=[]}`);
      if (open) run(`{const L=G.bills.filter(b=>b.ch===pch()).slice(0,6);for(const b of ${q % 2}?L:L.reverse()){G.foc=null;focusBill(b.id);if(b.st==="committee"||b.st==="calendar")campaign(b)}G.foc=null;for(const t of ${q % 2 ? '["People","Elections","Legislature","Office"]' : '["Office","Legislature","Elections","People"]'}){tab=t;render0()}G.inbox=G.inbox}`);
      run("tick(1)"); const f = JSON.parse(run("JSON.stringify(G.cast.f)")); for (const id in f) { if (seen[id] && seen[id] !== f[id]) moved++; seen[id] = f[id]; } }
    return { moved, faces: seen, game: run("(()=>{const c={...G};delete c.foc;return JSON.stringify(c)+JSON.stringify(R)})()") } };
  const a = play(false), b = play(true); assert.equal(a.moved + b.moved, 0); assert.ok(Object.keys(a.faces).length > 60);
  assert.deepEqual(b.faces, a.faces, "the same people have the same faces"); assert.ok(a.game === b.game, "the whole game, votes, elections and events included, is the same byte for byte");
});
test("everyone running against the player for the nomination has a face from the day the campaign is filed", () => {
  let checked = 0; for (const sd of [1, 2, 3, 4]) { const run = start("TX", "D", sd), r = J(run, `(()=>{const C=buildContest("pres",2028);G.camp=C;p75Safe("filing");const L=[...C.hop[G.me.p]].filter(m=>m&&!m.P);return{n:L.length,bare:L.filter(m=>!G.cast.f[m.id]).map(m=>m.nm),faces:new Set(L.map(m=>G.cast.f[m.id])).size}})()`); checked += r.n; assert.deepEqual(r.bare, []); assert.equal(r.faces, r.n); }
  assert.ok(checked >= 4, "rivals looked at: " + checked);
});
