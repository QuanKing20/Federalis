"use strict";
// Ballot access audit (docs/research/ballot-access-50-states.md): checked figures match the statutes read on 2026-12-28,
// every checked state is documented, unchecked ones say so, and a normal candidate can still qualify.
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("node:vm"), fs = require("node:fs"), path = require("node:path");
function runtime(root) {
  const noop = () => {}, node = { style: { setProperty: noop }, dataset: {}, classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, setAttribute: noop, removeAttribute: noop, getAttribute: () => null, addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], appendChild: noop, append: noop };
  const ctx = vm.createContext({ MutationObserver: class { observe() {} disconnect() {} }, console, URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone, performance, location: { search: "", protocol: "http:", href: "http://localhost/" }, document: { documentElement: node, body: node, addEventListener: noop, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ ...node }) }, localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, setTimeout: noop, clearTimeout: noop, requestAnimationFrame: noop, addEventListener: noop, innerWidth: 1600, innerHeight: 1000, navigator: {}, matchMedia: () => ({ matches: false, addListener: noop, addEventListener: noop }) });
  ctx.window = ctx;
  for (const m of fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="([^"]+)"/g)) { if (["src/main.js", "src/install.js"].includes(m[1])) continue; vm.runInContext(fs.readFileSync(path.join(root, m[1]), "utf8"), ctx, { filename: m[1] }); }
  return (s) => vm.runInContext(s, ctx);
}
const ROOT = path.join(__dirname, "..", "desktop-preview"), run = runtime(ROOT), O = ["seat", "ss", "ush", "uss", "gov"];
const get = (st, k) => JSON.parse(run(`JSON.stringify(CAL_BA.${st}&&CAL_BA.${st}.${k}||null)`));
// [sig, fee in thousands] read from the statutes named in the research note
const READ = {
  IA: { seat: [50, 0], ss: [100, 0], ush: [1726, 0], uss: [3500, 0], gov: [3500, 0] },
  WA: { seat: [0, .725], ss: [0, .725], ush: [0, 1.74], uss: [0, 1.74], gov: [0, 2.343] },
  NE: { seat: [0, .12], ss: [0, .12], ush: [0, 1.74], uss: [0, 1.74], gov: [0, 1.05] },
  OK: { seat: [0, .5], ss: [0, .75], ush: [0, 1], uss: [0, 2], gov: [0, 2] },
  LA: { seat: [0, .6], ss: [0, .6], ush: [0, 1.5], uss: [0, 3.5], gov: [0, 2.5] },
  WI: { seat: [200, 0], ss: [400, 0], ush: [1000, 0], uss: [2000, 0], gov: [2000, 0] },
  CT: { seat: [230, 0], ss: [975, 0], ush: [2800, 0], uss: [14000, 0], gov: [14000, 0] },
  NM: { seat: [54, 0], ush: [865, 0], uss: [2430, 0], gov: [2430, 0] },
  SD: { ush: [1700, 0], uss: [1700, 0], gov: [1700, 0] },
  CO: { seat: [1000, 0], ss: [1000, 0], ush: [1500, 0], uss: [12000, 0], gov: [12000, 0] },
  HI: { seat: [0, .25], ss: [0, .25], ush: [0, .075], uss: [0, .075], gov: [0, .75] },
  OH: { seat: [50, 0], ss: [50, 0], ush: [50, 0], uss: [1000, 0], gov: [1000, 0] },
  MN: { seat: [500, .1], ss: [500, .1], ush: [1000, .3], uss: [2000, .4], gov: [2000, .3] },
  MI: { seat: [0, .1], ss: [0, .1], ush: [1000, 0], uss: [15000, 0] },
  MO: { seat: [0, .15], ss: [0, .3], ush: [0, .3], uss: [0, .5], gov: [0, .5] },
  ME: { seat: [25, 0], ss: [100, 0], ush: [1000, 0], uss: [2000, 0], gov: [2000, 0] },
  VA: { seat: [125, 0], ss: [250, 0], ush: [1000, 0], uss: [10000, 0], gov: [10000, 0] },
  MA: { seat: [150, 0], ss: [300, 0], ush: [2000, 0], uss: [10000, 0], gov: [10000, 0] },
  OR: { seat: [0, .025], ss: [0, .025], ush: [1000, .1], uss: [1000, .15], gov: [1000, .1] },
  NV: { seat: [0, .1], ss: [0, .1], ush: [0, .3], uss: [0, .5], gov: [0, .3] },
  IN: { seat: [0, 0], ss: [0, 0], ush: [0, 0], uss: [4500, 0], gov: [4500, 0] },
  MD: { seat: [0, .05], ss: [0, .05], ush: [0, .1], uss: [0, .29], gov: [0, .29] },
  MS: { seat: [0, .25], ss: [0, .25] },
  NY: { seat: [500, 0], ss: [1000, 0], ush: [1250, 0], uss: [15000, 0], gov: [15000, 0] },
  ND: { ush: [300, 0], uss: [300, 0], gov: [300, 0] },
  PA: { seat: [300, 0], ss: [500, 0], ush: [1000, 0], uss: [2000, 0], gov: [2000, 0] },
  RI: { seat: [50, 0], ss: [100, 0], ush: [500, 0], uss: [1000, 0], gov: [1000, 0] },
  UT: { seat: [1000, 0], ss: [2000, 0], ush: [7000, 0], uss: [28000, 0], gov: [28000, 0] },
  NJ: { seat: [250, 0], ss: [250, 0], ush: [500, 0], uss: [2500, 0], gov: [2500, 0] },
  VT: { seat: [50, 0], ss: [100, 0], ush: [500, 0], uss: [500, 0], gov: [500, 0] },
  WY: { seat: [0, .1], ss: [0, .1], ush: [0, .75], uss: [0, .75], gov: [0, .3] }
};
test("figures read from statutes in the 2026-12-28 audit match the table", () => {
  for (const [st, offs] of Object.entries(READ)) for (const [k, [sig, fee]] of Object.entries(offs)) {
    const b = get(st, k); assert.ok(b, `${st} ${k} is in the table`);
    assert.equal(b.sig, sig, `${st} ${k} signatures`); assert.ok(Math.abs(b.fee - fee) < 1e-9, `${st} ${k} fee ${b.fee} vs ${fee}`); assert.equal(b.v, 1, `${st} ${k} is marked checked`);
  }
});
test("every state marked checked is documented with a source, and the note lists the unchecked states", () => {
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "research", "ballot-access-50-states.md"), "utf8"), early = fs.readFileSync(path.join(__dirname, "..", "docs", "research", "state-calendars.md"), "utf8");
  const checked = JSON.parse(run(`JSON.stringify(Object.keys(CAL_BA).filter(s=>Object.values(CAL_BA[s]).some(o=>o.v)))`));
  const names = JSON.parse(run(`JSON.stringify(Object.fromEntries(Object.keys(CAL_BA).map(s=>[s,sn(s)])))`));
  for (const s of checked) assert.ok(doc.includes(names[s]) || early.includes(names[s]), `${names[s]} has a source note`);
  assert.ok(checked.length >= 24, "at least 24 states carry a checked figure: " + checked.length);
  const unchecked = doc.slice(doc.indexOf("## Not checked"), doc.indexOf("## Simplifications"));
  for (const s of ["Alabama", "Arizona", "Kentucky", "Tennessee"]) assert.ok(unchecked.includes(s), s + " is listed as unchecked");
});
test("an unchecked office says it is an estimate; a checked one does not", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 7, nm: "Bal", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  const t = (st, k) => run(`(()=>{G.home="${st}";return balText("${k}")})()`);
  assert.match(t("AZ", "gov"), /filing fee of about \$/); assert.doesNotMatch(t("AZ", "gov"), /\(estimate\)|checked/);
  assert.doesNotMatch(t("MO", "uss"), /estimate/);
  assert.match(t("MO", "uss"), /\$500 filing fee/); assert.match(t("MN", "ush"), /1000 valid petition signatures or a \$300 filing fee/);
  assert.doesNotMatch(t("AZ", "gov"), /typical figure/);
});
test("a first-time candidate can still collect the signatures any state asks for within two quarters", () => {
  // one slot yields (30 + 18*staff + .5*name recognition) x balScale(sig); four slots a quarter
  const per = sig => Math.round((30 + 18 + 10) * JSON.parse(run(`balScale(${sig})`)));
  const worst = [];
  for (const st of JSON.parse(run("JSON.stringify(Object.keys(CAL_BA))"))) for (const k of O) {
    const b = JSON.parse(run(`JSON.stringify(balOf("${st}","${k}"))`)); if (!b.sig || b.fee) continue;
    worst.push([Math.ceil(b.sig / per(b.sig)), st, k]);
  }
  worst.sort((a, b) => b[0] - a[0]);
  assert.ok(worst.length > 10, "there are petition-only offices to check");
  assert.ok(worst[0][0] <= 8, "the hardest petition-only office takes more than two quarters of slots: " + JSON.stringify(worst[0]));
});
test("a citizen's petition drive gets the same scale, so a 1,000-name state house petition is reachable in one cycle", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "CO", pt: "D", sd: 5, nm: "Cit", start: "citizen", age: 35, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  assert.equal(run("grSigNeed()"), 1000);
  let have = 0;
  for (let q = 0; q < 12 && run("filingLeft()") !== -1; q++) {
    const left = run("filingLeft()");
    if (left != null && left >= 0) for (let i = 0; i < 4; i++) { const mv = JSON.parse(run("JSON.stringify(grFieldMoves())")).filter(m => !m.lock).sort((a, b) => b.n - a.n); if (!mv.length) break; run(`grPetition('${mv[0].id}')`); }
    have = run("petHave('seat')"); if (have >= 1000) break; run("tick(1)");
  }
  assert.ok(have >= 1000, "collected " + have + " of 1000 in Colorado");
});

