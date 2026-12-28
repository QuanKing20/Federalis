"use strict";
// Play-it-out check: for every state and office that asks for petition signatures, a new career that starts at the usual time (first quarter of 2027)
// and spends its schedule slots on signatures reaches the number before filing closes. Uses the real drive actions, not the game's yield formula.
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm"), fs = require("node:fs"), path = require("node:path");
function runtime(root) {
  const noop = () => {}, node = { style: { setProperty: noop }, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, setAttribute: noop, removeAttribute: noop, getAttribute: () => null, addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], appendChild: noop, append: noop };
  const ctx = vm.createContext({ MutationObserver: class { observe() {} disconnect() {} }, console, URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone, performance, location: { search: "", protocol: "http:", href: "http://localhost/" }, document: { documentElement: node, body: node, addEventListener: noop, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ ...node }) }, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, setTimeout: noop, clearTimeout: noop, requestAnimationFrame: noop, addEventListener: noop, innerWidth: 1600, innerHeight: 1000, navigator: {}, matchMedia: () => ({ matches: false, addListener: noop, addEventListener: noop }) });
  ctx.window = ctx;
  for (const m of fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="([^"]+)"/g)) { if (["src/main.js", "src/install.js"].includes(m[1])) continue; vm.runInContext(fs.readFileSync(path.join(root, m[1]), "utf8"), ctx, { filename: m[1] }); }
  return (s) => vm.runInContext(s, ctx);
}

const ROOT = path.join(__dirname, "..", "desktop-preview");
const STATES = "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");
test("every office that asks for signatures can be reached before filing closes, from the opening quarter", () => {
  const rows = [], bad = [];
  for (const st of STATES) {
    const run = runtime(ROOT);
    run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st, pt: "D", sd: 81, nm: "Feas", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;G.inbox=[];');
    for (const k of ["ss", "ush", "uss", "gov"]) {
      const need = run(`balOf("${st}","${k}").sig`); if (!need) continue;
      const yr = run(`calNext("${k}")`), quarters = Math.max(0, (yr - 2027) * 4 + run(`filQ("${st}",${yr})`) + 1), avail = quarters * run("slotMax()");
      run('G.me.pet={};G.me.nid=0;G.stf=0'); let used = 0;
      const open = run("filingOpen"); run("filingOpen=()=>true");
      for (let i = 0; i < 400 && run(`petHave(balKey("${k}"))`) < need; i++) { run('G.cap=9'); run(`balDrive("${k}")`); used++; }
      rows.push([st, k, need, yr, used, avail]);
      if (used > avail) bad.push(`${st} ${k}: ${need} names need ${used} slots, ${avail} exist`);
      run('filingOpen=function(){const ny=NEXTY();return G.n.q-(ny-2027)*4<=filQ(G.home,ny)}');
    }
  }
  assert.ok(rows.length >= 80, "checked " + rows.length + " offices");
  assert.deepEqual(bad, [], "offices that cannot be reached in time");
  if (process.env.FEAS_TABLE) console.log(rows.map(r => r.join(" ")).join("\n"));
});
test("a citizen can collect the seat's signatures before filing closes in every state", () => {
  const bad = [];
  for (const st of STATES) {
    const run = runtime(ROOT);
    run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st, pt: "D", sd: 82, nm: "Cit", start: "citizen", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;G.inbox=[];');
    const need = run("grSigNeed()"); if (!need) continue;
    const yr = run('calNext("seat")'), dl = (yr - 2027) * 4 + run(`filQ("${st}",${yr})`), have = () => run("(G.me.gr&&G.me.gr.sig)||0");
    for (let q = 0; q <= dl && have() < need; q++) {
      run("G.cap=slotMax()");
      for (let t = 0; t < 9 && have() < need && run("G.cap>0"); t++) { const b = have(); run('grPetition("walk")'); if (have() === b) break; }
      if (have() < need) run("G.inbox=[];tick(1);G.inbox=[]");
    }
    if (have() < need) bad.push(`${st}: ${have()} of ${need} names by the close of filing for ${yr}`);
  }
  assert.deepEqual(bad, [], "citizens who cannot qualify in time");
});
