"use strict";
// The opening Congress is the real one: the 120th Congress seated on 3 January 2027 (Wikipedia, "120th United States Congress", read 2026-12-27):
// House 260 D - 175 R, Senate 54 D + 2 independents who caucus with the Democrats - 44 R, state by state. docs/research/congress-seats.md
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm"), fs = require("node:fs"), path = require("node:path");
function runtime(root) {
  const noop = () => {}, node = { style: { setProperty: noop }, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, setAttribute: noop, removeAttribute: noop, getAttribute: () => null, addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], appendChild: noop, append: noop };
  const ctx = vm.createContext({ MutationObserver: class { observe() {} disconnect() {} }, console, URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone, performance, location: { search: "", protocol: "http:", href: "http://localhost/" }, document: { documentElement: node, body: node, addEventListener: noop, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ ...node }) }, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, setTimeout: noop, clearTimeout: noop, requestAnimationFrame: noop, addEventListener: noop, innerWidth: 1600, innerHeight: 1000, navigator: {}, matchMedia: () => ({ matches: false, addListener: noop, addEventListener: noop }) });
  ctx.window = ctx;
  for (const m of fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="([^"]+)"/g)) { if (["src/main.js", "src/install.js"].includes(m[1])) continue; vm.runInContext(fs.readFileSync(path.join(root, m[1]), "utf8"), ctx, { filename: m[1] }); }
  return (s, data) => { if (data === undefined) return vm.runInContext(s, ctx); ctx.__qaData = JSON.parse(JSON.stringify(data)); try { return vm.runInContext(s, ctx); } finally { delete ctx.__qaData; } };
}
const ROOT = path.join(__dirname, "..", "desktop-preview");
const REAL_H = { AL: [2, 5], CA: [48, 4], FL: [8, 20], TX: [14, 24], OH: [8, 7], NY: [20, 6], PA: [11, 6], AK: [0, 1], VT: [1, 0], WI: [4, 4], AZ: [5, 4], GA: [5, 9] };
const REAL_S = { OH: "RD", TX: "RD", PA: "RD", AK: "DR", NC: "DR", IA: "DR", ME: "ID", VT: "ID", MS: "RD", WI: "DR", FL: "RR", CA: "DD" };
function game(st, pt, sd) {
  const run = runtime(ROOT);
  run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st, pt, sd, nm: "Seat", start: "office", age: 40, se: "comp" }) + ");G.intro=0;MN.on=0;G.en=null;");
  return run;
}
for (const [st, pt, sd] of [["OH", "D", 701], ["TX", "R", 5], ["VT", "D", 9], ["CA", "R", 3]]) {
  test("a new " + st + " game opens with the real Congress (" + pt + ", seed " + sd + ")", () => {
    const run = game(st, pt, sd);
    const r = JSON.parse(run('JSON.stringify({H:G.USH.length,S:G.USS.length,hd:G.USH.filter(m=>m.p=="D").length,hr:G.USH.filter(m=>m.p=="R").length,sd:G.USS.filter(m=>m.p=="D").length,sr:G.USS.filter(m=>m.p=="R").length,hs:Object.fromEntries(Object.keys(G.S).map(s=>[s,[G.USH.filter(m=>m.st==s&&m.p=="D").length,G.USH.filter(m=>m.st==s&&m.p=="R").length]])),ss:Object.fromEntries(Object.keys(G.S).map(s=>[s,G.USS.filter(m=>m.st==s).sort((a,b)=>a.cls-b.cls).map(m=>m.p).join("")]))})'));
    assert.equal(r.H, 435); assert.equal(r.S, 100);
    assert.equal(r.hd, 260, "House Democrats"); assert.equal(r.hr, 175, "House Republicans");
    assert.equal(r.sd, 56, "Senate Democrats plus the two independents who caucus with them"); assert.equal(r.sr, 44, "Senate Republicans");
    for (const [s, v] of Object.entries(REAL_H)) assert.deepEqual(r.hs[s], v, s + " House delegation");
    const cls = JSON.parse(run("JSON.stringify(SENCL)"));
    for (const [s, v] of Object.entries(REAL_S)) {
      const want = v.replace(/I/g, "D"), order = cls[s].slice().sort((a, b) => ((a % 3) - (b % 3)));
      assert.equal(r.ss[s].split("").sort().join(""), want.split("").sort().join(""), s + " senators " + r.ss[s] + " vs " + want);
    }
  });
}
test("the real split is a whole-table match: every delegation and senator pair equals the source table", () => {
  const run = game("OH", "D", 11);
  const bad = JSON.parse(run('JSON.stringify(Object.keys(G.S).filter(s=>{const d=G.USH.filter(m=>m.st==s&&m.p=="D").length,r=G.USH.filter(m=>m.st==s&&m.p=="R").length;const c=SENCL[s].map(n=>[,1,2,0][n]);const ps=c.map(k=>G.USS.find(m=>m.st==s&&m.cls==k).p).join("");return d!=FEDH[s][0]||r!=FEDH[s][1]||ps!=FEDS[s].replace(/I/g,"D")}))'));
  assert.deepEqual(bad, []);
  assert.equal(JSON.parse(run("JSON.stringify(Object.values(FEDH).reduce((a,v)=>a+v[0],0))")), 260);
  assert.equal(JSON.parse(run('JSON.stringify(Object.values(FEDS).join("").split("").filter(c=>c!="R").length)')), 56);
});
test("both chambers are organised under the real majority: Democrats lead the House and the Senate", () => {
  const run = game("OH", "R", 21);
  const r = JSON.parse(run("JSON.stringify({h:G.ld.USH.maj,s:G.ld.USS.maj})"));
  assert.deepEqual(r, { h: "D", s: "D" });
});
