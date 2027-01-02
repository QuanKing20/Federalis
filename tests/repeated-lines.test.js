"use strict";
// Lines a player meets again and again must not be one sentence with the names changed (docs/AI-LOOK-REVIEW.md).
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
const json = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
const start = (st, sd) => { const g = load(); g.run(`newGame(${JSON.stringify({ st, pt: "D", sd, nm: "Zebulon Quist", start: "office", age: 40 })});G.mm=[]`); return g; };
const mold = s => s.replace(/“[^”]+”|\d[\d.,–%]*|(?:[A-Z][\w’]+ )*[A-Z][\w’]+/g, "N");

test("different states give the same kind of law different names, and a state keeps its own", () => {
  const g = start("GA", 8), t = (k, s, st) => g.run(`alNamed(ALT.${k}[${s}],"${k}",${s},"${st}").t`), all = json(g, "Object.keys(G.S)");
  for (const k of json(g, "Object.keys(ALT)")) for (const s of [0, 1]) { const T = all.map(st => t(k, s, st)), n = new Set(T); assert.ok(n.size >= 4, `${k} ${s}: only ${[...n].join(", ")}`); assert.ok(T.every(x => /^[A-Z][\w’ -]+ Act$/.test(x)), [...n].join()); assert.deepEqual(all.map(st => t(k, s, st)), T); }
  const names = json(g, `Object.keys(ALT).flatMap(k=>[0,1].flatMap(s=>[ALT[k][s].t,...ALTN[k][s]]))`); assert.equal(new Set(names).size, names.length, "one name never stands for two kinds of law");
  g.run("G.fnm=1"); assert.equal(t("spend", 1, "OH"), "Spending Discipline Act"); assert.equal(t("spend", 1, "TX"), "Spending Discipline Act");
});
test("governors who win again are told apart in the history by their numbers and more than one sentence", () => {
  const g = start("GA", 8); for (let q = 0; q < 16; q++) g.run("tick(1);G.mm=[];G.en=null;EN=null;QREP=null");
  const L = json(g, `G.al.ev.map(e=>e.t).filter(t=>/term|eturned|re-elected/.test(t)&&/approval/.test(t))`); assert.ok(L.length >= 8, L.length + " re-elections"); assert.ok(new Set(L.map(mold)).size >= 3, [...new Set(L.map(mold))].join(" | ")); assert.ok(!L.some(t => /wins another term/.test(t)));
});
test("letters about a law with no verdict do not all begin alike", () => {
  const g = start("GA", 8), L = json(g, `[1,2,3,4,5,6,7,8].map(i=>conLawQ({id:i,iss:"wel",lc:1,town:"Dayton"},{s:{t:"Fair Wages Act",id:40,q:-6},st:{v:{k:"flat"}},mine:0}))`);
  assert.ok(new Set(L).size >= 5, new Set(L).size + " different letters of 8");
});
test("letters do not all carry the same title", () => {
  const g = start("GA", 8), T = json(g, `(()=>{const o=[];for(let q=1;q<60&&o.length<9;q++){G.n.q=q;G.inbox=[];genCon();const i=G.inbox.find(x=>x.k=="con");if(i)o.push(i.t)}return o})()`);
  assert.ok(T.length >= 9, T.length + " letters"); assert.ok(new Set(T.map(mold).map(x => x.replace(/about .+/, "about"))).size >= 3, T.join(" | "));
});
test("the Energy page lists a state's laws, never bills that were vetoed or failed", () => {
  const g = start("GA", 8), h = g.run(`(()=>{const f=(t,r)=>({i:9000,q:0,a:"env",sd:0,t,r,st:"active",x:"x"});alInit().lb.TX=[f("Vetoed Power Act","vetoed"),f("Failed Power Act","failed"),f("Signed Power Act","signed")];return enLawsH("TX")})()`);
  assert.match(h, /Signed Power Act/); assert.doesNotMatch(h, /Vetoed|Failed/);
});
