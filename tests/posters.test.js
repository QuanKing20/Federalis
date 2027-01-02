"use strict";
// Party colors of plates and cards (posters.js), which say the same as the party badge, and people kept out of new careers without touching any career that already shows them.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const wiz = () => { const run = runtime(ROOT, "?pid75=1&ch102=1&ch57cat=1"); run("render=()=>{};startFresh();MN.on=1"); return run; };
const J = (run, code) => JSON.parse(run("JSON.stringify(" + code + ")"));
const career = pid => { const run = wiz(); run(`ngPid('${pid || "pilot3001"}');NG.nm='Dana Reyes';NG.pa='D';wzBegin()`); return run; };

test("the color says what the party badge says, and follows a change of party", () => {
  const run = career(), pal = m => run(`ppPal(${m})`);
  assert.equal(run("CHALL.flatMap(members).filter(m=>!m.P).every(m=>ppPal(m)===m.p)"), true, "every legislator, also with an earlier job on file");
  assert.equal(run("ppPal(G.S[G.home].gm||{p:'R',job:'lawyer'})!=='N'"), true);
  run("var m=members('SH').find(x=>!x.P&&x.p==='D'&&pfFile(x))"); run("m.p='R'"); assert.equal(pal("m"), "R"); run("m.ind=1"); assert.equal(pal("m"), "N"); assert.doesNotMatch(run("pfImg(m,60,'')"), /data-pp/, "the drawing itself has no party color");
  for (const [who, m] of [["a judge", "{p:'R',jlv:'F',id:9}"], ["a constituent", "{p:'D',cn:1,id:9}"], ["the head of a company", "{p:'D',ent:1,id:9}"], ["an independent", "{p:'D',aff:'I',id:9}"], ["nobody", "null"]]) assert.equal(pal(m), "N", who);
  assert.equal(run("G.ct.sc.F.length+G.ct.sc.S.length>10&&G.ct.sc.F.concat(G.ct.sc.S).every(id=>who(id)&&ppPal(who(id))==='N')"), true, "the justices of the real career");
  assert.equal(pal("G.me"), "D"); run("G.me.aff='I'"); assert.equal(pal("G.me"), "N");
});

test("your own staff has no party color, and drawing a face creates nothing", () => {
  const run = career(); run("var m=members('SH').find(x=>!x.P&&x.p==='D');delete G.me.crew;var before=JSON.stringify(G);pfImg(m,60,'')");
  assert.equal(run("JSON.stringify(G)===before"), true);
  run("G.me.crew={ld:[{m}],cd:null}"); assert.equal(run("ppPal(m)"), "N"); run("G.me.crew={ld:[],cd:{l:[{m}]}}"); assert.equal(run("ppPal(m)"), "N"); run("G.me.crew={ld:[],cd:null}"); assert.equal(run("ppPal(m)"), "D");
});

