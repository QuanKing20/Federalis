#!/usr/bin/env node
"use strict";
// Deterministic career-balance matrix: strategies x states x parties x difficulty x seeds.
// Uses the game's own Bot and strategies; only Bot.after is replaced by cheap counters so
// the same matrix can run before and after a fix.  Run from the repository root:
//   node tools/qa/career-balance-sim.js --jobs=8 --quarters=40 --out=docs/career-balance/before.json
//   node tools/qa/career-balance-sim.js --jobs=8 --quarters=40 --out=docs/career-balance/after.json
const fs = require("node:fs"), path = require("node:path"), cp = require("node:child_process");
const { Worker, isMainThread, parentPort, workerData } = require("node:worker_threads");
const ROOT = path.resolve(__dirname, "../..");
const STRATS = ["idle", "cautious", "legislator", "statesman", "networker", "climber"];
const STATES = ["OH", "TX", "NE", "CA", "VT", "FL", "NH", "WA", "KY", "NY"];
const PARTIES = ["D", "R"];
const DIFFS = ["safe", "comp", "up"];
const SEEDS = [159, 1735, 2221];
const list = (v, d) => v ? String(v).split(",").map(x => x.trim()).filter(Boolean) : d;
const numList = v => list(v, []).map(Number);
const LEVEL = { "-1": 0, 0: 1, 3: 2, 4: 2, 5: 3, 1: 3, 2: 4 };
const OFFICE = { "-1": "Citizen", 0: "State House", 3: "State Senate", 4: "U.S. House", 5: "U.S. Senate", 1: "Governor", 2: "President" };

function buildMatrix(quarters, sel) {
  const tasks = [];
  for (const strategy of sel.strategies) for (const st of sel.states) for (const pt of sel.parties) for (const se of sel.diffs) for (const sd of sel.seeds)
    tasks.push({ strategy, st, pt, se, sd, quarters });
  return tasks;
}

function loadReplays(quarters) {
  const q = Math.max(quarters, 160);
  return [
    { strategy: "climber", st: "CA", pt: "R", sd: 159, se: "comp", quarters: q, label: "reported: climber CA R 159, 40 years" },
    { strategy: "statesman", st: "CA", pt: "R", sd: 159, se: "comp", quarters: q, label: "statesman CA R 159, 40 years" },
    { strategy: "networker", st: "CA", pt: "R", sd: 159, se: "comp", quarters: q, label: "networker CA R 159, 40 years" },
    { strategy: "legislator", st: "CA", pt: "R", sd: 159, se: "comp", quarters: q, label: "legislator CA R 159, 40 years" },
  ];
}

