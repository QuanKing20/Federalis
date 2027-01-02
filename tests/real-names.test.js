"use strict";
// Names in new careers (docs/research/names.md): real chambers share few surnames, the old 70-surname list shared most of them.
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
const start = (st = "OH", sd = 5, nm = "Zebulon Quist") => { const g = load(); g.run(`newGame(${JSON.stringify({ st, pt: "D", sd, nm, start: "office", age: 40 })});G.mm=[]`); return g; };
const json = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
const last = n => n.trim().split(/\s+/).pop().toLowerCase();
const shared = L => { const c = {}; L.forEach(n => c[last(n)] = (c[last(n)] || 0) + 1); return L.filter(n => c[last(n)] > 1).length / L.length; };

// Real, counted 2027-01-01: U.S. House 13%, U.S. Senate 2%, six state houses 0 to 14%. The limits leave room for chance.
test("few people in a chamber share a surname, in four states", () => {
  const lim = { leg: .22, sen: .18, USH: .25, USS: .12 };
  for (const [st, sd] of [["OH", 5], ["CA", 11], ["GA", 23], ["NH", 7]]) {
    const g = start(st, sd);
    for (const k in lim) { const L = json(g, `G.${k}.map(m=>m.nm)`), s = shared(L); assert.ok(L.length > 11); assert.ok(s <= lim[k] + (L.length > 300 && k === "leg" ? .05 : 0), `${st} ${k}: ${Math.round(s * 100)}% share a surname`); }
  }
});
test("it stays so after eight years of elections, and no two people have one full name", () => {
  const g = start("OH", 5); for (let q = 0; q < 32; q++) g.run("tick(1);G.mm=[];G.en=null;EN=null;QREP=null");
  for (const k of ["leg", "USH"]) assert.ok(shared(json(g, `G.${k}.map(m=>m.nm)`)) <= .25, k);
  const all = json(g, "[...G.leg,...G.sen,...G.USH,...G.USS].map(m=>m.nm.toLowerCase())"); assert.equal(new Set(all).size, all.length);
});
test("the same start gives the same names, and a reload changes nobody", () => {
  const a = start("TX", 9), b = start("TX", 9), names = "[...G.leg,...G.sen,...G.USH,...G.USS,...Object.values(G.pool)].map(m=>[m.id,m.nm,isF(m)])";
  const A = json(a, names); assert.deepEqual(json(b, names), A);
  const saved = a.run("saveText()"); assert.equal(a.run("loadText(__qaData)", saved), true); assert.deepEqual(json(a, names), A);
  a.run("tick(1)"); b.run("tick(1)"); assert.deepEqual(json(a, names), json(b, names));
});
test("a career begun before keeps its old lists and its he and she", () => {
  const g = load(), run = f => json(g, `(()=>{G={${f}me:{nm:"Zebulon Quist"},leg:[]};R=77;const o=[];for(let i=0;i<6;i++)o.push(newName(i+5,"OH"));return[o,R]})()`);
  const old = run("fnm:1,"); assert.deepEqual(old[0], OLD); assert.deepEqual(run(""), old);
  assert.equal(run("fnm:2,")[1], old[1], "the new names use the same number of random draws");
  // a name that only the new lists know must not change what an old career calls somebody
  const she = f => json(g, `(()=>{G={${f}};return Array.from({length:40},(_,i)=>isF({id:i+1,nm:"Patricia Smith"}))})()`);
  assert.ok(she("fnm:1").includes(false)); assert.ok(!she("fnm:2").includes(false) && !she("fnm:2").includes(0));
});
const OLD = ["Carmen Garcia","Calvin Ortega","Chris Mbeki","Cliff Jablonski","Morgan Reyes","Hugo Underhill"];
test("faces stay the ones each career had: every id is the same man or woman under the old and new lists", () => {
  const g = load(), r = json(g, `(()=>{const o=[];for(const f of[1,2]){G={fnm:f,me:{nm:"Zebulon Quist"},leg:[]};R=4242;const L=[];for(let i=1;i<=900;i++){const m={id:i,nm:newName(i,"OH")};G.leg.push(m);L.push(+!!isF(m))}o.push(L)}return o})()`);
  assert.deepEqual(r[1], r[0]);
});
test("a name fits the skin tone the person is painted with", () => {
  const g = load(), r = json(g, `(()=>{G={fnm:2,me:{nm:"Zebulon Quist"},leg:[]};R=9;const c={};for(let i=1;i<=4000;i++){const n=surOf({nm:newName(i)}),s=lkRand(i*7+13,0).sk,k=s<=1?"light":s>=6?"dark":"mid",h=Object.keys(NMS).filter(x=>NMS[x].toLowerCase().split(" ").includes(n));(c[k]=c[k]||[]).push(h.join(""))}return c})()`);
  const part = (k, t) => r[k].filter(t).length / r[k].length; for (const k in r) assert.ok(r[k].length > 200, k);
  assert.ok(part("dark", h => h.includes("B")) > .85); assert.ok(part("light", h => h.includes("W")) > .85); assert.ok(part("dark", h => h === "A") < .06); assert.ok(part("mid", h => h === "H") > .15);
});
test("surnames fit the state: more Hispanic names in New Mexico, more Asian names in Hawaii, few of either in Vermont", () => {
  const g = load(), share = (st, k) => g.run(`(()=>{G={fnm:2,me:{nm:"Zebulon Quist"},leg:[]};R=9;const S=new Set(NMS.${k}.toLowerCase().split(" "));let n=0;for(let i=1;i<=1500;i++)n+=S.has(surOf({nm:newName(i,"${st}")}));return n/1500})()`);
  assert.ok(share("NM", "H") > 2 * share("OH", "H")); assert.ok(share("HI", "A") > 3 * share("OH", "A")); assert.ok(share("VT", "H") < .08);
});
test("nobody gets the full name of somebody who sat in Congress or was President since 1985, or the player's own names", () => {
  const g = start("TX", 9, "Maria Garcia"), L = json(g, "[...G.leg,...G.sen,...G.USH,...G.USS,...Object.values(G.pool)].filter(m=>!m.P).map(m=>m.nm)");
  assert.ok(L.length > 600); assert.deepEqual(L.filter(n => g.run(`NMREAL.has(__qaData)`, n)), []); assert.deepEqual(L.filter(n => /^Maria |\bGarcia$/.test(n)), []);
});
test("no name is longer than the cards were drawn for", () => {
  const g = start("CA", 11), L = json(g, "[...G.leg,...G.sen,...G.USH,...G.USS].filter(m=>!m.P).map(m=>m.nm)"); assert.ok(L.length > 600); assert.deepEqual(L.filter(n => n.length > 19), []);
});
test("nobody has the same word as first name and surname", () => {
  const g = load(), L = json(g, `(()=>{G={fnm:2,me:{nm:"Zebulon Quist"},leg:[]};const both=Object.values(NMS).join(" ").split(" ").filter(n=>nmLists().F.has(n)||nmLists().M.has(n));return[...new Set(both)].map(n=>freeName(n,n))})()`);
  assert.ok(L.length > 10, String(L.length)); assert.deepEqual(L.filter(n => n.split(" ")[0] === n.split(" ").pop()), []);
});
test("somebody already called Kyle Kyle in a saved career keeps that name when it is opened and played on", () => {
  const g = start("CA", 11), id = g.run(`(()=>{const m=G.leg.find(m=>!m.P);m.nm="Kyle Kyle";return m.id})()`), saved = g.run("saveText()");
  const b = load(), name = () => b.run(`(G.leg.find(m=>m.id===${id})||G.pool[${id}]).nm`); assert.equal(b.run("loadText(__qaData)", saved), true);
  assert.equal(name(), "Kyle Kyle"); b.run("G.mm=[];tick()"); assert.equal(name(), "Kyle Kyle");
});
test("the lists still match their sources", () => {
  const g = load(), top = k => g.run(`NMS.${k}.split(" ").slice(0,3).join(" ")`);
  assert.equal(top("W"), "Smith Johnson Miller"); assert.equal(top("B"), "Williams Johnson Smith"); assert.equal(top("H"), "Garcia Rodriguez Hernandez"); assert.equal(top("A"), "Nguyen Kim Patel");
  assert.equal(g.run(`Object.keys(NMST).length`), 51); assert.deepEqual(json(g, "NMST.HI"), [28.4, 2.4, 9.8, 59.4]);
  assert.equal(g.run(`Object.values(NMS).concat(Object.values(NMG)).every(s=>/^(?:[A-Z][A-Za-z]+ )+[A-Z][A-Za-z]+$/.test(s))`), true);
  assert.equal(g.run(`(()=>{const f=new Set(["W","B","H","A"].flatMap(k=>NMG["f"+k].split(" ")));return["W","B","H","A"].flatMap(k=>NMG["m"+k].split(" ")).filter(n=>f.has(n)).join()})()`), "");
});
