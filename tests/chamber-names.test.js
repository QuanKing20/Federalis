"use strict";
// The lower house carries its state's real name. Source: docs/research/legislative-procedure.md, "Names of the lower house".
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const REAL = { CA: "State Assembly", NV: "State Assembly", NY: "State Assembly", WI: "State Assembly", NJ: "General Assembly", MD: "House of Delegates", VA: "House of Delegates", WV: "House of Delegates", NE: "Legislature" };
test("eight states and Nebraska have their own name for the chamber; the other forty-one have a State House", () => {
  const g = newGame("WI", "D", 5), all = JSON.parse(g.run("JSON.stringify(Object.keys(G.S).map(k=>[k,loHouse(k),loMember(k)]))")); assert.equal(all.length, 50);
  for (const [k, n] of all) assert.equal(n, REAL[k] || "State House", k);
  assert.deepEqual(all.filter(x => x[2] === "Delegate").map(x => x[0]).sort(), ["MD", "VA", "WV"]);
});
test("a career in Wisconsin or Virginia uses the name everywhere it speaks of the chamber", () => {
  for (const [st, n, m] of [["WI", "State Assembly", "State Representative"], ["VA", "House of Delegates", "Delegate"]]) { const g = newGame(st, "D", 5);
    assert.equal(g.run("CHN.SH"), n); assert.equal(g.run("OFFN()"), m); assert.match(g.run("G.news.map(x=>x.b).join(' ')"), new RegExp(n));
    for (const f of ["rOffice", "rLeg", "rPeople"]) if (g.run(`typeof ${f}=="function"`)) assert.doesNotMatch(String(g.run(`try{${f}()}catch(e){""}`)), /State House/, st + " " + f); }
  assert.equal(newGame("OH", "D", 5).run("CHN.SH"), "State House");
});
test("a new career opens with a first in line for the governor", () => {
  const g = newGame("OH", "D", 5); assert.ok(g.run("!!ltOf()")); assert.equal(g.run("ltOf().p"), g.run("G.gov.p"));
});
test("on the first day no committee chair or ranking member shares a surname with a floor leader or with another of them", () => {
  for (const [st, sd] of [["OH", 5], ["WI", 4], ["PA", 1], ["MI", 2]]) { const g = newGame(st, "D", sd);
    for (const ch of ["SH", "SS"]) { const n = JSON.parse(g.run(`JSON.stringify([...new Set([G.ld.${ch}.lead,G.ld.${ch}.min,...G.cm.${ch}.flatMap(c=>[c.chair,c.rank])])].map(i=>surOf(who(i))))`));
      assert.ok(n.length > 8); assert.equal(new Set(n).size, n.length, st + sd + ch + " " + n); } }
});
