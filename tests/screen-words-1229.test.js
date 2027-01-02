"use strict";
// Words and layout rules added while the last weak screens were raised to 3 (docs/SCREEN-CHECKLIST.md, 2026-12-29).
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
const S = (g, s) => g.run(s), text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function game(x = {}) { const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st: "OH", pt: "D", sd: 7, nm: "Dana Whitfield", start: "office", age: 44, se: "safe", ...x })});G.intro=0;MN.on=0;G.mm=[]`); return g; }
function race(cash) { const g = game(); g.run(`for(let i=0;i<3;i++)tick(1);G.en=null;G.cash=${cash};G.cap=4`); assert.ok(g.run("!!G.camp&&inRace(G.camp)&&G.camp.ph==='prim'"), "a primary campaign is running"); return g; }
test("the midterm is named only in a midterm year", () => {
  const g = game(); const n = y => g.run(`tideNote("seat",G.n,${y})+tideNote("gov",{...G.n,un:12},${y})`);
  assert.doesNotMatch(n(2028), /midterm/); assert.match(n(2030), /midterm year like this one/);
});
test("each area on the trail shows what a visit is worth there, and the game moves by exactly that", () => {
  const g = race(500), h = g.run("rkTerrain(rkData())"), t = text(h);
  const pts = [...t.matchAll(/Visit (?:\+([\d.]+) points|(under 0\.1) points) brings reach to (\d+)%/g)]; assert.equal(pts.length, 3, t);
  assert.ok(new Set(pts.map(p => p[1])).size > 1, "areas with more voters are worth more");
  ["u", "s", "r"].forEach((k, i) => {
    // the whole visit (coverage, recognition and good will), made for real without a gaffe, and then undone: until 2027-01-01 the button counted the coverage alone and showed less than it gave
    const v = JSON.parse(g.run(`(()=>{const f=()=>shareOf(G.camp,{poll:1}).sh,t=saveText(),q=rnd,b=f();rnd=()=>.99;G.cap=4;appear("${k}");rnd=q;const c=f();loadText(t);return JSON.stringify([b,c])})()`));
    const real = Math.abs(v[1] - v[0]); assert.ok(Math.abs(real - +(pts[i][1] || 0)) < .1, `${k}: shown ${pts[i][1]}, real ${real}`);
  });
});
test("a field team nobody can pay for is named once with its price, not as three dead buttons", () => {
  const p = race(0), h = p.run("rkTerrain(rkData())"); assert.doesNotMatch(h, /class="pc-team/); assert.equal((text(h).match(/you need \$\d+k more/g) || []).length, 1);
  const r = race(900).run("rkTerrain(rkData())"); assert.equal((r.match(/class="pc-team/g) || []).length, 3); assert.doesNotMatch(r, /you need/);
});
test("older campaign layout: with no money it says to raise it, folds what money buys, and shows it open once there is money", () => {
  const low = race(0).run("elDesignC()"), hi = race(900).run("elDesignC()");
  assert.match(text(low), /First: raise money You have \$0\. Ads start at \$\d+k\./); assert.match(low, /<details class="el-fold el-money-fold">/);
  for (const w of ["Record ads", "Contrast ads", "Field organization", "Final push", "Town halls", "Debate preparation", "No-money moves"]) { assert.equal(low.split(`<b>${w}</b>`).length, 2, w + " is there once without money"); assert.equal(hi.split(`<b>${w}</b>`).length, 2, w + " is there once with money"); }
  assert.doesNotMatch(hi, /el-money-fold|First: raise money/); assert.doesNotMatch(low + hi, /\}<div class="el-ops-groups">|undefined|NaN/);
});
test("the bottom bar's next date is the player's own primary when it comes before the general election", () => {
  const g = race(0), c = JSON.parse(g.run("JSON.stringify(calendar().filter(e=>e.k==='prim'||e.k==='elect'))"));
  assert.equal(c[0].k, "prim"); assert.equal(c[0].q, g.run("(G.camp.yr-2027)*4+priQc(G.camp)")); assert.equal(c[0].t, g.run("G.camp.hop.D.length") > 1 ? "Your party’s primary" : "Your party names you its nominee");
  assert.ok(!JSON.parse(game().run("JSON.stringify(calendar())")).some(e => e.k === "prim"), "no campaign, no primary date");
});
test("nobody is called an ally, or said to trust you least, before there is a relationship", () => {
  const g = game(), h = r => g.run(`(()=>{const M=members("SH").filter(m=>!m.P);M.forEach(m=>{m.rel=0;m.rv=0;m.mem=[]});${r};return peopleHereProbe()})()`);
  g.run(`globalThis.peopleHereProbe=()=>{return [...String(officePeopleH()).matchAll(/strongest ally|most open to you so far|trusts you least|furthest from you so far/g)].map(x=>x[0]).join("|")}`);
  const cold = h(""); assert.match(cold, /most open to you so far/); assert.doesNotMatch(cold, /ally|least/);
  assert.match(h("M[3].rel=40;M[4].rel=-30"), /strongest ally.*trusts you least|trusts you least.*strongest ally/);
});
test("a poll that moved by itself is said to have moved, and a steady one is not", () => {
  const g = race(0); assert.match(g.run("rkStill({hist:[[1,50],[2,53.1]]})"), /moved 3\.1 points/); assert.equal(g.run("rkStill({hist:[[1,50],[2,50.4]]})"), "Little has moved since last quarter.");
});
test("a primary card nobody opened does not stand in front of election night", () => {
  const g = race(300); g.run(`moment("primwin"+G.camp.id,"You won the Democratic primary","x",[["The result:","60% to 40%."]]);moment("keepme","Another card","y",[["a","b"]])`);
  g.run("for(let i=0;i<8&&!G.en;i++)tick(1)"); assert.ok(g.run("!!G.en"), "election night came");
  const k = JSON.parse(g.run("JSON.stringify(G.mm.map(m=>m.k))")); assert.ok(k.includes("keepme")); assert.ok(!k.some(x => /^primwin/.test(x)), k.join());
});
