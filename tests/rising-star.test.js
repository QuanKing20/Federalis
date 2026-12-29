"use strict";
// People the player helped early come back when the player runs again: those who owe the player endorse, ambitious ones with a weak tie run against the player.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function setup(rel, amb) {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;
   const m=members(pch()).find(x=>!x.P&&x.p==="D");G.me.al=G.me.al||{};G.me.al.pr=[m.id];m.amb=${amb};m.chr=${amb >= .7 ? '"climber"' : '"keeper"'};m.mem=[];
   ${rel > 0 ? `remember(m,"help",${rel},"test",0)` : rel < 0 ? `remember(m,"slight",${rel},"test",0)` : ""};window.__m=m.id;`);
  return g;
}
test("a protégé who owes the player endorses the next run", () => {
  const g = setup(11, .3);
  const r = J(g, `(()=>{const C=buildContest("seat",NEXTY());const e0=cs(C,G.me).end;const m=risingStarEnter(C);return {id:m&&m.id,e0,e1:cs(C,G.me).end,log:C.log[0]&&C.log[0].t,rs:G.me.rs}})()`);
  assert.equal(r.id, g.run("window.__m")); assert.ok(r.e1 > r.e0, "the endorsement feeds the campaign model");
  assert.match(r.log, /whom you helped early in their career, endorses you/);
  assert.equal(J(g, `risingStarEnter(G.camp||buildContest("seat",NEXTY()))`), null, "once per person");
});
test("an ambitious protégé with a weak tie files for the same higher office, and only for a higher office", () => {
  const g = setup(1, .9);
  const seat = J(g, `(()=>{const C=buildContest("seat",NEXTY());risingStarEnter(C);return C.hop.D.some(m=>m.id==window.__m)})()`);
  assert.equal(seat, false, "nobody runs for the player's own seat");
  const g2 = setup(1, .9);
  const r = J(g2, `(()=>{const C=buildContest("gov",NEXTY());C.ph="prim";const m=risingStarEnter(C);return {id:m&&m.id,inHop:!!m&&C.hop.D.includes(m),log:C.log[0]&&C.log[0].t}})()`);
  assert.equal(r.id, g2.run("window.__m")); assert.ok(r.inHop);
  assert.match(r.log, /files for the same office/);
});
test("someone the player did not help, or a loyal protégé, never turns into a rival", () => {
  const g = setup(-3, .2);
  assert.equal(J(g, `(()=>{const C=buildContest("gov",NEXTY());C.ph="prim";risingStarEnter(C);return C.hop.D.some(m=>m.id==window.__m)})()`), false);
  const h = setup(11, .95);
  h.run(`who(window.__m).chr="loyalist"`);
  assert.equal(J(h, `(()=>{const C=buildContest("gov",NEXTY());C.ph="prim";const m=risingStarEnter(C);return !!m&&C.hop.D.includes(m)})()`), false, "a loyal protégé endorses, not runs");
});
test("bill requests are worded in more than one way, and a first missed platform year with other bills filed is not a desk card", () => {
  const fs = require("fs"), path = require("path"), src = fs.readFileSync(path.join(__dirname, "..", "desktop-preview", "src", "office.js"), "utf8");
  assert.match(src, /wants your vote on “\$\{b\.t\}”/); assert.match(src, /is short of votes on/);
  const w = fs.readFileSync(path.join(__dirname, "..", "desktop-preview", "src", "world.js"), "utf8");
  assert.match(w, /if\(run<2&&did\)return;/); // `did` counts this year's bills or requests (platformActions, tests/annual-platform.test.js)
});
test("the ending recalls what the player did and says it on the desk", () => {
  const g = setup(11, .3);
  g.run(`rsNote(window.__m,"you stood with me on my first bill")`);
  const r = J(g, `(()=>{const C=buildContest("seat",NEXTY());const m=risingStarEnter(C);const it=G.inbox.find(i=>/^rs/.test(i.key));return {t:it&&it.t,b:it&&it.body,opts:it&&it.opts.map(o=>o.id)}})()`);
  assert.match(r.t, /backs your campaign/); assert.match(r.b, /“You stood with me on my first bill\. [^”]+”/);
  assert.deepEqual(r.opts, ["go", "ok"]);
  const h = setup(1, .9);
  h.run(`rsNote(window.__m,"you told me to wait my turn")`);
  const q = J(h, `(()=>{const C=buildContest("gov",NEXTY());C.ph="prim";risingStarEnter(C);const it=G.inbox.find(i=>/^rs/.test(i.key));return it&&it.body})()`);
  assert.match(q, /“You told me to wait my turn\. (It is my turn now|I learned how this works from you|I am not waiting any longer)\.”/);
});
test("someone the player let down declines to endorse the next run and says why", () => {
  const g = setup(-6, .3);
  g.run(`rsNote(window.__m,"you told me to wait my turn")`);
  const r = J(g, `(()=>{const C=buildContest("seat",NEXTY());const e0=cs(C,G.me).end;const m=risingStarEnter(C);const it=G.inbox.find(i=>/^rs/.test(i.key));return {id:m&&m.id,e0,e1:cs(C,G.me).end,t:it&&it.t,b:it&&it.body}})()`);
  assert.equal(r.id, g.run("window.__m")); assert.ok(r.e1 < r.e0, "the lost endorsement costs the campaign");
  assert.match(r.t, /will not back you/); assert.match(r.b, /“You told me to wait my turn\. [^”]+”/);
});
test("after the ending: an ally comes back for a favor, and a rival is followed through the race", () => {
  const g = setup(11, .3);
  const f = J(g, `(()=>{const id=window.__m;G.me.rs=G.me.rs||{};G.me.rs[id]={out:"ally",q:G.n.q-6,yr:2028};rsTick();const it=G.inbox.find(i=>i.sub=="rsfav");return it&&{id:it.id,t:it.t,opts:it.opts.map(o=>o.id)}})()`);
  assert.match(f.t, /keep a promise/); assert.deepEqual(f.opts, ["yes", "no"]);
  const before = J(g, "[G.cap,relOf(who(window.__m))]");
  g.run(`G.cap=2;inboxAct(${f.id},"yes")`);
  const after = J(g, "[G.cap,relOf(who(window.__m)),G.inbox.find(i=>i.sub=='rsfav').st]");
  assert.equal(after[0], 1); assert.ok(after[1] > before[1]); assert.equal(after[2], "done");
  assert.equal(J(g, `(()=>{rsTick();return G.inbox.filter(i=>i.sub=="rsfav").length})()`), 1, "asked once");
  const h = setup(1, .9);
  const r = J(h, `(()=>{const id=window.__m;G.me.rs=G.me.rs||{};G.me.rs[id]={out:"rival",q:G.n.q,yr:2026};rsTick();const it=G.inbox.find(i=>/^rsr/.test(i.key));return it&&it.t})()`);
  assert.match(r, /took the seat/);
});
test("the mentor invitation does not pick retired people", () => {
  const fs = require("fs"), path = require("path"), a = fs.readFileSync(path.join(__dirname, "..", "desktop-preview", "src", "alliance.js"), "utf8");
  assert.match(a, /!\/\^retired\/\.test\(m\.job\|\|""\)/);
  const g = setup(11, .3);
  g.run(`who(window.__m).job="retired teacher"`);
  const it = J(g, `(()=>{const C=buildContest("seat",NEXTY());G.me.rs={};risingStarEnter(C);const i=G.inbox.find(x=>/^rs/.test(x.key));return i&&i.body})()`);
  assert.doesNotMatch(it, /retired/);
});
