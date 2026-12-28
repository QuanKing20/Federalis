"use strict";
// Run: node candidate-qa/president-keeps-playing.cjs [desktop-preview] [--write FILE | --damaged FILE]
// Controlled scenario: a well-known, well-connected governor runs a real presidential campaign; seeds are tried until one wins.
// Then the career plays on: every quarter must finish, the save must reopen to the same state, and the next quarter must run from it.
const { runtime, ROOT } = require("../tests/lib/desktop-runtime.js"), path = require("node:path");
const root = process.argv[2] && !process.argv[2].startsWith("--") ? path.resolve(process.argv[2]) : ROOT, QUARTERS = 12;
function winner(seed, drive, st = "OH") {
  const run = runtime(root);
  run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${seed % 2 ? "D" : "R"}",sd:${seed},nm:"Tester",start:"office",age:48,se:"comp"});G.intro=0;MN.on=0;G.inbox=[];${st === "OH" ? "" : "for(let i=0;i<4;i++){if(G.en)enClose();G.inbox=[];tick(1)}if(G.en)enClose();G.en=null;"}
    (()=>{const me=G.me;me.acc=[1,2,3,4,5,6,7,8].map(i=>({q:0,t:"Law "+i,iss:["edu"],ch:"SH"}));G.yrs=16;me.hi=2;me.nid=95;
    G.off=1;syncSeat();setExec("gov",me);CHALL.flatMap(members).filter(m=>!m.P&&m.p==me.p).forEach(m=>remember(m,"help",90,"t",0));
    me.pet={pres:9999999,gov:9999999};${drive ? 'me.pt="gov";' : ""}G.cr=9e6;G.cash=9e6;G.run="pres";G.camp=null;ensureCamp()})()`);
  if (run("G.camp&&G.camp.k") !== "pres") return null;
  for (let i = 0; i < 10 && run("G.off") !== 2; i++) run(`if(G.en)enClose();G.cap=4;G.cash=9e6;try{adBuy("rec",3);fieldBuy(3);appear("s");outreach()}catch(e){}G.inbox=[];tick(1);G.inbox=[]`);
  return run("G.off") === 2 ? run : null;
}
// With --write FILE the script only saves two damaged careers (the state left behind when the quarter after the win stops half way); with --damaged FILE it opens them.
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; }, fs = require("node:fs");
if (arg("--write")) {
  const out = []; for (const drive of [false, true]) { let run = null; for (let s = 1; s <= 40 && !run; s++) run = winner(s, drive); let threw = ""; try { run("if(G.en)enClose();G.inbox=[];tick(1)"); } catch (e) { threw = String(e.message); } out.push({ drive, threw, pt: run("G.me.pt"), q: run("G.n.q"), save: run("saveText()") }); }
  fs.writeFileSync(arg("--write"), JSON.stringify(out)); console.log(out.map(o => [o.drive, o.threw, o.pt, o.q].join(" / ")).join("\n")); process.exit(0);
}
let bad = 0, wins = 0;
const ok = (name, pass, why) => { if (!pass) bad++; console.log((pass ? "PASS " : "FAIL ") + name + (pass || !why ? "" : " " + why)); };
for (const drive of [false, true]) {
  let run = null, seed = 1; for (; seed <= 40 && !run; seed++) run = winner(seed, drive);
  const label = drive ? "after an earlier petition drive" : "without a petition drive";
  ok("a presidential win was reached " + label, !!run); if (!run) continue; wins++;
  ok("terms won is counted as a number " + label, run("(typeof G.me.pt==='number'?G.me.pt:'text:'+G.me.pt)") === 1, String(run("G.me.pt")));
  let q = 0, err = ""; const q0 = run("G.n.q");
  try { for (; q < QUARTERS; q++) run("if(G.en)enClose();G.inbox=[];tick(1)"); } catch (e) { err = String(e.message || e); }
  ok(QUARTERS + " quarters play on " + label, !err && run("G.n.q") === q0 + QUARTERS, "stopped after " + q + ": " + err);
  let same = false; try { const s = run("saveText()"); run(`loadText(${JSON.stringify(s)})`); same = run("G.n.q") === q0 + QUARTERS; run("if(G.en)enClose();tick(1)"); same = same && run("G.n.q") === q0 + QUARTERS + 1; } catch (e) { err = String(e.message || e); same = false; }
  ok("the save reopens and the next quarter runs " + label, same, err);
}
// Virginia, New Jersey and Mississippi vote for governor in odd years, inside a presidential term: the quarter must run and the election must be held.
for (const [st, yr] of [["VA", 2029], ["NJ", 2029], ["MS", 2031]]) {
  let run = null; for (let s = 1; s <= 40 && !run; s++) run = winner(s, false, st);
  ok(`a president from ${st} was elected from a clean start`, !!run); if (!run) continue;
  const before = run("G.gov.id+'/'+(G.gov.tm||1)"); let err = "", held = 0;
  try { while (!(run("Y0()") === yr + 1)) { run("G.E=null;if(G.en)enClose();G.inbox=[];const y=Y0(),qq=G.n.q%4;tick(1)".replace("const y=Y0(),qq=G.n.q%4;", "")); if (run("!!G.E") && run("G.n.q") === (yr - 2027) * 4 + 3) held = 1; } } catch (e) { err = String(e.message || e); }
  const after = err ? "" : run("G.gov.id+'/'+(G.gov.tm||1)");
  ok(`${st} elects its governor in November ${yr} while its president serves`, !err && held === 1 && after !== before, err || `held ${held}, governor ${before} then ${after}`);
}
if (arg("--damaged")) for (const d of JSON.parse(fs.readFileSync(arg("--damaged"), "utf8"))) {
  const run = runtime(root); let err = "", q = -1;
  try { run(`render=()=>{};MN.on=0;loadText(${JSON.stringify(d.save)})`); q = run("G.n.q"); for (let i = 0; i < 8; i++) run("if(G.en)enClose();G.inbox=[];tick(1)"); } catch (e) { err = String(e.message || e); }
  ok(`a career damaged in an older build (terms won held ${JSON.stringify(d.pt)}) opens and plays 8 quarters`, !err && q === d.q && run("G.n.q") === q + 8, err);
  { const n = run("typeof presTerms===\"function\"?presTerms(G.me):G.me.pt"); ok("the game counts it as one term won", n === 1, JSON.stringify(n)); }
}
if (wins < 2) bad++;
process.exitCode = bad ? 1 : 0;
