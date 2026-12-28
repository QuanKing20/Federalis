"use strict";
// Real election rules read on 2026-12-28 (docs/research/candidacy.md, primary-rules.md, state-calendars.md). Fails when the game stops matching the sources.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const run = runtime(ROOT);
const start = (st, x) => run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st, pt: "D", sd: 80, nm: "Dana", start: "office", age: 40, se: "comp", ...x }) + ");G.intro=0;MN.on=0;G.en=null");

// state: lower house, senate, governor (each constitution; statute for the Idaho and Nevada legislatures and the Kansas governor; official guide for Massachusetts)
const AGES = "AL 21 25 30,AK 21 25 30,AZ 25 25 25,AR 21 25 30,CA 18 18 18,CO 25 25 30,CT 18 18 30,DE 24 27 30,FL 21 21 30,GA 21 25 30,HI 18 18 30,ID 21 21 30,IL 21 21 25,IN 21 25 30,IA 21 25 30,KS 18 18 25,KY 24 30 30,LA 18 18 25,ME 21 25 30,MD 21 25 30,MA 18 18 18,MI 21 21 30,MN 21 21 25,MS 21 25 30,MO 24 30 30,MT 18 18 25,NE 21 21 30,NV 21 21 25,NH 18 30 30,NJ 21 30 30,NM 21 25 30,NY 18 18 30,NC 21 25 30,ND 18 18 30,OH 18 18 18,OK 21 25 31,OR 21 21 30,PA 21 25 30,RI 18 18 18,SC 21 25 30,SD 21 21 21,TN 21 30 30,TX 21 26 30,UT 25 25 30,VT 18 18 18,VA 21 21 30,WA 18 18 18,WV 18 25 30,WI 18 18 18,WY 21 25 30";

test("minimum ages for the state house, senate and governor match all fifty states", () => {
  start("OH"); const rows = AGES.split(",").map(r => r.split(" ")); assert.equal(rows.length, 50);
  for (const [st, h, s, g] of rows) { run(`G.home="${st}"`); assert.equal(run('[MINAGE.seat,MINAGE.ss,MINAGE.gov].join(" ")'), [h, s, g].join(" "), st); }
  assert.equal(run('[MINAGE.ush,MINAGE.uss,MINAGE.pres].join(" ")'), "25 30 35", "Article I and Article II");
});

test("a 19-year-old can begin in office in Ohio but starts as a citizen in Kentucky, and is told why", () => {
  start("OH", { age: 19 }); assert.equal(run("G.off"), 0); assert.doesNotMatch(String(run('eligP("seat")')), /must be/);
  start("KY", { age: 19 }); assert.ok(run("G.off") < 0); assert.equal(run('eligP("seat")'), "you must be 24 to run for legislative seat"); assert.match(run("OFC.seat.law"), /Kentucky law: minimum age 24/);
  run('NG.st="OH";NG.age=19;NG.start="office"'); assert.equal(run('ngAgeHelp()').includes("Begin as a citizen"), false);
  run('stpUp=()=>{};pvUp=()=>{};ngState("KY")'); assert.equal(run("NG.start"), "citizen", "choosing Kentucky removes a start that its law forbids"); assert.match(run("ngAgeHelp()"), /at 24/);
});

test("nobody is put out of a seat by the corrected ages, and newcomers in new careers are old enough", () => {
  start("KY"); run("G.me.age0=22;G.me.birthYear=careerYear()-22"); assert.equal(run("G.off"), 0);
  assert.doesNotMatch(String(run('eligP("seat")')), /must be/, "a sitting 22-year-old member may run again"); assert.match(run('eligP("ss")'), /must be 30/);
  assert.equal(run("G.sen.filter(m=>!m.P&&ageOf(m)<30).length"), 0); assert.ok(run("G.sen.length") > 30);
  run("var mSS=G.sen.find(m=>!m.P);mSS.birthYear=careerYear()-26"); assert.equal(run('eligible(mSS,"ss")'), true); run("var mSH=G.leg.find(m=>!m.P);mSH.birthYear=careerYear()-26"); assert.equal(run('eligible(mSH,"ss")'), false);
});

