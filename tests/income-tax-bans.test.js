"use strict";
// A constitution that bars a personal income tax stops the bill at analysis. Texts and links: docs/research/income-tax-bans.md
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const start = st => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:8,nm:"Dana Reyes",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;render=function(){}`); return g; };
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const BAN = { FL: "Article VII, Section 5(a)", NV: "Article 10, Section 1(9)", TX: "Article VIII, Section 24-a", TN: "Article II, Section 28" };
const NAME = { FL: "Florida", NV: "Nevada", TX: "Texas", TN: "Tennessee" };
for (const st of Object.keys(BAN)) test(`${NAME[st]}: an income tax is refused with the article named, and other taxes still work`, () => {
  const g = start(st);
  for (const t of ["Raise the income tax by 0.5 points.", "Raise the income tax by 1 point on incomes over $1,000,000."]) {
    const r = J(g, `parse(${JSON.stringify(t)},h0(),false)`);
    assert.equal(r.P.length, 0, t); assert.ok(r.bad[0].why.includes(BAN[st]) && r.bad[0].why.includes(NAME[st] + " Constitution"), JSON.stringify(r.bad));
  }
  const n = J(g, `(()=>{TTL="";TXT="Raise the income tax by 0.5 points.";DR=null;an();const n=G.bills.length;intro();return G.bills.length-n})()`);
  assert.equal(n, 0, "it cannot be filed");
  assert.equal(J(g, `parse("Raise the sales tax by 0.2 points.",h0(),false).P.length`), 1);
  assert.equal(J(g, `parse("Raise the income tax by 0.5 points.",h0(),true).P.length`), 1, "a federal income tax bill is not a state matter");
  const off = J(g, `(()=>{const P=parse("Spend $300 million on education.",h0(),false).P;return amendOpts(mkB("X",P,{id:0,p:"D"},h0(),1),P).filter(o=>o.kind=="offset").map(o=>o.id)})()`);
  assert.deepEqual(off, ["ofsal"], "the income tax is not offered as a way to pay for a bill");
  assert.deepEqual(J(g, `BL.concat().flatMap(c=>lawfulTax(h0(),c[4]=="F"?[]:c[3](h0()))).filter(p=>p.t=="tax"&&p.k=="inc"&&p.d>0)`), [], "nor written by other members");
  assert.deepEqual(J(g, `Object.values(ALT).flatMap(a=>a.filter(Boolean)).map(T=>alLawful(T,h0())).filter(T=>T.p(h0()).some(p=>p.t=="tax"&&p.k=="inc"&&p.d>0)||/raises the income tax/.test(T.x)).map(T=>T.t)`), [], "nor by a governor's agenda");
});
test("a state with no income tax but no ban read can still pass one, and an ordinary state is unchanged", () => {
  for (const st of ["AK", "NH", "SD", "WA", "WY", "OH"]) {
    const g = start(st), r = J(g, `parse("Raise the income tax by 0.5 points.",h0(),false)`);
    assert.equal(r.P.length, 1, st + JSON.stringify(r.bad));
    assert.ok(J(g, `amendOpts(mkB("X",[{t:"sp",k:"edu",d:200}],{id:0,p:"D"},h0(),1),[{t:"sp",k:"edu",d:200}]).some(o=>o.id=="ofinc")`), st + " may pay with the income tax");
  }
});
test("the list matches the research note: every state has its article, a quotation and a link", () => {
  const note = fs.readFileSync("docs/research/income-tax-bans.md", "utf8"), g = start("OH");
  assert.deepEqual(J(g, "Object.keys(NOINC).sort()"), ["FL", "NV", "TN", "TX"]);
  for (const st in BAN) { const row = note.split("\n").find(l => l.startsWith("| " + NAME[st])); assert.ok(row && /https:\/\//.test(row) && /".+"/.test(row), st); assert.equal(J(g, `NOINC.${st}[0]`), BAN[st]); }
});
test("a state's income tax ban binds its own laws, not a bill its member files in Congress", () => {
  for (const st of ["TX", "FL", "NV"]) {
    const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:4,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}`);
    const tax = lv => J(g, `(()=>{const no=new Set(BL.map(c=>c[0]).filter(t=>t!="Schools Investment Act")),b=genBill(h0(),-.4,{id:-1,p:"D"},no,no,"${lv}");return b.p.filter(p=>p.t=="tax").map(p=>p.k)})()`);
    assert.deepEqual(tax("F"), ["inc"], st + ": Congress raises the federal income tax");
    assert.deepEqual(tax("S"), ["sal"], st + ": the legislature uses the sales tax");
  }
});
