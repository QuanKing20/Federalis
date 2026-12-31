"use strict";
// Half the states have a vacant legislative seat filled by appointment (docs/research/legislative-vacancies.md, read 2026-12-30 and 31). The game used to hold a special election everywhere.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { newGame } = require("./desktop-hourly-harness.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const DOC = fs.readFileSync(path.join(__dirname, "../docs/research/legislative-vacancies.md"), "utf8");
function out(st, pt = "D", seed = 5) { const { run } = newGame(st, pt, seed); run("for(let i=0;i<5;i++){if(G.en)enClose();tick(1)}G.mm=[];G.leg=G.leg.filter(m=>!m.P);G.off=-1;G.run='none';G.camp=null;IX=null;closeOfficeItems();for(const s of sxOpen())sxEnd(s,'x')"); return run; }
const open = (run, p) => run(`globalThis.VS=null;for(const s of [1])VS=STY.vac.mk();VS&&(VS.t=STY.vac.title(VS));!!VS`);

test("each state follows the rule on the research page", () => {
  const { run } = newGame("OH", "D", 5), el = DOC.match(/\*\*Special election \(25 states\):\*\* ([A-Z ]+)\./)[1].split(" "), ap = [...DOC.matchAll(/^\| ([A-Z]{2}) \|/gm)].map(m => m[1]);
  assert.equal(el.length, 25); assert.equal(ap.length, 25); assert.equal(new Set([...el, ...ap]).size, 50);
  assert.deepEqual(J(run, "Object.keys(SEATV)").sort(), ap.sort());
  for (const s of ["AK", "AZ", "CO", "HI", "ID", "IL", "IN", "KS", "MD", "MT", "NV", "NJ", "NC", "ND", "OH", "OR", "UT", "WA", "WV", "WY"]) assert.equal(run(`SEATV.${s}.p||""`), "", s + " keeps the seat with its party");
});
test("Colorado begins with a vacancy committee in both years of the election cycle", () => {
  const { run } = newGame("CO", "D", 5);
  for (let q = 0; q < 8; q++) assert.match(run("G.n.q=" + q + ";vacRule().by"), /party.s vacancy committee/i);
  assert.ok(run("STY.vac.pool().length > 0 && STY.vac.pool().every(m => m.p === G.me.p)"));
});