test("a new character has no party color until a party is chosen", () => {
  const run = wiz(); run("ngPid('pilot3009');NG.pa='R';NG.prm=null;MN.step=0"); assert.equal(run("ppNew()"), "U", "gray until the party step: plum would say independent"); assert.match(run("cwStage()"), /cw-info" data-pp="U"/);
  run("MN.step=2"); assert.equal(run("ppNew()"), "U", "still gray on the party page until one is pressed"); run("NG.nm='Dana Reyes'"); assert.equal(run("wzAllowed(5)"), 2); run("ngParty('R')"); assert.equal(run("ppNew()"), "R"); assert.match(run("cwStage()"), /cw-info" data-pp="R"/); run("NG.pa='I'"); assert.equal(run("ppNew()"), "N");
});

test("thirteen people are not offered and not given to anyone in a new career", () => {
  const run = wiz(); assert.equal(run("PF_OUT.size"), 13); assert.equal(run("[...PF_OUT].every(i=>pfIdx().has(i))"), true, "they stay in the library for careers that have them");
  assert.equal(run("pfList(PFF_DEF()).some(e=>PF_OUT.has(e.i))||cwLooks().flat().some(e=>PF_OUT.has(e.i))"), false);
  const g = career(); assert.equal(g("G.cast.out"), 1);
  g("for(let i=0;i<24;i++)nq()"); assert.equal(g("Object.values(G.cast.f).filter(f=>PF_OUT.has(f)).length"), 0); assert.ok(g("Object.keys(G.cast.f).length") > 40);
});

test("a career from before keeps every face, also one of the thirteen, and Play again keeps the player's", () => {
  const run = career(); run("delete G.cast.out;var id=+Object.keys(G.cast.f).find(i=>!castPlayerFace||G.cast.f[i]);G.cast.f[id]='studio0015';castHold();var was=JSON.stringify(G.cast.f)");
  run("nq()"); assert.equal(run("G.cast.f[id]"), "studio0015"); assert.equal(run("G.cast.out"), undefined);
  const w = wiz(); w("NG.keep='studio0018';ngPid('studio0018')"); assert.match(w("cwStage()"), /portraits-new\/studio0018\w\.webp/);
  assert.equal(w("cwLooks().flat().filter(e=>PF_OUT.has(e.i)).map(e=>e.i).join()"), "studio0018");
});

test("no combination of filters leads to an empty wall", () => {
  const run = wiz(), bad = J(run, `(()=>{const bad=[],D=PFF_DEF();for(const g of [-1,0,2])for(const h of ["",...cwHairs().map(x=>x[0])])for(const sk of ["","l","m","d"])for(const gl of [0,1])for(const fh of [0,1]){
    const f={...D,g,h,sk,gl,fh};if(pfList(f).length)continue;
    for(const k of Object.keys(f))if(f[k]!==D[k]){NG.pff={...f,[k]:D[k]};if(pfList().length&&!cwNone(k,f[k]))bad.push(JSON.stringify(f)+" by pressing "+k)}}return bad})()`);
  assert.deepEqual(bad, []); run("NG.pff={g:0,sk:'d',gl:0,fh:0,h:''}"); assert.equal(run("cwNone('g',2)"), false, "a filter with people in it stays open");
  run("NG.pff=PFF_DEF();NG.pff.g=0"); assert.match(run("pfFilterH()"), /disabled[^>]*data-k="cw-fh1"/, "no beards among the women: the button is off");
});

test("everything beside the wall is about the face being pointed at, and pointing chooses nothing", () => {
  const run = wiz(); run("ngPid('pilot3009');MN.step=0"); const before = run("JSON.stringify(NG)"), h = run("cwStage(pfIdx().get('pilot3001'))");
  const shown = [...h.split("<h3")[0].matchAll(/portraits-new\/(\w+)[a-g]\.webp/g)].map(m => m[1]);
  assert.equal(shown.length, 8, "large and seven ages"); assert.deepEqual([...new Set(shown)], ["pilot3001"]);
  assert.ok(h.includes(run("esc(cwDesc(pfIdx().get('pilot3001')))"))); assert.equal(run("JSON.stringify(NG)"), before);
});

test("the thirteen come off the reserve, so ordinary colleagues in a new career are painted as often as before", () => {
  // The wizard and newGame both seed from Date.now when no seed is entered.
  // Sample it once per pair so the control has the same members and offices.
  const n = "members('SH').filter(m=>!m.P&&G.cast.f[m.id]).length";
  for (const time of [Date.now(), 5, 338]) {
    function start(retire) {
      const run = wiz();
      run(`Date.now=()=>${time};startFresh();MN.on=1;${retire ? "" : "PF_OUT.clear();"}ngPid('pilot3009');NG.nm='Dana Reyes';NG.pa='D';wzBegin()`);
      return run;
    }
    const run = start(true), old = start(false);
    assert.equal(run("castReserve()"), 202); assert.equal(run("castKeep()"), 8);
    const roster = "members('SH').map(m=>[m.id,m.nm,m.p])";
    assert.deepEqual(J(run, roster), J(old, roster), "compare the same chamber");
    assert.equal(run(n), old(n), "the same number as with every painting in use, clock " + time);
    run("delete G.cast.out"); assert.equal(run("castReserve()"), 215); assert.equal(run("castKeep()"), 6, "a career from before keeps its limit");
  }
});

test("the election-night panel grows with its contents, and its top can always be reached", () => {
  const css = fs.readFileSync(path.join(ROOT, "src/ui4.css"), "utf8");
  assert.match(css, /html body \.night\.nv-a>\.nbox\{max-height:none\}/); assert.match(css, /html body \.night\.nv-a\{align-content:safe center\}/);
});
