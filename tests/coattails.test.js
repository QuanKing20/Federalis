"use strict";
// Congress follows the vote for President (docs/research/coattails.md), and a President's last election says it is the last.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const res = d => `{st:Object.fromEntries(Object.keys(G.S).map(k=>[k,{V:{D:${d},R:${1 - d}}}]))}`;
test("each point of the presidential vote moves Congress by about a third of a point, both ways, inside the limit", () => {
  const g = newGame("OH", "D", 5); g.run("render=function(){};G.n.mood=0;G.n.u=4");
  assert.ok(Math.abs(J(g, `coatOf(${res(.6)})`) - 3.4) < .01); assert.ok(Math.abs(J(g, `coatOf(${res(.45)})`) + 1.7) < .01); assert.equal(J(g, "coatOf(null)"), 0);
  const r0 = g.run("R"), b = J(g, 'congTide("USH",2032)'), u = J(g, 'congTide("USH",2032,3.4)'), d = J(g, 'congTide("USH",2032,-3.4)'); assert.ok(u > b + 1.5 && d < b - 1.5, [d, b, u].join()); assert.ok(Math.abs(u) <= 5 && Math.abs(d) <= 5); assert.equal(J(g, 'congTide("SH",2032,3.4)'), 0); assert.equal(g.run("R"), r0);
});
// The same careers are played twice up to the same election night, with the presidential vote well ahead for one party and then for the other.
// (Until 12-30 this compared different years of six careers: chance alone moves such an average by several seats, more than the effect it looked for.)
test("the same election night gives a party more House seats when its nominee for President runs well ahead", () => {
  const night = (st, sd, c) => { const g = newGame(st, "D", sd); g.run("render=function(){}"); for (let q = 0; q < 8; q++) { if (q === 6) g.run(`globalThis.tide0=congTide;congTide=(ch,yr,k=0)=>tide0(ch,yr,k?${c}:0)`); g.run("G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)"); } return J(g, 'G.USH.filter(m=>m.p==="D").length'); };
  const d = [["PA", 700], ["OH", 701], ["GA", 702], ["TX", 703], ["CA", 704], ["NC", 705]].map(([st, sd]) => night(st, sd, 3.4) - night(st, sd, -3.4));
  assert.ok(d.every(x => x > 0), "House seats gained: " + d.join()); const m = d.reduce((a, b) => a + b, 0) / d.length; assert.ok(m > 8, "on average " + m);
});
test("a second win is told as the last one, and a far-ahead President is not called in danger", () => {
  const g = newGame("PA", "D", 11); g.run('render=function(){};MN.on=0;for(let i=0;i<12;i++){G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)}G.off=2;syncSeat();setExec("pres",G.me)');
  assert.match(g.run('consq({k:"pres",seat:G.me,yr:2032,nom:{}},{winner:G.me})'), /cannot run for President again/); assert.match(g.run('consq({k:"pres",seat:null,yr:2032,nom:{}},{winner:G.me})'), /You won the presidency/);
  for (let i = 0; i < 6; i++) g.run("G.inbox=[];G.mm=[];if(G.en)enClose();tick(1)"); assert.ok(J(g, "!!G.camp&&G.camp.yr===2032"));
  const w = lab => J(g, `(()=>{const o=seasonStand,ph=G.camp.ph,nm=G.camp.nom.R;G.camp.ph="gen";const op={id:91234,nm:"Pat Rival",p:"R"};G.camp.nom.R=op;G.camp.nom.D=G.me;G.camp.cs[91234]={nid:99,fav:0};seasonStand=()=>({g:9,lab:"${lab}"});const d=dangerWatch(G.camp);seasonStand=o;G.camp.nom.R=nm;G.camp.ph=ph;return d&&d.rows.filter(r=>/Pat Rival/.test(r.t)).map(r=>[r.lv,r.t])})()`);
  assert.deepEqual(w("ahead"), [[1, "Pat Rival is well known (99%), but you are ahead."]]); assert.deepEqual(w("close"), [[2, "Pat Rival is a strong challenger: 99% know the name."]]);
});
test("the notes give the sources", () => { const t = fs.readFileSync("docs/research/coattails.md", "utf8"); for (const u of ["brookings.edu", "presidency.ucsb.edu", "2026-12-30", "0.34"]) assert.ok(t.includes(u), u); });