test("a state that asks for neither a fee nor a petition lets a first-time candidate file", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "IN", pt: "D", sd: 7, nm: "Ind", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  assert.equal(run('balRoute("seat").ok'), true);
  assert.equal(run('balRoute("seat").route'), "none");
  assert.equal(run('legal("seat").ok'), true);
  assert.match(run('balText("seat")'), /no filing fee or petition/);
});

test("the research note lists the states that ask for both a fee and signatures, and how the game simplifies them", () => {
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "research", "ballot-access-50-states.md"), "utf8");
  const sec = doc.slice(doc.indexOf("## Fee, petition, both or a choice"), doc.indexOf("## Not checked"));
  for (const s of ["Hawaii", "Ohio", "Pennsylvania", "Utah", "Virginia"]) assert.ok(/\*\*Both together\*\*[^\n]*/.exec(sec)[0].includes(s), s + " is listed as both");
  assert.match(sec, /How the game simplifies "both"/);
});

test("a first-time Ohio U.S. House candidate is told the count, the pace and the deadline before filing", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  assert.match(run('legal("ush").bar'), /you need 50 valid petition signatures and have 0 signatures/);
  const plan = run('balPlan("ush")');
  assert.match(plan, /about \d+ valid signatures, so you need about \d+ slots? in all/);
  assert.match(plan, /Filing closes December 22, 2027\./, "Ohio's 2028 primary is in March, so filing closes 90 days before it, in December 2027");
  assert.doesNotMatch(plan, /February/);
  run('G.me.pet={ush:50}');
  assert.equal(run('balPlan("ush")'), "", "nothing to explain once the signatures are in");
});

