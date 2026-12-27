"use strict";
// The two floor leaders of a chamber never share a surname in a new game (it reads as a bug); saves made before keep their leaders.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const probe = `(()=>{const o=[];for(const ch of Object.keys(G.ld)){const l=G.ld[ch];if(!l)continue;const f=id=>{const m=(typeof members==="function"?members(ch):[]).find(x=>x.id==id);return m?String(m.nm).trim().split(/\\s+/).pop():null};o.push([ch,f(l.lead),f(l.min)])}return o})()`;
test("new games: leader and minority leader never share a surname, across many seeds", () => {
  let checked = 0;
  for (let sd = 1; sd <= 40; sd++) {
    const run = runtime(ROOT);
    run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st: ["OH", "CA", "TX", "VT", "WY"][sd % 5], pt: "D", sd, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0`);
    assert.equal(run("G.lsn"), 1, "new games carry the marker");
    for (let i = 0; i < 3; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
    for (const [ch, a, b] of run(probe)) { if (a && b) { checked++; assert.notEqual(a, b, `seed ${sd} ${ch}: both leaders are named ${a}`); } }
  }
  assert.ok(checked > 100, "enough chambers were compared");
});
test("a forced clash is avoided in a new game and left alone in an older save", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0`);
  const r = run(`(()=>{const ch="SH",l=G.ld[ch],M=members(ch),L=M.find(m=>m.id==l.lead),Mn=M.find(m=>m.id==l.min);Mn.nm=Mn.nm.split(" ")[0]+" "+L.nm.trim().split(" ").pop();
    delete G.lsn;organize(ch);const old=G.ld[ch].min==Mn.id;G.lsn=1;organize(ch);const nw=M.find(m=>m.id==G.ld[ch].min);return {old,differs:nw.id!=Mn.id,sur:nw.nm.trim().split(" ").pop()!=L.nm.trim().split(" ").pop()}})()`);
  assert.equal(r.old, true, "an older save keeps its minority leader");
  assert.equal(r.differs, true, "a new game picks someone else");
  assert.equal(r.sur, true);
});
