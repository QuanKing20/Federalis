"use strict";
// Plays twelve careers with different kinds of protégé and mixed choices through the whole arc (mentoring, ending, the next race, the favor)
// and prints how often each ending comes and how many different lines a player would read. Usage: node tools/qa/rising-star-measure.js
const { previewLoader } = require("./play/preview-load");
const load = previewLoader();
const KINDS = ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"];
const CH1 = ["spon", "adv", "wait", "none"], CH2 = ["free", "press", "quiet"];
const ROWS = [];
for (let i = 0; i < 12; i++) ROWS.push({ sd: 40 + i, kind: KINDS[i % 7], c1: CH1[(i * 5) % 4], c2: CH2[(i * 7) % 3], st: i % 2 ? "TX" : "OH", pt: i % 2 ? "R" : "D", run: i % 3 ? "gov" : "seat" });
const out = [], lines = new Set(), endings = {}, favors = {};
for (const r of ROWS) {
  const g = load(), J = x => JSON.parse(g.run(`(()=>{const v=${x};return JSON.stringify(v===undefined?null:v)})()`));
  g.run(`newGame({st:"${r.st}",pt:"${r.pt}",sd:${r.sd},nm:"M",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`window.__m=members(pch()).find(x=>!x.P&&x.p==="${r.pt}");__m.chr="${r.kind}";__m.mem=[];G.me.al=G.me.al||{};G.me.al.pr=[__m.id]`);
  let story = "";
  for (let q = 0; q < 24 && !story; q++) {
    g.run("G.cap=4;tick()");
    const asks = J(`G.inbox.filter(i=>i.st=="open"&&i.k=="sx").map(i=>({id:i.id,opts:i.opts.map(o=>o.id),t:i.t}))`);
    for (const a of asks) { if (!/protégé|first big test|breaks with you/i.test(a.t) && !/${r.kind}/.test(a.t)) {} const want = [r.c1, r.c2].find(c => a.opts.includes(c)); if (want && want !== "none") g.run(`inboxAct(${a.id},"${want}")`); }
    story = J(`(()=>{const rs=G.me.rs&&G.me.rs[__m.id];return rs&&rs.tone?rs.tone:""})()`);
  }
  const end = J(`(()=>{const h=G.sx.hist.find(x=>x.k=="pro");return h?h.out:""})()`);
  g.run(`G.cash=500000`);
  const c = J(`(()=>{const C=buildContest("${r.run}",NEXTY());C.ph="prim";const m=risingStarEnter(C);const it=G.inbox.find(i=>/^rs/.test(i.key||""));return {out:G.me.rs[__m.id].out,t:it&&it.t,b:it&&it.body}})()`);
  let fav = null;
  for (let q = 0; q < 8 && !fav; q++) { g.run("G.cap=4;tick()"); fav = J(`(()=>{const it=G.inbox.find(i=>i.sub=="rsfav"||/^rsr/.test(i.key||""));return it&&it.t})()`); }
  const tone = J(`(G.me.rs&&G.me.rs[__m.id]&&G.me.rs[__m.id].tone)||"none"`);
  [c.b, fav].forEach(x => x && lines.add(x));
  endings[c.out] = (endings[c.out] || 0) + 1; if (fav) favors[fav.replace(/^\S+ \S+ /, "")] = 1;
  out.push(`${r.kind.padEnd(8)} ${r.c1}/${r.c2} -> tone ${tone}; ending: "${end.slice(0, 110)}"; race: ${c.out}; "${(c.b || "").slice(0, 150)}"; later: ${fav || "-"}`);
}
console.log(out.join("\n")); console.log("distinct ending lines", new Set(out.map(o => o.split('ending: "')[1].split('"')[0])).size);
console.log("endings", JSON.stringify(endings), "distinct race lines", new Set(out.map(o => o.split('"')[1])).size);