test("the plan names an exact filing day only where the date is sourced, and the docs say where", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  assert.match(run('filTxt("MN",2028)'), /^around /, "Minnesota's 2028 date is not sourced");
  assert.match(run('filTxt("MN",2026)'), /^[A-Z][a-z]+ \d+, 2026$/, "its 2026 date is the FEC date");
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "research", "ballot-access-50-states.md"), "utf8");
  assert.match(doc, /3501\.01/); assert.match(doc, /\$3,480/); assert.match(doc, /\$3,500/); assert.match(doc, /\$352\.80/);
});

test("figures with no opened source stay estimates", () => {
  for (const [st, k] of [["CA", "gov"], ["GA", "gov"], ["AK", "uss"], ["TX", "seat"], ["TX", "ss"], ["NH", "uss"], ["ID", "ush"], ["DE", "gov"], ["KS", "ush"], ["MT", "ush"]]) assert.equal(get(st, k).v, 0, st + " " + k + " is an estimate");
  for (const [st, k] of [["FL", "gov"], ["NC", "uss"], ["WV", "ush"]]) assert.equal(get(st, k).v, 1, st + " " + k + " was read from the statute");
});

test("Ohio's presidential-year primary and its 90-day filing deadline are worked out by year", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  // ORC 3501.01(E): third Tuesday after the first Monday in March; ORC 3513.05: 90th day before
  assert.equal(run('priTxt("OH",2028)'), "March 21, 2028"); assert.equal(run('filTxt("OH",2028)'), "December 22, 2027");
  assert.equal(run('priTxt("OH",2032)'), "March 16, 2032"); assert.equal(run('filTxt("OH",2032)'), "December 17, 2031");
  assert.equal(run('filQ("OH",2028)'), -1, "the game closes filing in the last quarter of 2027, the quarter that holds December 22");
  assert.equal(run('priQ("OH",2028)'), 0, "and holds the primary in the first quarter of 2028");
  assert.equal(run('filTxt("OH",2030)'), "February 6, 2030", "May 7, 2030 is the first Tuesday after the first Monday in May; 90 days before it");
  // a state without a sourced rule shows a month, not a day
  run('G.home="MN"');
  assert.match(run('balPlan("ush")'), /Filing closes around June 2028\./);
});