test("Kansas, New Mexico, Minnesota and New Jersey elect the whole senate in the right years", () => {
  const Y = [2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2036, 2037, 2040, 2042];
  const want = { KS: [2028, 2032, 2036, 2040], NM: [2028, 2032, 2036, 2040], MN: [2030, 2032, 2036, 2040, 2042], NJ: [2027, 2031, 2033, 2037] };
  for (const [st, ys] of Object.entries(want)) { start(st);
    assert.equal(run("G.cal"), 3);
    for (const id of [0, 1, 2, 3]) assert.deepEqual(Y.filter(y => run(`seatUpC("${st}","SS",${y},{id:${id}})`)), ys, `${st}, seat ${id}`);
    assert.match(run(`calNote("${st}")`), /elected (in presidential years|all at once)/); }
  start("KS"); run("G.cal=2"); assert.equal([0, 1, 2, 3].filter(id => run(`seatUpC("KS","SS",2028,{id:${id}})`)).length, 2, "a career begun earlier keeps its schedule");
});

test("primary runoffs cover the offices the law names", () => {
  const th = (st, k) => run(`runTh({st:"${st}",k:"${k}"})`);
  for (const st of ["AL", "AR", "GA", "MS", "OK", "SC", "TX"]) for (const k of ["ush", "uss", "gov"]) assert.equal(th(st, k), 50, st + k);
  assert.equal(th("NC", "ush"), 30); for (const k of ["ush", "uss", "gov"]) assert.equal(th("SD", k), 35);
  assert.equal(run('runTh({st:"SD",k:"seat",ch:"SH"})'), 0, "SDCL 12-6-51.1 leaves out the legislature");
  assert.equal(th("LA", "uss"), 50); assert.equal(th("LA", "gov"), 0); assert.equal(th("OH", "gov"), 0);
});

test("Georgia, and Mississippi for governor, need a majority in November", () => {
  const on = (st, k) => run(`genRunOn({st:"${st}",k:"${k}"})`);
  for (const k of ["ush", "uss", "gov"]) assert.equal(on("GA", k), true); assert.equal(on("MS", "gov"), true); assert.equal(on("MS", "uss"), false); assert.equal(on("TX", "gov"), false);
  start("GA"); run('var C=buildContest("uss",2028,{npc:1});C.hop.D=C.hop.D.slice(0,1);C.hop.R=C.hop.R.slice(0,1);primStage(C);if(!C.ind){C.ind=Object.assign(freshFor("USS",0,"D"),{p:"I",ideo:0});C.indN="Independent";cs(C,C.ind)}');
  run("var i0=indT;indT=function(){const z=i0.apply(null,arguments);return z};var iv=indV;indV=()=>({D:.42,R:.45,I:.13});C.nom.D.ideo=-.1;C.nom.R.ideo=.9;C.ind.ideo=-.1;var r=resolve(C);indV=iv");
  assert.ok(["D", "R"].includes(run("r.V.w")), "the top two meet again and one of them wins");
  assert.match(run('r.V.w="D";r.w="D";raceStory(C,r,false,false)'), /in a runoff\. .*Georgia requires a majority, so the top two met again/);
});

test("Mississippi charges each party's own fee", () => {
  start("MS"); assert.equal(run('balText("gov")'), "a $1,000 filing fee"); start("MS", { pt: "R" }); assert.equal(run('balText("gov")'), "a $5,000 filing fee"); assert.equal(run('balText("ush")'), "a $2,500 filing fee");
});

test("fees and signatures read on 2026-12-28: Alabama, Illinois, South Carolina, Tennessee, Texas; Arizona and Arkansas stay marked as estimates", () => {
  const want = { AL: [[0, 1333.18], [0, 1333.18], [0, 3480], [0, 3480], [0, 2695.6]], IL: [[500, 0], [1000, 0], [825, 0], [5000, 0], [5000, 0]], SC: [[0, 208], [0, 416], [0, 3480], [0, 10440], [0, 4243.12]],
    TN: [[25, 0], [25, 0], [25, 0], [25, 0], [25, 0]], TX: [[500, 750], [500, 1250], [500, 3125], [5000, 5000], [5000, 3750]] };
  for (const [st, L] of Object.entries(want)) { start(st);
    ["seat", "ss", "ush", "uss", "gov"].forEach((k, i) => { const b = JSON.parse(run(`JSON.stringify(balOf("${st}","${k}"))`)); assert.deepEqual([b.sig, Math.round(b.fee * 1e5) / 100, b.v], [...L[i], 1], st + " " + k); }); }
  start("AZ"); for (const k of ["seat", "ss", "ush", "uss", "gov"]) { const b = JSON.parse(run(`JSON.stringify(balOf("AZ","${k}"))`)); assert.equal(b.v, 0); assert.equal(b.fee, 0, "A.R.S. 16-322: signatures, no fee"); }
  assert.equal(run('balText("gov")'), "about 7,500 valid petition signatures");
  start("AR"); assert.equal(run('balText("gov")'), "a filing fee of about $5,000"); start("AR", { pt: "R" }); assert.equal(run('balText("gov")'), "a filing fee of about $40,000");
});

