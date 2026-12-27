"use strict";
// Benchmarks casting over a long career: time per sync, heap, and size of G.cast.  node tools/casting/bench.js [--quarters=120]
const { runtime, ROOT } = require("../../tests/lib/desktop-runtime.js");
const Q = +((process.argv.find(x => x.startsWith("--quarters=")) || "--quarters=120").slice(11));
const run = runtime(ROOT);
run(`location.search="?storage=idb&saveworker=1&tfui=1&pid75=1&ch80=1&ch79=on&ch76=on&ch70c=B&ch70h=A&ch67l=A&ch67s=B&ch59=on&ch59v=A&elx=1&ofx=1&ch89=1&ch57cat=1&ch92=1&ch94=1&ch95=1&ch96=1&ch97=1&ch98=1&ch100=1&ch101=1&ch102=1&ch103=1&ch104=1&ch105=1&ch106=1&ch107=1&ch109=1&techsave=1";render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0`);
const t = [];let tickMs = 0;
for (let q = 1; q <= Q; q++) {
  const a = process.hrtime.bigint();
  run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
  tickMs += Number(process.hrtime.bigint() - a) / 1e6;
  const b = process.hrtime.bigint();
  run('pid75Sync("bench")');
  t.push(Number(process.hrtime.bigint() - b) / 1e6);
  if (q % 40 === 0) { global.gc && global.gc(); const s = JSON.parse(run("JSON.stringify(pid75Stats())")); console.log(`q${q}: sync ${t[q - 1].toFixed(1)} ms, G.cast ${(run("JSON.stringify(G.cast).length") / 1024).toFixed(1)} KB, heap ${(process.memoryUsage().heapUsed / 1048576).toFixed(0)} MB, painted ${s.painted}/${s.roster}, known ${s.known} (painted ${s.knownPainted}), seated-only ${s.seatedPainted}/${s.seated}, known sharing ${s.knownShared}, pinned ${s.pinned}, cooling ${s.released}, free ${s.free}`); }
}
t.sort((a, b) => a - b);
console.log(`sync median ${t[t.length >> 1].toFixed(1)} ms, p95 ${t[Math.floor(t.length * .95)].toFixed(1)} ms, max ${t[t.length - 1].toFixed(1)} ms; whole quarter incl. sync averages ${(tickMs / Q).toFixed(0)} ms`);
const r0 = process.hrtime.bigint();
run(`(()=>{let n=0;for(const ch of CHALL)for(const m of members(ch)){n+=portrait(m,48).length}return n})()`);
console.log(`rendering every portrait of every chamber (${run("CHALL.reduce((a,c)=>a+members(c).length,0)")} people): ${(Number(process.hrtime.bigint() - r0) / 1e6).toFixed(0)} ms`);