test("every date worked out from a rule falls on the weekday the rule names, 2026 to 2040", () => {
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const parse = (t) => { const m = /^(\w+) (\d+), (\d+)$/.exec(t); assert.ok(m, "an exact date: " + t); return new Date(Date.UTC(+m[3], MON.indexOf(m[1]), +m[2])); };
  for (let y = 2026; y <= 2040; y += 2) {
    const pri = parse(run(`priTxt("OH",${y})`)), fil = parse(run(`filTxt("OH",${y})`)), pres = y % 4 === 0;
    assert.equal(pri.getUTCDay(), 2, "Ohio's primary is a Tuesday: " + pri.toISOString());
    assert.equal(pri.getUTCMonth(), pres ? 2 : 4, y + " primary month");
    const mon1 = new Date(Date.UTC(y, pri.getUTCMonth(), 1)); while (mon1.getUTCDay() !== 1) mon1.setUTCDate(mon1.getUTCDate() + 1);
    assert.equal((pri - mon1) / 864e5, pres ? 15 : 1, y + ": third (March, presidential years) or first (May) Tuesday after the first Monday");
    assert.equal((pri - fil) / 864e5, 90, y + ": filing closes 90 days before the primary");
    const gen = parse(run(`elDay(${y})`));
    assert.equal(gen.getUTCDay(), 2, "the general election is a Tuesday"); assert.equal(gen.getUTCMonth(), 10);
    assert.ok(gen.getUTCDate() >= 2 && gen.getUTCDate() <= 8, y + ": Tuesday after the first Monday in November: " + gen.getUTCDate());
  }
  assert.equal(run('priTxt("OH",2030)'), "May 7, 2030");
});

test("playing to Ohio's 2028 filing: the last quarter that accepts a filing is the one that holds the date shown", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;G.inbox=[];G.me.pet={ush:999};G.cash=900;setRun("ush")');
  assert.equal(run("filTxt(G.home,NEXTY())"), "December 22, 2027"); assert.equal(run("priTxt(G.home,NEXTY())"), "March 21, 2028");
  const seen = [];
  for (let i = 0; i < 6; i++) { seen.push([run("G.n.q"), run("filingOpen()"), run("G.camp.ph")]); run("G.inbox=[];tick(1);G.inbox=[]"); }
  // quarters 0-3 are 2027 (December 22 falls in quarter 3), quarter 4 is the first quarter of 2028 (the primary, March 21)
  assert.deepEqual(seen.map(s => s[1]), [true, true, true, true, false, false], "filing is accepted through the last quarter of 2027 and not after");
  assert.deepEqual(seen.map(s => s[2]).slice(0, 5), ["prim", "prim", "prim", "prim", "gen"], "the primary is decided in the first quarter of 2028");
});
