"use strict";
// Measures how many of the people a player really meets have a painting, a gap or a shared face.
// Usage: node tools/casting/measure.js [--seeds=1,2,3] [--quarters=40] [--json]
// "Met" = everyone the player could see in their own story: leaders, the home delegation's committee members,
// anyone with a remembered dealing, the campaign field and open story cast. Read-only on the game after setup.
const { runtime, ROOT: R0 } = require("../../tests/lib/desktop-runtime.js"), ROOT = process.env.ROOT || R0;
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith("--" + k + "=")); return a ? a.slice(k.length + 3) : d; };
const seeds = arg("seeds", "1,2,3").split(",").map(Number), Q = +arg("quarters", 40);
const FLAGS = "?storage=idb&saveworker=1&tfui=1&pid75=1&ch80=1&ch79=on&ch76=on&ch70c=B&ch70h=A&ch67l=A&ch67s=B&ch59=on&ch59v=A&elx=1&ofx=1&ch89=1&ch57cat=1&ch92=1&ch94=1&ch95=1&ch96=1&ch97=1&ch98=1&ch100=1&ch101=1&ch102=1&ch103=1&ch104=1&ch105=1&ch106=1&ch107=1&ch109=1&techsave=1"; // the shipped launcher's query (tools/runtime-profile/launch.cjs)
function game(seed, where, st) {
  const run = runtime(ROOT);
  run(`location.search=${JSON.stringify(FLAGS)};render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt: "D", sd: seed, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`);
  if (where === "congress") run(`(()=>{const me=G.leg.find(m=>m.P);G.USH[0]=me;G.off=4;if(typeof pid75Sync=="function")pid75Sync("measure")})()`);
  return run;
}
const probe = `(()=>{const R=pid75Roster(),q=G.n.q,mine=pch()||"SH";
 const met=new Set(pfProminent());
 for(const c of CHALL)for(const m of members(c)){let last=-1;for(const e of m.mem||[])if(e.q>last)last=e.q;if(last>=0&&q-last<=16)met.add(m.id)}
 for(const k of (G.cm&&G.cm[mine])||[]){if(k.chair)met.add(k.chair)}
 const C=G.camp;if(C&&!C.dead){for(const m of [C.nom&&C.nom.D,C.nom&&C.nom.R,C.ind,...((C.hop&&C.hop.D)||[]),...((C.hop&&C.hop.R)||[])])if(m&&m.id>0)met.add(m.id)}
 for(const s of ((G.sx&&G.sx.st)||[]))if(s.open)for(const c of Object.values(s.cast||{}))if(c&&c.k==="p")met.add(c.id);
 const chamber=members(mine).filter(m=>!m.P).map(m=>m.id);
 const tally=ids=>{const by=new Map();let p=0,g=0;for(const id of ids){const m=who(id);if(!m||m.P)continue;const e=pfPick(m);if(e){p++;by.set(e.i,(by.get(e.i)||0)+1)}else g++}let sh=0;for(const n of by.values())if(n>1)sh+=n;return{n:p+g,painted:p,gaps:g,sharing:sh,faces:by.size}};
 const all=tally(R.map(r=>r[1])),mt=tally([...met]),ch=tally(chamber);
 return{roster:all.n,painted:all.painted,gaps:all.gaps,sharedAll:all.sharing,faces:all.faces,metCount:mt.n,metPainted:mt.painted,metGaps:mt.gaps,metShared:mt.sharing,chN:ch.n,chPainted:ch.painted,chShared:ch.sharing}})()`;
const rows = [];
for (const [where, st] of [["state", "OH"], ["state", "TX"], ["congress", "OH"]]) for (const seed of seeds) {
  const run = game(seed, where, st), out = [];
  for (let q = 0; q <= Q; q += 10) {
    if (q) for (let i = 0; i < 10; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1);G.mm=[];if(G.en)enClose()}catch(e){}");
    out.push({ q, ...JSON.parse(JSON.stringify(run(probe))) });
  }
  rows.push({ where, st, seed, out });
}
if (process.argv.includes("--json")) console.log(JSON.stringify(rows));
else for (const r of rows) for (const o of r.out) console.log(`${r.where.padEnd(8)} ${r.st} seed ${r.seed} q${String(o.q).padStart(2)}  everyone ${o.roster}: painted ${o.painted}, placeholder ${o.gaps}, sharing a face ${o.sharedAll} | dealt-with ${o.metCount}: painted ${o.metPainted}, placeholder ${o.metGaps}, sharing ${o.metShared} | faces in use ${o.faces}`);
