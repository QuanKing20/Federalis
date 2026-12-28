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
test("new careers: nobody shares the player's surname, and governor, President and floor leaders all differ", () => {
  let n = 0;
  for (const [i, nm] of ["Dana Whitfield", "Sam Mahoney", "Ana Garcia", "Lee Kim", "Jo Novak", "Pat Ortega", "Max Cole", "Kit Shaw"].entries()) {
    const run = runtime(ROOT);
    run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st: ["OH", "CA", "TX", "VT"][i % 4], pt: i % 2 ? "R" : "D", sd: 11 + i, nm, start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0`);
    const r = JSON.parse(run(`JSON.stringify((()=>{const all=CHALL.flatMap(c=>members(c)).filter(m=>!m.P).concat([G.gov,G.prs],G.ct?[].concat(G.ct.sc.F,G.ct.sc.S):[],G.con||[]),lead=[G.gov,G.prs];for(const c of CHALL)if(G.ld[c])for(const id of[G.ld[c].lead,G.ld[c].min]){const m=members(c).find(x=>x.id==id);if(m)lead.push(m)}const hd=[...G.ex.ag.S,...G.ex.ag.F].map(a=>who(a.head)).filter(Boolean).concat([G.gov,G.prs]).map(surOf);return{n:all.length,hd,same:all.filter(m=>surOf(m)===surOf(G.me)).map(m=>m.nm),lead:lead.map(surOf)}})())`));
    assert.ok(r.n > 500, "looked at everyone: " + r.n); n++;
    assert.deepEqual(r.same, [], nm);
    assert.equal(new Set(r.lead).size, r.lead.length, nm + ": leaders " + r.lead.join(", "));
    assert.ok(r.hd.length > 10); assert.equal(new Set(r.hd).size, r.hd.length, nm + ": department heads " + r.hd.join(", "));
  }
  assert.equal(n, 8);
});