// One career with cheap instrumentation. The strategy is never modified.
function playCareer(spec) {
  const { Bot } = require("./play/bot");
  const { STRATEGIES } = require("./play/strategies");
  const S = STRATEGIES[spec.strategy];
  const cfg = { st: spec.st, pt: spec.pt, sd: spec.sd, start: S.start || "office", se: spec.se, ...(S.age ? { age: S.age } : {}) };
  const b = new Bot(cfg, { label: spec.strategy });
  const nm = b.cfg.nm || "QA Player";
  b.after = function () { this.m.quarters++; };
  const Q = spec.quarters || 40;
  const level = o => LEVEL[o] ?? 0;
  const m = {
    strategy: spec.strategy, st: spec.st, pt: spec.pt, se: spec.se, sd: spec.sd,
    races: 0, wins: 0, primaryWins: 0, losses: 0, maxLossStreak: 0, lossStreak: 0,
    firstWinQ: null, maxLevel: level(0), finalOff: -1, maxOff: -1, offices: new Set(),
    missedFilings: 0, missedYears: new Set(), zeroCashQuarters: 0, payrollFailures: 0, peakCash: 0, zeroBeforeElection: 0, campaignBroke: false,
    minAppr: 100, finalAppr: 50, laws: 0, billsFiled: 0, exceptions: 0, crashed: false, quarters: 0,
    approvalByQuarter: [], elections: [],
  };
  let lastEnKey = "";
  for (let i = 0; i < Q && !b.crashed; i++) {
    try { S.quarter(b, i); } catch (e) { m.exceptions++; b.exception("strategy", e); }
    // snapshot inbox for missed filing events before tick advances and clears the notice
    b.tick();
    if (b.crashed) { m.crashed = true; break; }
    const s = b.g.run(`(()=>{const me=G.me,C=G.camp,en=G.en;let missed=0;if(me&&me.nr&&me.nr.missed)missed=me.nr.yr||-1;const nr=G.inbox?G.inbox.some(i=>i.k=='camp'&&i.sub=='info'&&/missed the filing deadline/i.test(i.t||'')):false;
      const pay=C&&C.log?C.log.some(x=>/could not cover salaries/.test(x.t||'')):false;
      const active=!!(C&&!C.dead), pre=active&&(C.yr!==Y0()||G.n.q%4<2);
      return {q:G.n.q,off:G.off,appr:appr(),cash:G.cash,cap:G.cap,camp:active,activeC:active?C.k:null,qcash:pre&&G.cash<=0,
        pay:pay,missed:missed,nr:nr,laws:(me&&me.acc?me.acc.length:0),acc:me&&me.acc?me.acc.length:0,
        en:en?{yr:en.yr,k:en.k,title:en.title,w:en.w,pl:en.pl}:null}})()`);
    if (!s) continue;
    m.quarters++;
    m.minAppr = Math.min(m.minAppr, s.appr); m.finalAppr = s.appr;
    m.laws = s.laws; m.billsFiled = b.m.bills.filed || 0;
    m.finalOff = s.off; m.offices.add(OFFICE[s.off] || "?");
    const lv = level(s.off); if (lv > m.maxLevel) m.maxLevel = lv; if (lv > m.maxOff) m.maxOff = lv;
    if (s.camp) m.peakCash = Math.max(m.peakCash, s.cash);
    if (s.qcash && m.peakCash > 0) m.zeroCashQuarters++;
    if (s.pay) m.payrollFailures++;
    if (s.missed) {
      if (!m.missedYears.has(s.missed)) { m.missedYears.add(s.missed); m.missedFilings++; }
    } else if (s.nr) {
      // notice id is stable through its year; count at most once per simulated year
      const ky = "notice" + Math.floor((s.q + 1) / 4);
      if (!m.missedYears.has(ky)) { m.missedYears.add(ky); m.missedFilings++; }
    }
    if (s.en && s.en.pl) {
      const key = `${s.en.yr}|${s.en.k}|${s.en.w}`;
      if (key !== lastEnKey) {
        lastEnKey = key;
        const won = s.en.w === nm;
        m.races++;
        if (won) {
          m.wins++; m.primaryWins++;
          if (m.firstWinQ == null) m.firstWinQ = s.q;
          m.lossStreak = 0;
        } else {
          m.losses++; m.lossStreak++; if (m.lossStreak > m.maxLossStreak) m.maxLossStreak = m.lossStreak;
        }
        m.elections.push({ yr: s.en.yr, q: s.q, office: s.en.k, title: s.en.title, won, off: s.off });
      }
    }
  }
  m.campaignBroke = m.zeroCashQuarters > 0 || m.payrollFailures > 0;
  m.neverWon = m.wins === 0;
  m.noProgression = m.maxLevel <= 1;
  m.higherOffice = m.maxLevel > 1;
  m.stagnant = m.neverWon || (m.finalOff < 0 && m.maxLossStreak >= 3);
  m.outAtEnd = m.finalOff < 0;
  delete m.missedYears; m.offices = [...m.offices];
  if (!spec.keepElections) delete m.elections;
  return m;
}