test("Tennessee votes when twelve months or more are left, and the county appoints after that", () => {
  const run = out("TN"), at = q => run(`G.n.q=${q};!vacRule()`);
  assert.deepEqual([0, 3, 4, 7, 8, 11].map(at), [true, true, false, false, true, true]);
});
test("a state with elections never offers an appointment, and an appointing state never offers an election", () => {
  const a = out("FL"), b = out("OH"); for (const r of [a, b]) r("G.n.q=7");
  assert.equal(a("STY.spe.scan().length"), 1); assert.equal(a("STY.vac.scan().length"), 0);
  assert.equal(b("STY.spe.scan().length"), 0); assert.equal(b("STY.vac.scan().length"), 1);
});
test("only a seat your party may keep is offered", () => {
  for (const [st, pt] of [["OH", "D"], ["OH", "R"], ["WA", "R"]]) { const run = out(st, pt); assert.deepEqual(J(run, "[...new Set(STY.vac.pool().map(m=>m.p))]"), [pt], st); }
  const sd = out("SD", "D"); sd('G.gov.p="R"'); assert.equal(sd("STY.vac.scan().length"), 0, "a Republican governor names Republicans"); sd('G.gov.p="D"'); assert.equal(sd("STY.vac.pool().length"), sd("members('SH').filter(m=>!m.P).length"));
  const nm = out("NM", "R"); assert.equal(nm("STY.vac.pool().every(m=>Math.round(m.dl||0)<0||!Math.round(m.dl||0)&&m.p==='R')"), true);
});
test("chosen, you take the oath next quarter without a campaign; the chamber keeps its size and the seat its district", () => {
  const run = out("OH"); assert.equal(open(run), true); const was = J(run, "[members('SH').length,who(VS.d.mid).dl]");
  assert.match(run("STY.vac.ask(VS).body"), /Voters do not fill the seat: in Ohio, the House members of the departed member’s party choose/); assert.doesNotMatch(run("STY.vac.ask(VS).body"), /special election/i);
  run("for(const m of CHALL.flatMap(members))if(m.p===G.me.p)m.rel=30;G.me.oo.org=20;for(let i=0;i<40&&VS.d.run!==1;i++){VS.d.run=0;G.cap=9;STY.vac.act(VS,'run')}");
  assert.equal(run("VS.d.run"), 1); assert.equal(run("STY.vac.ask(VS)"), null); run("STY.vac.step(VS)"); assert.equal(run("G.off"), -1, "not before the next quarter");
  run("G.n.q++;STY.vac.step(VS)"); assert.deepEqual(J(run, "[members('SH').length,G.me.dl]"), was); assert.equal(run("G.off"), 0); assert.equal(run("members('SH').filter(m=>m.P).length"), 1); assert.equal(run("!!G.camp"), false); assert.ok(run("G.bud") >= run("OFFB[0]"), "the office opens with its money"); assert.equal(run("!!who(VS.d.mid)&&!members('SH').some(m=>m.id===VS.d.mid)"), true);
  const said = run("JSON.stringify([G.me.car,G.news,G.ms,VS])"); assert.match(said, /Appointed to/); assert.doesNotMatch(said, /Won a special election/);
  run("for(let i=0;i<3;i++){if(G.en)enClose();tick(1)}"); assert.equal(run("G.off"), 0, "the seat is kept");
});
test("if you stay out, somebody of the right party is appointed and nobody votes", () => {
  const run = out("OH"); open(run); run("G.n.q++;STY.vac.step(VS)");
  const r = J(run, "(()=>{const m=members('SH').find(m=>/^Appointed to/.test(JSON.stringify(m.car&&m.car[m.car.length-1]&&(m.car[m.car.length-1].t||m.car[m.car.length-1][1])||'').slice(1)));return{p:m&&m.p,open:VS.open,log:VS.log.map(l=>l.t).join('|')}})()");
  assert.equal(r.p, "D"); assert.equal(r.open, 0); assert.match(r.log, /was appointed to the seat/);
});
test("support from colleagues and party work raise the chance; a race of your own closes the offer", () => {
  const run = out("OH"); open(run); const p = () => run("(()=>{const o=CXO;CXO={};VS.d.run=0;G.cap=9;STY.vac.act(VS,'run');const v=CXO.p;CXO=o;return v})()");
  run("for(const m of CHALL.flatMap(members))m.rel=0;oo().org=0"); const low = p(); run("for(const m of CHALL.flatMap(members).filter(m=>m.p===G.me.p).slice(0,8))m.rel=20;oo().org=10"); const high = p(); assert.ok(high > low + .2, `${low} to ${high}`);
  run("VS.d.run=0;G.camp={k:'gov'}"); assert.equal(run("STY.vac.ask(VS)"), null); assert.equal(run("STY.vac.scan().length"), 0);
});
test("no vacancy is offered when the regular election would fill the seat", () => {
  const a = out("OH"), b = out("FL"), at = (r, k) => [4, 5, 6, 7, 8, 11, 12, 13, 14, 15].filter(q => r(`G.n.q=${q};STY.${k}.scan().length`) === 0);
  assert.deepEqual(at(a, "vac"), [6, 14]); assert.deepEqual(at(b, "spe"), [5, 6, 13, 14]);
});
test("once they have chosen, the page says so and promises nothing more", () => {
  const run = out("OH"); open(run); run("VS.d.run=1"); assert.match(run("sxWhy(VS)"), /^You were chosen to take .+ You take the oath next quarter\.$/); run("VS.d.run=-1"); assert.match(run("sxWhy(VS)"), /^Somebody else was chosen/);
  assert.equal(run("chxSaid({src:'s',id:VS.id})"), true); run("VS.d.run=0"); assert.equal(run("chxSaid({src:'s',id:VS.id})"), false);
});

test("Indiana separates an independent vacancy from the party appointment pool", () => {
  const run = out("IN");
  run('G.n.q=8;globalThis.departing=members("SH").find(m=>!m.P&&m.p===G.me.p);for(const m of members("SH")){m.ind=false;m.aff=m.p="D"}');
  assert.equal(run("STY.spe.scan().length"),0);
  assert.equal(run("STY.vac.pool().includes(departing)"),true);
  run('departing.aff="I"');
  assert.equal(run("STY.vac.pool().includes(departing)"),false);
  assert.equal(run("STY.spe.scan().length"),1);
  assert.equal(run("STY.spe.mk().d.mid"),run("departing.id"));
});
