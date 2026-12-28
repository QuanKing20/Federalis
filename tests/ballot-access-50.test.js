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
  MS: { seat: [0, .25], ss: [0, .25], ush: [0, .5], uss: [0, 1], gov: [0, 1] },
  KY: { seat: [0, .2], ss: [0, .2], ush: [0, .5], uss: [0, .5], gov: [0, .5] },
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
  for (const s of ["Alabama", "Arizona", "Arkansas"]) assert.ok(unchecked.includes(s), s + " is listed as unchecked");
});
test("an unchecked office says it is an estimate; a checked one does not", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 7, nm: "Bal", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  const t = (st, k) => run(`(()=>{G.home="${st}";return balText("${k}")})()`);
  assert.match(t("AZ", "gov"), /^about 6,900 valid petition signatures$/); assert.match(t("AR", "gov"), /filing fee of about \$/); assert.doesNotMatch(t("AZ", "gov"), /\(estimate\)|checked/);
  assert.doesNotMatch(t("MO", "uss"), /estimate/);
  assert.match(t("MO", "uss"), /\$500 filing fee/); assert.match(t("MN", "ush"), /1,000 valid petition signatures or a \$300 filing fee/);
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
  assert.equal(run('filTxt("MS",2028)'), "December 30, 2027", "75 days before March 14, 2028 (H.B. 293 of 2025)");
  assert.match(run('filTxt("MS",2026)'), /^December 26, 2025$/, "Christmas is the 75th day, so the next business day, as in the FEC table");
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "research", "ballot-access-50-states.md"), "utf8");
  assert.match(doc, /3501\.01/); assert.match(doc, /\$3,480/); assert.match(doc, /\$3,500/); assert.match(doc, /\$352\.80/);
});