if (!isMainThread) {
  const out = [];
  for (const task of workerData.tasks) out.push(playCareer(task));
  parentPort.postMessage(out);
} else {
  const args = process.argv.slice(2), opt = Object.fromEntries(args.filter(a => a.startsWith("--")).map(a => { const [k, v] = a.slice(2).split("="); return [k, v === undefined ? true : v]; }));
  const quarters = +(opt.quarters || 40), jobs = +(opt.jobs || Math.min(8, require("node:os").cpus().length)), out = opt.out || "career-balance.json";
  const sel = { strategies: list(opt.strategies, STRATS), states: list(opt.states, STATES), parties: list(opt.parties, PARTIES), diffs: list(opt.diffs, DIFFS), seeds: numList(opt.seeds).length ? numList(opt.seeds) : SEEDS };
  const replaysOnly = !!opt["replays-only"];
  const t0 = Date.now();
  (async () => {
    let results = [];
    if (!replaysOnly) {
      let tasks = buildMatrix(quarters, sel); if (opt.limit) tasks = tasks.slice(0, +opt.limit); if (opt.strategy) tasks = tasks.filter(t => t.strategy === opt.strategy);
      const n = Math.max(1, Math.min(jobs, tasks.length)), chunks = Array.from({ length: n }, () => []);
      tasks.forEach((t, i) => chunks[i % n].push(t));
      const parts = await Promise.all(chunks.map((tc, idx) => new Promise((res, rej) => {
        const w = new Worker(__filename, { workerData: { tasks: tc } });
        w.once("message", res); w.once("error", rej);
      })));
      results = parts.flat();
    }
    const replaySpecs = opt["skip-replays"] ? [] : loadReplays(quarters).map(r => ({ ...r, keepElections: true }));
    const replayRes = replaySpecs.map(r => ({ ...playCareer(r), label: r.label }));
    const agg = rows => {
      const n = rows.length || 1, sum = f => rows.reduce((a, x) => a + f(x), 0);
      return {
        careers: rows.length,
        races: sum(x => x.races), wins: sum(x => x.wins),
        winRate: +(sum(x => x.wins) / Math.max(1, sum(x => x.races))).toFixed(4),
        careersWithWin: +(sum(x => x.wins > 0) / n).toFixed(4),
        higherOfficeRate: +(sum(x => x.higherOffice) / n).toFixed(4),
        noProgressionRate: +(sum(x => x.noProgression) / n).toFixed(4),
        neverWonRate: +(sum(x => x.neverWon) / n).toFixed(4),
        stagnantRate: +(sum(x => x.stagnant) / n).toFixed(4),
        outAtEndRate: +(sum(x => x.outAtEnd) / n).toFixed(4),
        bankruptRate: +(sum(x => x.campaignBroke) / n).toFixed(4),
        missedFilingCareerRate: +(sum(x => x.missedFilings > 0) / n).toFixed(4),
        missedFilingsPerCareer: +(sum(x => x.missedFilings) / n).toFixed(2),
        avgMaxLossStreak: +(sum(x => x.maxLossStreak) / n).toFixed(2),
        fivePlusLossStreakRate: +(sum(x => x.maxLossStreak >= 5) / n).toFixed(4),
        avgFinalApproval: +(sum(x => x.finalAppr) / n).toFixed(1),
        avgMinApproval: +(sum(x => x.minAppr) / n).toFixed(1),
        avgLaws: +(sum(x => x.laws) / n).toFixed(2),
        avgBillsFiled: +(sum(x => x.billsFiled) / n).toFixed(2),
        crashes: sum(x => x.crashed ? 1 : 0), exceptions: sum(x => x.exceptions),
      };
    };
    const group = key => {
      const o = {};
      for (const k of [...new Set(results.map(x => x[key]))]) o[k] = agg(results.filter(x => x[key] === k));
      return o;
    };
    const summary = {
      meta: { when: new Date().toISOString(), durationSec: +((Date.now() - t0) / 1000).toFixed(1), commit: (() => { try { return cp.execSync("git rev-parse --short HEAD", { cwd: ROOT, encoding: "utf8" }).trim(); } catch (e) { return "unknown"; } })(), quarters, matrix: { strategies: sel.strategies, states: sel.states, parties: sel.parties, difficulties: sel.diffs, seeds: sel.seeds } },
      overall: agg(results),
      byStrategy: group("strategy"), byDifficulty: group("se"), byParty: group("pt"), byState: group("st"),
      byStrategyDifficulty: Object.fromEntries(sel.strategies.map(s => [s, Object.fromEntries(sel.diffs.map(d => [d, agg(results.filter(x => x.strategy === s && x.se === d))]))])),
      replays: replayRes,
    };
    fs.mkdirSync(path.dirname(path.resolve(ROOT, out)), { recursive: true });
    fs.writeFileSync(path.resolve(ROOT, out), JSON.stringify(summary, null, 1));
    console.log(`career simulations: ${results.length} careers x ${quarters}q + ${replayRes.length} replays in ${summary.meta.durationSec}s -> ${out}`);
    console.log("overall", JSON.stringify(summary.overall));
    for (const s of sel.strategies) if (summary.byStrategy[s]) console.log(s.padEnd(11), JSON.stringify(summary.byStrategy[s]));
    for (const d of sel.diffs) if (summary.byDifficulty[d]) console.log(("difficulty " + d).padEnd(11), JSON.stringify(summary.byDifficulty[d]));
    for (const r of replayRes) console.log("replay", r.label, `races=${r.races} wins=${r.wins} finalOff=${r.finalOff} minAppr=${r.minAppr} finalAppr=${r.finalAppr} laws=${r.laws} elections=${r.elections.map(e => `${e.yr}${e.office}${e.won ? "W" : "L"}`).join(" ")}`);
  })().catch(e => { console.error(e); process.exit(1); });
}