// A Mississippi primary for governor with three candidates; the player's strength is set so that the first ballot is known.
const runoff = (sd, b) => { start("MS", { pt: "R", sd, nm: "Pat Vale", age: 44 }); run(`G.cash=900;G.me.nid=80;cdFile("gov");var rs=cs(G.camp,G.me);rs.nid=80;rs.end=${b};rs.gnd=60;rs.mo=${b};G.mm=[];tick(1);G.camp.log=G.camp.log.map(e=>({...e}))`); return JSON.parse(run("JSON.stringify(G.camp.prim.R)")); };
const seen = () => run("JSON.stringify([G.mm,G.inbox.map(i=>[i.t,i.body]),G.camp.log,qrCamp({q:0})])");

test("a runoff is told as a runoff, to the leader and to the second candidate", () => {
  let lead = 0, second = 0;
  for (let sd = 1; sd <= 25; sd++) for (const b of [2, 3, 4]) {
    const pr = runoff(sd, b), id = run("G.me.id"); if (pr.rounds.length < 2) continue;
    const at = pr.rounds[0].res.findIndex(x => x.id === id); if (at > 1) continue;
    assert.ok(pr.rounds[0].res[0].sh < 50, "a majority needs no runoff"); assert.equal(pr.rounds[1].res.length, 2);
    const t = seen(), won = pr.win === id; at ? second++ : lead++;
    assert.match(t, /Nobody won a majority on the first ballot/); assert.match(t, /Mississippi law sent the top two to a runoff/);
    assert.match(t, at ? /You came second on the first ballot/ : /You led the first ballot/); assert.match(t, won ? /You won the Republican runoff/ : /Lost the runoff/);
    run("G.camp.log=G.camp.log.map(e=>({...e}))"); assert.match(run("qrCamp({q:0})"), won ? /^You win the Republican nomination in a runoff/ : /^You lose the Republican runoff/, "the quarter report leads with it");
  }
  assert.ok(lead >= 3 && second >= 1, `both seats were tried: leader ${lead}, second ${second}`);
});

test("someone running in the race does not endorse a rival in it", () => {
  let n = 0;
  for (let sd = 1; sd <= 25; sd++) { start("MS", { pt: "R", sd, nm: "Pat Vale", age: 44 }); run('G.cash=900;cdFile("gov");tick(1)');
    const [en, ids] = JSON.parse(run("JSON.stringify([Object.keys(G.camp.en||{}),[...G.camp.hop.D,...G.camp.hop.R].map(c=>String(c.id))])")); n += en.length; for (const e of en) assert.ok(!ids.includes(e), "seed " + sd); }
  assert.ok(n > 20, "endorsements were made: " + n);
});

test("a senate card gives one next election, not two", () => {
  let n = 0;
  for (const st of ["AR", "TN", "MN", "OH", "PA", "FL"]) for (const sd of [21, 22, 23]) { start(st, { sd, age: 40 });
    const why = run('avail("ss",NEXTY()).why||""'), m = /the next election is (\d{4})/.exec(why); if (!m) continue; n++; assert.equal(run('calNext("ss")'), +m[1], st + " " + sd); }
  assert.ok(n >= 4, "off-year senate seats were seen: " + n);
});

test("a citizen in North Dakota is told one year for the district's House seat", () => {
  const years = new Set();
  for (let sd = 1; sd <= 12; sd++) { start("ND", { sd, start: "citizen" }); const y = run('calNext("seat")'); years.add(y);
    assert.equal(y, run('calNext("seat",calSeatM("seat",NEXTY()))'), "seed " + sd); assert.equal(run("seatOffCycle()"), y !== 2028, "seed " + sd); }
  assert.ok(years.size === 2, "both halves of the House were seen: " + [...years]);
});
