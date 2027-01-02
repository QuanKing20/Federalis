"use strict";
// A sitting member is never marked down as less experienced than a challenger (docs/research/incumbents.md): about 65% win again in an even seat.
const test = require("node:test");
const assert = require("node:assert/strict");
const { Bot } = require("../tools/qa/play/bot");
const { STRATEGIES } = require("../tools/qa/play/strategies");
const load = require("../tools/qa/play/preview-load").previewLoader();

test("the short-record penalty is for newcomers, not for the holder of the seat", () => {
  const b = new Bot({ st: "OH", pt: "D", sd: 41, start: "office", se: "comp" }, { load });
  const exp = (seat, k) => b.g.run(`(()=>{const C=buildContest("seat",NEXTY());C.k="${k}";C.nom.D=G.me;C.nom.R=C.hop.R[0];C.seat=${seat};const p=termsOf(C).x.P.find(p=>p[0]==="Experience");return p?p[1]:0})()`);
  assert.equal(exp("G.me", "seat"), 0, "defending a seat after a few months costs nothing");
  assert.ok(exp("null", "seat") < -1.5, "a newcomer to an open seat is still marked down");
  assert.ok(exp("G.me", "pres") < -3, "the national race keeps its own rule");
  b.g.run("G.yrs=10");
  assert.ok(Math.abs(exp("G.me", "seat") - 1) < 1e-9, "ten years of service still add a point");
});

test("an active first-term member of an even district usually wins again, but not always", { timeout: 400000 }, () => {
  const S = [["OH", "D"], ["TX", "R"], ["KY", "R"], ["VT", "D"], ["MI", "R"], ["PA", "D"], ["GA", "R"], ["CO", "D"], ["IA", "R"], ["WA", "D"]], s = STRATEGIES.statesman;
  let won = 0, n = 0;
  for (let k = 0; k < 40; k++) {
    const [st, pt] = S[k % 10], b = new Bot({ st, pt, sd: 500 + k, start: "office", se: "comp" }, { load });
    if (s.setup) s.setup(b);
    for (let i = 0; i < 8 && !b.m.elections.length; i++) { s.quarter(b, i); b.tick(); }
    if (b.m.elections.length) { n++; won += b.m.elections[0].won ? 1 : 0; }
  }
  assert.equal(n, 40);
  // 48 of 80 (60%) measured 2026-12-30; 20 careers alone swing by about 2 either way, so 40 are read
  assert.ok(won >= 20 && won <= 34, `won ${won} of 40`);
});
