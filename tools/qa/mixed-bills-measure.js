"use strict";
// Plays the same careers and reports how bills fare: usage  node tools/qa/mixed-bills-measure.js [seeds=4] [quarters=16] [states=OH,CA,...]
// Compare the output of two checkouts to see what a change to the vote model does. Reads only; the seeds are fixed.
const { previewLoader } = require("./play/preview-load"), load = previewLoader();
const arg = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, "").split("=")));
const SEEDS = +arg.seeds || 4, Q = +arg.quarters || 16, ST = (arg.states || "OH,CA,PA,TX,NY").split(","), T = {}, add = (k, a, b) => { const x = T[k] = T[k] || [0, 0]; x[0] += a; x[1] += b; };
for (const st of ST) for (let sd = 1; sd <= SEEDS; sd++) {
  const g = load(), pt = sd % 2 ? "D" : "R";
  g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd * 7},nm:"M",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;render=function(){};
   var MZ=[];const cv0=chamberVote;chamberVote=function(b,ch,P,kind,need){const r=cv0(b,ch,P,kind,need);if(kind==="passage"||kind==="suspension"){const c={D:[0,0],R:[0,0]};for(const m of r.M)if(c[m.p]&&(m.v===0||m.v===1))c[m.p][m.v]++;
     let mix=0;for(let i=0;i<P.length;i++)for(let j=0;j<i;j++)if(PROV[P[i].t].lean(P[i])*PROV[P[j].t].lean(P[j])<0)mix=1;
     MZ.push({ch,maj:G.ld[ch].maj,sp:b.sp.p,me:b.sp.id==0,ok:!!carried(ch,r),c,mix,one:P.length===1})}return r}`);
  for (let q = 0; q < Q; q++) g.run(`if(G.off>=0&&G.bills.filter(b=>b.sp.id==0&&!b.req).length<2&&starterIdeas().length){starterUse(${q}%starterIdeas().length);an();intro()}
    for(const b of G.bills)if(b.sp.id==0){b.pq=G.n.q;b.att=.6}tick();G.en&&(G.en.seen=1);G.mm=[]`);
  const r = JSON.parse(g.run(`JSON.stringify({MZ,all:[...G.bills,...G.done,...(G.arch||[])].map(b=>({me:b.sp.id==0&&!b.req,st:b.st,one:(b.p||[]).length==1,f:b.lvl=="F"}))})`));
  for (const v of r.MZ) {
    add(`floor ${v.ch} under ${v.maj}`, +v.ok, 1); add(v.mix ? "floor, opposing provisions" : v.one ? "floor, one provision" : "floor, several, same way", +v.ok, 1); if (v.me) add("floor, player's bills", +v.ok, 1);
    for (const p of ["D", "R"]) { const [n, y] = v.c[p]; add("with their party" + (v.mix ? ", opposing provisions" : ""), Math.max(n, y), n + y); if (v.mix) add(`Yea on opposing provisions, ${p === v.sp ? "sponsor's party" : "other party"}`, y, n + y); }
    { const m = (c, i) => c[i] > c[1 - i], D = v.c.D, R = v.c.R; const sp = m(D, 1) && m(R, 0) || m(D, 0) && m(R, 1); add("votes that split the parties", +sp, 1); if (sp) for (const p of ["D", "R"]) add("party unity (CQ: with their party when the parties split)", Math.max(...v.c[p]), v.c[p][0] + v.c[p][1]); }
  }
  for (const b of r.all) { const e = b.st === "law" || b.st === "dead"; if (!e) continue; add(b.f ? "became law, federal" : "became law, state", +(b.st === "law"), 1); if (b.me) add("became law, player's", +(b.st === "law"), 1); }
}
for (const k of Object.keys(T).sort()) console.log(k.padEnd(48), (100 * T[k][0] / T[k][1]).toFixed(1).padStart(6) + "%", `${T[k][0]}/${T[k][1]}`);
