"use strict";
// Checks the casting promises over many careers, every quarter.  node tools/casting/scan.js --quarters=48 --states=OH,TX --seeds=1-6 --parties=D,R --modes=free,keep,cong
// free: nobody campaigns, so the player usually loses the seat; keep: held in the state House; cong: held in the U.S. House.
const { runtime, ROOT } = require("../../tests/lib/desktop-runtime.js"), FLAGS = require("./flags.js");
function career({ st, seed, pt, mode, quarters }) {
  const run = runtime(ROOT, FLAGS); if (process.env.CAST) run(process.env.CAST); const J = s => JSON.parse(run(`JSON.stringify(${s})`)), first = {}, last = {}, seatOnly = new Set();
  const o = { st, seed, pt, mode, reused: 0, missing: [], frontMissing: [], shared: [], changed: [], early: [], late: 0, promoted: 0, met: 0, metPlain: 0, metQ: [], letters: 0, maxDealt: 0, minAvail: 1e9, seatPlain: 0, errors: 0 };
  run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt, sd: seed, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[];globalThis.__me=G.leg.find(m=>m.P);globalThis.__er=0`);
  if (mode === "cong") run(`G.USH[0]=__me;G.off=4;pid75Sync("scan")`);
  for (let i = 0; i <= quarters; i++) {
    if (i) {
      if (mode === "keep") run(`if(!G.leg.includes(__me)){const i=G.leg.findIndex(m=>!m.P);retire(G.leg[i],"left");G.leg[i]=__me}G.off=0`);
      if (mode === "cong") run(`if(!G.USH.includes(__me)){retire(G.USH[0],"left");G.USH[0]=__me}G.off=4`);
      run("try{G.mm=[];if(G.en)enClose();G.inbox=G.inbox.filter(i=>i.q>=G.n.q);tick(1)}catch(e){__er++}");
      // sit down with one colleague nobody has painted yet
      const r = mode === "free" ? null : J(`(()=>{const ch=pch(),b=ch&&G.bills.find(x=>x.ch===ch&&!x.req);if(!b)return null;const m=members(ch).find(x=>!x.P&&G.cast.f[x.id]==null&&!(x.rv&&x.rel<-30));if(!m)return null;G.cap=4;G.cv=null;talk(m.id,b.id);return G.cv?{ok:G.cast.f[m.id]!=null}:null})()`);
      if (r) { o.met++; if (!r.ok) { o.metPlain++; o.metQ.push(i); } }
    }
    const s = J(`({q:G.n.q,f:G.cast.f,K:[...castKnown()],
      // Read the offices directly, independently of castKnown or castFront.
      front:[...new Set([...CHALL.flatMap(ch=>[G.ld[ch]?.lead,G.ld[ch]?.min,...(G.cm[ch]||[]).map(c=>c.chair)]),ltOf()?.id,vpOf()?.id].filter(id=>id>0&&who(id)&&!who(id).P))],
      seat:[...CHALL.flatMap(c=>members(c)),...Object.values(G.pool||{}).filter(m=>m.now)].map(m=>m.id),avail:castAvail(),mail:G.inbox.filter(i=>i.st==="open"&&castReal(i.mid)).map(i=>i.mid)})`), by = {};
    const here = new Set([...s.K.map(k => k[0]), ...s.seat]); let dealt = 0; o.minAvail = Math.min(o.minAvail, s.avail);
    for (const id of s.front) if (!s.f[id]) o.frontMissing.push([s.q, id]);
    for (const id of s.mail) { o.letters++; if (!s.f[id]) o.missing.push([s.q, id, "letter"]); }
    for (const [id, t] of s.K) {
      if (t === "fill") { if (s.f[id]) seatOnly.add(id); else o.seatPlain++; continue; }
      dealt++; if (t === "pin" && seatOnly.delete(id)) o.promoted++;
      const f = s.f[id]; if (!f) o.missing.push([s.q, id, t]); else if (by[f]) o.shared.push([s.q, f, by[f], id]); else by[f] = id;
    }
    o.maxDealt = Math.max(o.maxDealt, dealt);
    for (const [f, l] of Object.entries(last)) if (here.has(+l.id) && s.f[l.id] !== f) l.q = s.q; // a post or a part in the story after the painting was put away counts as well
    for (const [id, f] of Object.entries(s.f)) {
      const was = first[id]; // a changed face is allowed only when the first one was properly given away after the 15 years
      if (was && was.f !== f) { if (s.q - was.q < 60) o.changed.push([s.q, id, was.f, f]); else o.late++; }
      first[id] = { f, q: s.q };
      if (last[f] && last[f].id !== id) o.reused++;
      if (last[f] && last[f].id !== id && s.q - last[f].q < 60) o.early.push([s.q, f, last[f].id, id]);
      // the 15 years run from the last quarter the holder had a seat, a post or a part in the player's story
      if (here.has(+id) || !last[f] || last[f].id !== id) last[f] = { id, q: s.q };
    }
  }
  o.errors = run("__er"); return o;
}
module.exports = { career };
if (require.main === module) {
  const arg = (k, d) => ((process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split("=")[1]);
  const seeds = arg("seeds", "1-6").split(",").flatMap(x => { const [a, b] = x.split("-").map(Number); return Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i); });
  const T = {}; let n = 0, bad = 0;
  for (const st of arg("states", "OH,TX").split(",")) for (const seed of seeds) for (const pt of arg("parties", "D,R").split(",")) for (const mode of arg("modes", "free,keep,cong").split(",")) {
    const o = career({ st, seed, pt, mode, quarters: +arg("quarters", 48) }); n++;
    const b = o.missing.length + o.frontMissing.length + o.shared.length + o.changed.length + o.early.length + o.metPlain;
    if (b || o.errors) { bad++; console.log("PROBLEM", JSON.stringify({ ...o, missing: o.missing.slice(0, 5), missingN: o.missing.length, pinMissing: o.missing.filter(x => x[2] === "pin").length, changed: o.changed.slice(0, 3), early: o.early.slice(0, 3), shared: o.shared.slice(0, 3) })); }
    for (const k of ["met", "letters", "promoted", "late", "seatPlain"]) T[k] = (T[k] || 0) + o[k];
    T.minAvail = Math.min(T.minAvail ?? 1e9, o.minAvail); T.maxDealt = Math.max(T.maxDealt || 0, o.maxDealt);
  }
  console.log(JSON.stringify({ careers: n, withProblems: bad, ...T }));
}
