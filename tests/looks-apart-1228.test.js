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
