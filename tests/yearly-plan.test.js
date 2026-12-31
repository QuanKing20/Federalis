"use strict";
// The plan for a year out of office: each job does what its card says it adds up to (OOW, ooYear in stories.js; docs/research/comebacks.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
function out(sd = 1) { // a former State House member with the yearly card open and nothing else on the calendar
  const g = load();
  g.run(`MN.on=0;startFresh();newGame({st:"GA",pt:"D",sd:${sd},nm:"Gina Hart",start:"office",age:42,se:"comp"});G.intro=0;G.me.pet={seat:9e6};for(let i=0;i<9&&G.off===0;i++){G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)}for(let i=0;i<2;i++){G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)}G.mm=[];if(G.en)enClose();var S=()=>sxOpen().find(x=>x.k=="out");var ST0=()=>({nid:pwNid(),org:oo().org,al:ooStand().al,cash:G.cash})`);
  if (g.run("G.off") !== -1 && sd < 40) return out(sd + 1); // this member won again: take the next career that lost its seat
  assert.equal(g.run("G.off"), -1, "the career is out of office"); assert.equal(g.run("S().loud"), 1, "the yearly card is open");
  return g;
}
const J = (g, x) => JSON.parse(g.run(`JSON.stringify(${x})`));
// four quarters of the job alone, without the rest of the world
const year = (g, id) => { g.run(`G.sx.st.forEach(x=>{if(x.k!="out")x.open=0});for(let i=0;i<4;i++){G.n.q++;ooTick();G.cap=4;S().plan="${id}";S().used={};sxRng(()=>STY.out.act(S(),"${id}"))}`); return J(g, "ST0()"); };
test("a former member can choose every job, home work included", () => {
  const g = out(), ids = J(g, "sxAskOf(S()).opts.filter(o=>!o.lock).map(o=>o.id)");
  for (const k of ["door", "meet", "fund", "party", "camp", "paper"]) assert.ok(ids.includes(k), k);
});
test("work under a plan counts in full every quarter; the same job done twice without one still pays less", () => {
  const g = out(); assert.equal(g.run('S().plan="paper";ooRec("paper");G.n.q++;ooRec("paper")'), 1);
  const h = out(); assert.equal(h.run('delete S().plan;ooRec("paper");G.n.q++;ooRec("paper")'), .45);
});
test("the yearly figure on each card is what a year of the job brings", () => {
  for (const k of ["paper", "door", "meet", "party"]) {
    const g = out(), f = J(g, `ooYear("${k}")`), r = year(g, k);
    assert.ok(Math.abs(r.nid - f.nid) <= 2.5, `${k} recognition ${r.nid} against ${f.nid}`); assert.ok(Math.abs(r.org - f.org) <= 1, `${k} volunteers ${r.org} against ${f.org}`);
    assert.ok(k === "party" ? f.org > f.o0 + 5 : f.nid > f.n0 * .98 ** 4 + 3 /* against a year of doing nothing: a district slowly forgets its former member (docs/research/incumbents.md) */, k + " promises something worth a year");
  }
});
test("helping colleagues' races for a year earns people who would endorse; before, it earned none", () => {
  const g = out(), a = J(g, "ST0()"); assert.ok(year(g, "camp").al >= a.al + 3); assert.ok(g.run("ooEndorse()") >= .6);
});
test("each job leads in something different", () => {
  const R = {}; for (const k of ["paper", "party", "camp", "fund", "meet"]) { const g = out(); g.run("globalThis.G0=Object.values(G.grp).map(x=>x.rel)"); R[k] = { ...year(g, k), grp: g.run("Math.max(...Object.values(G.grp).map((x,i)=>x.rel-G0[i]))") }; }
  const best = f => Object.keys(R).sort((a, b) => R[b][f] - R[a][f])[0];
  assert.deepEqual({ nid: best("nid"), org: best("org"), al: best("al"), cash: best("cash"), grp: best("grp") }, { nid: "paper", org: "party", al: "camp", cash: "fund", grp: "meet" });
});
test("the card says what a year adds up to, and drawing it changes nothing", () => {
  const g = out(), b = g.run("saveText()"), t = g.run('["paper","door","meet","fund","party","camp"].map(k=>ooYearSay(k)).join("\\n")');
  assert.equal(t.split("\n").length, 6); for (const l of t.split("\n")) { assert.match(l, /^After a full year: /); assert.doesNotMatch(l, /undefined|NaN|\bnull\b/); }
  assert.match(g.run("sxAskOf(S()).body"), /No plan wins a seat by itself/);
  assert.equal(g.run("saveText()"), b);
});
test("the house-meetings card names the groups a year of meetings really reaches", () => {
  const groups = `Object.keys(G.grp).filter((k,i)=>G.grp[k].rel>G0[i]).map(k=>GNAME(k).replace(/^The /,""))`;
  for (const pl of ["[]", '["edu","hlt"]', '["env"]']) {
    const g = out(); g.run(`G.plat=${pl};globalThis.G0=Object.values(G.grp).map(x=>x.rel)`); const t = g.run('ooYearSay("meet")');
    // the meetings alone, so nothing else moves a group
    g.run('for(let i=0;i<4;i++){G.n.q++;G.cap=4;S().used={};sxRng(()=>STY.out.act(S(),"meet"))}'); const won = J(g, groups);
    if (pl === '["env"]') { assert.deepEqual(won, []); assert.match(t, /No interest group follows/); }
    else { assert.equal(won.length, pl === "[]" ? 1 : 2, pl); for (const n of won) assert.ok(t.includes(n), `${n} in: ${t}`); }
  }
});
