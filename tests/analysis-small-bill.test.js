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
test("a group is named as better or worse off only with a figure that shows it", () => {
  const g = load(); g.run('newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0');
  const reach = t => { g.run(`TXT=${JSON.stringify(t)};dfSplit&&dfSplit();tab="Draft";an()`); return JSON.parse(g.run(`JSON.stringify({r:dfReach(DR),h:impactH(DR,dfReach(DR)),rev:rev(DR.B)/rev(DR.A)-1,pov:DR.B.pov-DR.A.pov,low:DR.B.ec.hh.map((z,c)=>(z.disp/DR.A.ec.hh[c].disp-1)*100)})`)); };
  let named = 0, shrank = 0;
  for (const t of ["Title: Spending\nSpend $1.7 billion on education.", "Title: Wage\nRaise the minimum wage by $6.", "Title: Cut\nCut income taxes by 1 point.", "Title: Rise\nRaise sales tax by 1 point."]) {
    const x = reach(t), tx = x.r.find(z => z[0] === "Taxpayers"), poor = x.r.find(z => z[0] === "Poor households"), up = x.low.filter(v => +v.toFixed(1) > 0).length, dn = x.low.filter(v => +v.toFixed(1) < 0).length;
    for (const [n, , why] of x.r) { named++; assert.match(why, /\d/, n + " has its figure"); assert.ok(x.h.includes(why), n + "’s figure is printed"); assert.doesNotMatch(why, /[+−-]0(\.0)?(%| points)/, why); }
    if (/^Title: (Spending|Wage)/.test(t)) { if (x.rev < -.0005) shrank++; assert.equal(tx, undefined, "no tax changes in: " + t); }
    if (tx) assert.ok(tx[1] > 0 ? up > 0 && !dn : dn > 0 && !up, "take-home pay agrees");
    if (poor) assert.ok(poor[1] * x.pov < 0);
  }
  assert.ok(named >= 3, "groups named: " + named); assert.ok(shrank >= 1, "revenue shrank under a bill that changes no tax");
  const back = reach("Title: Cut\nCut income taxes by 1 point."); assert.equal(back.r.find(z => z[0] === "Taxpayers"), undefined, "a cut that leaves take-home pay lower helps no taxpayer");
  const cut = reach("Title: Cut\nCut sales tax by 1 point.").r.find(z => z[0] === "Taxpayers"); assert.ok(cut && cut[1] > 0, "a real tax cut still names taxpayers");
});