test("figures with no opened source stay estimates", () => {
  for (const [st, k] of [["CA", "gov"], ["GA", "gov"], ["AK", "uss"], ["AR", "gov"], ["AZ", "seat"], ["NH", "uss"], ["ID", "ush"], ["DE", "gov"]]) assert.equal(get(st, k).v, 0, st + " " + k + " is an estimate");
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
  // Mississippi: 75 days before the second Tuesday in March
  run('G.home="MS"');
  assert.match(run('filTxt("MS",2028)'), /^December 30, 2027$/);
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

test("Texas: first Tuesday in March primary and second Monday in December filing deadline, worked out by year (Election Code 41.007, 172.023)", () => {
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const parse = (t) => { const m = /^(\w+) (\d+), (\d+)$/.exec(t); assert.ok(m, "an exact date: " + t); return new Date(Date.UTC(+m[3], MON.indexOf(m[1]), +m[2])); };
  assert.equal(run('priTxt("TX",2026)'), "March 3, 2026"); assert.equal(run('filTxt("TX",2026)'), "December 8, 2025", "agrees with the FEC 2026 dates");
  assert.equal(run('priTxt("TX",2028)'), "March 7, 2028"); assert.equal(run('filTxt("TX",2028)'), "December 13, 2027");
  for (let y = 2026; y <= 2040; y += 2) {
    const pri = parse(run(`priTxt("TX",${y})`)), fil = parse(run(`filTxt("TX",${y})`));
    assert.equal(pri.getUTCDay(), 2); assert.equal(pri.getUTCMonth(), 2); assert.ok(pri.getUTCDate() <= 7, y + " first Tuesday");
    assert.equal(fil.getUTCDay(), 1); assert.equal(fil.getUTCMonth(), 11); assert.equal(fil.getUTCFullYear(), y - 1); assert.ok(fil.getUTCDate() >= 8 && fil.getUTCDate() <= 14, y + " second Monday");
  }
  assert.equal(run('filQ("TX",2028)'), -1, "December 13, 2027 falls in the last quarter of 2027");
});

test("California: March primary in presidential years, June otherwise; nomination papers due 88 days before it (Elections Code 1001(b), 8020(b))", () => {
  const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const parse = (t) => { const m = /^(\w+) (\d+), (\d+)$/.exec(t); assert.ok(m, "an exact date: " + t); return new Date(Date.UTC(+m[3], MON.indexOf(m[1]), +m[2])); };
  assert.equal(run('priTxt("CA",2026)'), "June 2, 2026"); assert.equal(run('filTxt("CA",2026)'), "March 6, 2026", "agrees with the FEC 2026 dates");
  assert.equal(run('priTxt("CA",2028)'), "March 7, 2028", "the Secretary of State's Election Dates page, opened 2026-12-28");
  assert.equal(run('filTxt("CA",2028)'), "December 10, 2027");
  assert.equal(run('filQ("CA",2028)'), -1); assert.equal(run('priQ("CA",2028)'), 0);
  for (let y = 2026; y <= 2040; y += 2) {
    const pri = parse(run(`priTxt("CA",${y})`)), fil = parse(run(`filTxt("CA",${y})`));
    assert.equal(pri.getUTCDay(), 2, y + " Tuesday"); assert.equal(pri.getUTCMonth(), y % 4 === 0 ? 2 : 5, y + " month"); assert.ok(pri.getUTCDate() >= 2 && pri.getUTCDate() <= 8, y + " first Tuesday after the first Monday");
    assert.equal((pri - fil) / 864e5, 88, y + " filing closes 88 days before");
  }
});

test("Florida: primary 11 weeks before the general election; qualifying closes 116 days (federal) or 67 days (state) before it (s. 100.061, 99.061)", () => {
  assert.equal(run('priTxt("FL",2026)'), "August 18, 2026"); assert.equal(run('filTxt("FL",2026)'), "April 24, 2026", "agrees with the FEC 2026 dates");
  assert.equal(run('filTxt("FL",2026,"gov")'), "June 12, 2026", "state offices qualify in June");
  assert.equal(run('priTxt("FL",2028)'), "August 22, 2028"); assert.equal(run('filTxt("FL",2028,"ush")'), "April 28, 2028"); assert.equal(run('filTxt("FL",2028,"ss")'), "June 16, 2028");
  assert.equal(run('filQ("FL",2028)'), 1); assert.equal(run('priQ("FL",2028)'), 2);
  for (let y = 2026; y <= 2040; y += 2) { const m = /^(\w+) (\d+), (\d+)$/.exec(run(`priTxt("FL",${y})`)); const d = new Date(Date.UTC(+m[3], ["January","February","March","April","May","June","July","August","September","October","November","December"].indexOf(m[1]), +m[2])); assert.equal(d.getUTCDay(), 2, y + " Tuesday"); }
});

test("New York: fourth Tuesday in June primary; petitions close on the twelfth Thursday before it (Election Law 8-100, 6-158; 2026 alone uses the twelfth Monday)", () => {
  assert.equal(run('priTxt("NY",2026)'), "June 23, 2026"); assert.deepEqual(JSON.parse(run('JSON.stringify([filRaw("NY",2026).fm,filRaw("NY",2026).fd])')), [4, 6], "agrees with the FEC 2026 dates");
  assert.equal(run('priTxt("NY",2028)'), "June 27, 2028"); assert.deepEqual(JSON.parse(run('JSON.stringify([filRaw("NY",2028).fm,filRaw("NY",2028).fd])')), [4, 6]);
  assert.equal(run('filTxt("NY",2028)'), "April 6, 2028, so file by the end of March", "April 6 falls in the primary's own quarter, so the game closes filing with the quarter before it");
  for (let y = 2028; y <= 2040; y += 2) {
    const g = (t) => { const m = /^(\w+) (\d+), (\d+)$/.exec(t); return new Date(Date.UTC(+m[3], ["January","February","March","April","May","June","July","August","September","October","November","December"].indexOf(m[1]), +m[2])); };
    const pri = g(run(`priTxt("NY",${y})`)), fr = JSON.parse(run(`JSON.stringify(filRaw("NY",${y}))`)), fil = new Date(Date.UTC(y, fr.fm - 1, fr.fd));
    assert.equal(pri.getUTCDay(), 2); assert.equal(pri.getUTCMonth(), 5); assert.ok(pri.getUTCDate() >= 22 && pri.getUTCDate() <= 28, y + " fourth Tuesday");
    assert.equal(fil.getUTCDay(), 4, y + " Thursday"); assert.equal((pri - fil) / 864e5, 82, y + " twelfth Thursday before");
  }
});

test("North Carolina: primary on the Tuesday after the first Monday in March; filing closes at noon on the third Friday in December (G.S. 163-1(b), 163-106.2)", () => {
  assert.equal(run('priTxt("NC",2026)'), "March 3, 2026"); assert.equal(run('filTxt("NC",2026)'), "December 19, 2025", "agrees with the FEC 2026 dates");
  assert.equal(run('priTxt("NC",2028)'), "March 7, 2028"); assert.equal(run('filTxt("NC",2028)'), "December 17, 2027");
  for (let y = 2026; y <= 2040; y += 2) {
    const g = (t) => { const m = /^(\w+) (\d+), (\d+)$/.exec(t); return new Date(Date.UTC(+m[3], ["January","February","March","April","May","June","July","August","September","October","November","December"].indexOf(m[1]), +m[2])); };
    const pri = g(run(`priTxt("NC",${y})`)), fil = g(run(`filTxt("NC",${y})`));
    assert.equal(pri.getUTCDay(), 2); assert.ok(pri.getUTCDate() >= 2 && pri.getUTCDate() <= 8, y + " Tuesday after the first Monday");
    assert.equal(fil.getUTCDay(), 5); assert.ok(fil.getUTCDate() >= 15 && fil.getUTCDate() <= 21, y + " third Friday");
  }
});

test("Michigan: primary on the Tuesday after the first Monday in August; petitions close at 4 p.m. on the fifteenth Tuesday before it (MCL 168.534, 168.133, 168.163)", () => {
  const fr = (y) => JSON.parse(run(`JSON.stringify(filRaw("MI",${y}))`));
  assert.equal(run('priTxt("MI",2026)'), "August 4, 2026"); assert.deepEqual([fr(2026).fm, fr(2026).fd], [4, 21], "agrees with the FEC 2026 dates");
  assert.equal(run('priTxt("MI",2028)'), "August 8, 2028"); assert.deepEqual([fr(2028).fm, fr(2028).fd], [4, 25]);
  for (let y = 2026; y <= 2040; y += 2) {
    const r = fr(y), pri = new Date(Date.UTC(y, r.pm - 1, r.pd)), fil = new Date(Date.UTC(y, r.fm - 1, r.fd));
    assert.equal(pri.getUTCDay(), 2); assert.equal(r.pm, 8); assert.ok(r.pd >= 2 && r.pd <= 8, y);
    assert.equal(fil.getUTCDay(), 2, y + " Tuesday"); assert.equal((pri - fil) / 864e5, 105);
  }
});

test("Pennsylvania, Illinois and Georgia: dates worked out from the rules and equal to the FEC 2026 dates", () => {
  const fr = (st, y) => JSON.parse(run(`JSON.stringify(filRaw("${st}",${y}))`));
  const dt = (st, y) => { const r = fr(st, y); return [new Date(Date.UTC(y, r.pm - 1, r.pd)), new Date(Date.UTC(r.prior ? y - 1 : y, r.fm - 1, r.fd))]; };
  // 2026: FEC dates (PA 3/10 and 5/19; IL 11/3/2025 and 3/17; GA 3/6 and 5/19)
  assert.deepEqual([fr("PA", 2026).fm, fr("PA", 2026).fd, fr("PA", 2026).pm, fr("PA", 2026).pd], [3, 10, 5, 19]);
  assert.deepEqual([fr("IL", 2026).fm, fr("IL", 2026).fd, fr("IL", 2026).pm, fr("IL", 2026).pd], [11, 3, 3, 17]);
  assert.deepEqual([fr("GA", 2026).fm, fr("GA", 2026).fd, fr("GA", 2026).pm, fr("GA", 2026).pd], [3, 6, 5, 19]);
  // 2028: PA's presidential-year primary is the fourth Tuesday of April
  assert.equal(run('priTxt("PA",2028)'), "April 25, 2028"); assert.equal(run('priTxt("PA",2030)'), "May 21, 2030");
  assert.equal(run('priTxt("IL",2028)'), "March 21, 2028"); assert.equal(run('filTxt("IL",2028)'), "November 8, 2027");
  assert.equal(run('priTxt("GA",2028)'), "May 23, 2028"); assert.deepEqual([fr("GA", 2028).fm, fr("GA", 2028).fd], [3, 10]);
  for (let y = 2026; y <= 2040; y += 2) {
    let [p, f] = dt("PA", y); assert.equal(p.getUTCDay(), 2); assert.equal(f.getUTCDay(), 2, "PA " + y + " tenth Tuesday"); assert.equal((p - f) / 864e5, 70);
    assert.equal(p.getUTCMonth(), y % 4 === 0 ? 3 : 4); assert.ok(y % 4 === 0 ? p.getUTCDate() >= 22 : p.getUTCDate() >= 15 && p.getUTCDate() <= 21);
    [p, f] = dt("IL", y); assert.equal(p.getUTCDay(), 2); assert.equal(p.getUTCMonth(), 2); assert.ok(p.getUTCDate() >= 15 && p.getUTCDate() <= 21); assert.equal((p - f) / 864e5, 134);
    [p, f] = dt("GA", y); assert.equal(p.getUTCDay(), 2); assert.equal(f.getUTCDay(), 5, "GA " + y + " qualifying closes on a Friday"); assert.equal((p - f) / 864e5, 74);
    const gen = new Date(Date.UTC(y, 10, 1)); while (gen.getUTCDay() !== 1) gen.setUTCDate(gen.getUTCDate() + 1); gen.setUTCDate(gen.getUTCDate() + 1);
    assert.equal((gen - p) / 864e5, 168, "GA " + y + " primary is 24 weeks before the general election");
  }
});

// Fourth batch, rules opened 2026-12-28 (links in docs/research/ballot-access-50-states.md). The dates below were worked out from a calendar, not from the game's code.
test("WA, AZ, TN, IN, MO, MD, WI, CO, MN and MA: dates follow the statutes and equal the FEC 2026 dates", () => {
  const fr = (st, y, k) => JSON.parse(run(`JSON.stringify(filRaw("${st}",${y}${k ? `,"${k}"` : ""}))`));
  const md = (st, y, k) => { const r = fr(st, y, k); return [r.fm, r.fd, r.pm, r.pd]; };
  const expect = {
    2026: { WA: [5, 8, 8, 4], AZ: [3, 23, 7, 21], TN: [3, 10, 8, 6], IN: [2, 6, 5, 5], MO: [3, 31, 8, 4], MD: [2, 24, 6, 23], WI: [6, 1, 8, 11], CO: [3, 18, 6, 30], MN: [6, 2, 8, 11], MA: [6, 2, 9, 1] },
    2028: { WA: [5, 5, 8, 1], AZ: [3, 20, 7, 18], TN: [3, 14, 8, 3], IN: [2, 4, 5, 2], MO: [3, 28, 8, 8], MD: [1, 21, 4, 25], WI: [6, 1, 8, 8], CO: [3, 21, 6, 27], MN: [5, 30, 8, 8] },
    2030: { WA: [5, 10, 8, 6], AZ: [3, 25, 7, 23], TN: [3, 12, 8, 1], IN: [2, 8, 5, 7], MO: [3, 26, 8, 6], MD: [2, 26, 6, 25], WI: [6, 3, 8, 13], CO: [3, 19, 6, 25], MN: [6, 4, 8, 13] },
  };
  for (const y of Object.keys(expect)) for (const st of Object.keys(expect[y])) assert.deepEqual(md(st, y), expect[y][st], st + " " + y);
  const DAY = 864e5, dow = { WA: [2, 5], AZ: [2, 1], TN: [4, 2], IN: [2, 5], MO: [2, 2], WI: [2], CO: [2], MN: [2, 2], MD: [2] }, gap = { AZ: 120, IN: 88, MN: 70 };
  for (let y = 2026; y <= 2040; y += 2) for (const st of Object.keys(dow)) {
    const r = fr(st, y), p = new Date(Date.UTC(y, r.pm - 1, r.pd)), f = new Date(Date.UTC(y, r.fm - 1, r.fd));
    assert.equal(r.exact, true); assert.equal(r.prior, false);
    assert.equal(p.getUTCDay(), dow[st][0], st + " " + y + " primary weekday");
    if (dow[st].length > 1) assert.equal(f.getUTCDay(), dow[st][1], st + " " + y + " filing weekday");
    assert.ok(f.getUTCDay() !== 0 && f.getUTCDay() !== 6, st + " " + y + " filing never closes on a weekend");
    if (gap[st]) assert.equal((p - f) / DAY, gap[st], st + " " + y);
  }
});

test("Maryland votes in April in presidential years, and Wisconsin's June 1 deadline moves off a weekend", () => {
  assert.equal(run('priTxt("MD",2028)'), "April 25, 2028"); assert.equal(run('filTxt("MD",2028)'), "January 21, 2028");
  assert.equal(run('priTxt("MD",2030)'), "June 25, 2030");
  assert.equal(run('filTxt("WI",2030)'), "June 3, 2030", "June 1, 2030 is a Saturday");
  assert.equal(run('filTxt("WI",2036)'), "June 2, 2036", "June 1, 2036 is a Sunday");
});

test("Massachusetts: the filing day depends on the office, and later primaries show only the month because the secretary can move them", () => {
  assert.equal(run('priTxt("MA",2026)'), "September 1, 2026"); assert.equal(run('priTxt("MA",2028)'), "around September 2028");
  assert.equal(run('filTxt("MA",2026,"seat")'), "May 26, 2026"); assert.equal(run('filTxt("MA",2026,"ush")'), "June 2, 2026");
  assert.equal(run('filTxt("MA",2028,"ss")'), "May 30, 2028"); assert.equal(run('filTxt("MA",2028,"gov")'), "June 6, 2028");
  for (let y = 2026; y <= 2040; y += 2) assert.equal(run(`filRaw("MA",${y}).pm`), 9, "always in September");
});

test("Colorado's 75-day petition deadline moves off a weekend (C.R.S. 1-1-106(4))", () => {
  assert.equal(run('filTxt("CO",2038)'), "March 22, 2038", "75 days after January 4 is Saturday, March 20");
});

test("the screens name the filing day of the office itself, not the federal one", () => {
  for (const [st, state, fed] of [["MA", "May 26, 2026|May 30, 2028", "June 2, 2026|June 6, 2028"], ["FL", "June 12, 2026|June 16, 2028", "April 24, 2026|April 28, 2028"]]) {
    run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st, pt: "D", sd: 12, nm: "Key", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
    const y = run("NEXTY()");
    assert.equal(y, 2028);
    assert.match(run(`filTxt(G.home,${y},filKey("seat"))`), new RegExp(state)); assert.match(run(`filTxt(G.home,${y},filKey("ush"))`), new RegExp(fed));
    assert.match(run(`filTxt(G.home,${y},filKey("pres"))`), new RegExp(fed), "a presidential run shows the federal day");
    assert.match(run(`elFilingStatusLine(${y})`), new RegExp(state), st + " status line for a state house member");
  }
});

// Fifth batch, rules opened 2026-12-28 (links in docs/research/ballot-access-50-states.md). [filing month, day, primary month, day]; "p" means the filing day is in the year before.
test("the other states' dates follow their statutes, and every rule gives the FEC 2026 date", () => {
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st: "OH", pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  const got = (st, y) => { const r = JSON.parse(run(`JSON.stringify(filRaw("${st}",${y}))`)); return [r.fm, r.fd, r.pm, r.pd, ...(r.prior ? ["p"] : [])]; };
  const expect = {
    2028: { AL: [11, 12, 3, 7, "p"], AK: [6, 1, 8, 15], AR: [11, 9, 3, 7, "p"], CT: [6, 6, 8, 8], DE: [7, 11, 9, 12], HI: [6, 6, 8, 12], ID: [2, 25, 5, 16], IA: [3, 17, 6, 6], KS: [6, 1, 8, 1], KY: [1, 7, 5, 16], LA: [12, 17, 3, 25, "p"], ME: [3, 15, 6, 13], MT: [3, 8, 6, 6], NE: [2, 15, 5, 9], NV: [3, 17, 6, 13], NH: [6, 16, 9, 12], NJ: [3, 27, 6, 6], NM: [2, 1, 6, 6], ND: [4, 10, 6, 13], OK: [4, 7, 6, 20], OR: [2, 29, 5, 16], RI: [6, 28, 9, 12], SC: [3, 27, 6, 13], SD: [3, 21, 6, 6], UT: [1, 7, 6, 27], VT: [5, 25, 8, 8], VA: [4, 6, 6, 20], WV: [1, 29, 5, 9], WY: [6, 2, 8, 22] },
    2030: { AL: [1, 25, 5, 21], AR: [11, 13, 3, 5, "p"], ID: [3, 1, 5, 21], KS: [6, 3, 8, 6], SC: [3, 25, 6, 11], UT: [1, 8, 6, 25], WY: [5, 31, 8, 20] },
  };
  for (const y of Object.keys(expect)) for (const st of Object.keys(expect[y])) assert.deepEqual(got(st, y), expect[y][st], st + " " + y);
  // every state, 2026: the rule must reproduce the FEC table, which is a separate source
  assert.equal(run(`Object.keys(FILEC).filter(st=>{const r=filRaw(st,2026);return(r.fm+"/"+r.fd+(r.prior?"*":""))+","+r.pm+"/"+r.pd!==FILEC[st].join(",")}).join()`), "");
  assert.equal(run(`Object.keys(FILEC).filter(st=>!filRule(st,2028)).join()`), "", "every state has a rule");
  for (let y = 2026; y <= 2040; y += 2) assert.equal(run(`Object.keys(FILEC).filter(st=>!(filQ(st,${y})<priQ(st,${y}))).join()`), "", y + ": filing closes before the primary everywhere");
});

test("presidential-year primaries move: Alabama and Louisiana vote in March 2028 and close filing in 2027; Virginia is back in June", () => {
  assert.deepEqual(JSON.parse(run('JSON.stringify(["AL","LA","VA"].map(s=>[filQ(s,2028),priQ(s,2028)]))')), [[-1, 0], [-1, 0], [0, 1]]);
  assert.equal(run('filTxt("AL",2028)'), "November 12, 2027"); assert.equal(run('priTxt("LA",2028)'), "March 25, 2028");
  assert.match(run('priTxt("LA",2032)'), /^around March 2032$/, "Easter and Passover can move it");
});

test("days that depend on the candidate: New Mexico's legislature, and incumbents in Oregon and Nebraska", () => {
  assert.equal(run('filTxt("NM",2028,"seat")'), "March 14, 2028"); assert.equal(run('filTxt("NM",2028,"ush")'), "February 1, 2028");
  const start = (st, how) => run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st, pt: "D", sd: 5, nm: "Inc", start: how, age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
  start("OR", "office"); assert.equal(run('filTxt("OR",2028,"seat")'), "February 29, 2028"); assert.equal(run('filTxt("OR",2028,"ush")'), "March 7, 2028", "a different office is not an incumbent's filing");
  start("OR", "citizen"); assert.equal(run('filTxt("OR",2028,"seat")'), "March 7, 2028");
  start("NE", "office"); assert.equal(run('filTxt("NE",2028,"ush")'), "February 15, 2028");
  start("NE", "citizen"); assert.equal(run('filTxt("NE",2028,"seat")'), "March 1, 2028");
});

// A campaign begun when the game still used the later 2026 pattern for these states, saved on entering 2028 and opened now: its primary quarter may already be over.
for (const st of ["AL", "LA", "VA"]) test(`${st}: a U.S. House campaign saved on the older dates holds its missed primary once, at the next quarter`, () => {
  const run = require("./lib/desktop-runtime.js").runtime(require("./lib/desktop-runtime.js").ROOT);
  run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st, pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;G.inbox=[]');
  run('var newQ=priQ,newF=filQ;' + (st === "VA" ? 'priQ=()=>2;filQ=()=>1' : 'priQ=()=>1;filQ=()=>0')); // the older line's quarters
  const next = () => run("G.inbox=[];G.cash=Math.max(G.cash,900);tick(1);if(G.en)G.en.seen=1;G.inbox=[]");
  while (run("NEXTY()") !== 2028) next();
  run('G.me.pet={ush:99999};G.cash=900;G.cr=99999;setRun("ush")');
  const saveAt = st === "VA" ? 5 : 4; // the primary's new quarter
  while (run("G.n.q") < saveAt) next();
  assert.equal(run("G.camp&&G.camp.k+G.camp.ph"), "ushprim", "the older dates have not held the primary yet");
  const text = run("saveText()"); run("priQ=newQ;filQ=newF"); assert.equal(run("loadText(" + JSON.stringify(text) + ")"), true);
  assert.equal(run("priQ(G.home,2028)"), saveAt - 4); assert.equal(run("G.camp.ph"), "prim");
  run("var held=0,pr0=primResolve;primResolve=C=>{held++;return pr0(C)}");
  next(); assert.equal(run("G.camp.ph"), "gen", "the primary is held at the next quarter, not on election night"); assert.equal(run("held"), 1);
  while (run("G.n.q") < 8) next();
  assert.equal(run("held"), 1, "and never a second time");
});

test("a player who finds filing closed early is told why, and Virginia names the day in the law", () => {
  for (const [st, mon, day] of [["AL", "March", "November 12, 2027"], ["LA", "March", "December 17, 2027"]]) {
    run('render=()=>{};startFresh();newGame(' + JSON.stringify({ st, pt: "D", sd: 80, nm: "Dana", start: "citizen", age: 40, se: "comp" }) + ');G.intro=0;MN.on=0;G.en=null;');
    while (run("G.n.q") < 4) run("G.inbox=[];tick(1);if(G.en)G.en.seen=1;G.inbox=[]");
    assert.equal(run("filingOpen()"), false);
    assert.ok(!/Your next chance: [^<]*2028/.test(run("cpRoadH()")), "the road ahead does not offer a race whose filing has closed"); assert.match(run("cpRoadH()"), /Filing for 2028 has closed/);
    assert.ok(run("cdView()").includes("in presidential election years, so filing closed on " + day), "the candidacy card says why");
    const why = `${run("sn(G.home)")} holds its primary in ${mon} in presidential election years, so filing closed on ${day}.`;
    assert.ok(run("elFilingStatusLine(2028)").endsWith(why)); assert.ok(run('G.run="none",setRun("ush")').includes("deadline for this year’s election has passed. " + why));
  }
  assert.equal(run('filWhy("TX",2028)'), "", "Texas votes in March every time, so nothing changed"); assert.equal(run('filWhy("AL",2030)'), "");
  run('G.home="VA";G.n.q=4'); assert.equal(run('filTxt("VA",2028)'), "April 6, 2028, so file by the end of March");
  run("G.n.q=5"); assert.equal(run('filTxt("VA",2028)'), "April 6, 2028", "once closed, only the law's day");
});
