"use strict";
// A bill too small to move statewide numbers says so; no analysis ever prints a signed zero.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const html = (txt) => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  g.run(`TXT=${JSON.stringify(txt)};dfSplit&&dfSplit();tab="Draft";an()`);
  return { draft: g.run(`typeof cpDraftH=="function"?cpDraftH():""`), impact: g.run(`DR&&DR.A&&DR.B&&typeof impactH=="function"?impactH(DR):""`) };
};
const ZERO = /[−+-]0\.0k?(?![0-9])|>0\.0%|[−+-]0\.0%/;
test("a $10 million school grant says it is too small to move statewide numbers, with a per-resident figure", () => {
  const h = html("Title: School Grant\nGrant $10 million to schools over 3 years.");
  assert.ok(h.draft.length > 100, "analysis drew");
  assert.match(h.draft, /Too small to move statewide numbers/);
  assert.match(h.draft, /per resident a year/);
  assert.match(h.draft, /No visible change/);
  assert.doesNotMatch(h.draft, ZERO);
  assert.doesNotMatch(h.impact, /Better off|Worse off|Too small/, "said once, in the summary");
  assert.doesNotMatch(h.impact, ZERO);
  assert.doesNotMatch(h.impact, /Uncertainty:/);
});
test("a large bill still shows the household bars and real figures", () => {
  const h = html("Title: Wage Act\nRaise the minimum wage by $4.\nSpend $2 billion on education.");
  assert.doesNotMatch(h.draft, /Too small to move statewide numbers/);
  assert.match(h.draft, /disposable income/);
  assert.doesNotMatch(h.draft, /[−+-]0\.0k?(?![0-9])/);
});
