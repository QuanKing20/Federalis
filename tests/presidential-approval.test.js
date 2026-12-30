"use strict";
// A President's approval starts with goodwill and rallies in a crisis (docs/research/presidential-approval.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
function game(sd = 5) { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};for(let i=0;i<8;i++){G.en=null;tick(1)}G.inbox=[];G.mm=[];G.pub=[]`); return g; }
const PUBW = "G.pub.filter(p=>p.k==='honey').length";
const swear = 'G.off=2;syncSeat();setExec("pres",G.me)';
test("a new President starts with goodwill that is mostly gone in a year and a half; a governor gets none, nor does a second term", () => {
  const g = game(); assert.equal(g.run("appr()"), 50); g.run(swear); assert.equal(g.run(PUBW), 1); g.run(swear); assert.equal(g.run(PUBW), 1, "only once");
  g.run("G.n.q+=6"); assert.ok(g.run("wt(G.pub.find(p=>p.k==='honey'))") <= g.run("G.pub.find(p=>p.k==='honey').w") / 4 + .01);
  const h = game(); h.run('G.off=1;syncSeat();setExec("gov",G.me)'); assert.equal(h.run("appr()"), 50);
});
test("a crisis abroad brings the country together for a while", () => {
  const g = game(); g.run(swear + ";G.pub=[];STY.frc.mk()"); const a = g.run("G.pub.find(p=>p.k==='rally').w"); assert.ok(a >= .3 && a <= 1.2, String(a)); g.run("G.n.q+=8"); assert.ok(g.run("wt(G.pub.find(p=>p.k==='rally'))") < a / 10);
});
test("a stalled budget costs a President less than a governor, because a President's news is multiplied later", () => {
  const stall = off => { const g = game(); g.run(`G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me);G.pub=[];G.ex.bd={};G.n.q=${off === 2 ? 12 : 14};G.ld[lowerOf(${off === 2 ? '"F"' : '"S"'})].maj=G.me.p;G.ex.bud={l:${off === 2 ? '"F"' : '"S"'},fy:${off === 2 ? 2030 : 2031},st:"talks",rd:0,dem:[],req:Object.fromEntries(BAREA.map(k=>[k,-3]))};members("${off === 2 ? "USH" : "SH"}").forEach(m=>{if(!m.P){m.rel=-95;m.cat=null}});bTally=()=>({ok:false,ch:{},hold:[]});bAuto()`); return g.run('G.pub.find(p=>p.k==="budget").w'); };
  const x = game().run("PRESW"); assert.equal(stall(2), +(-0.15 * x).toFixed(2), "a small weight, then multiplied once like all of a President's news (PRESW, office.js)"); assert.equal(stall(1), -0.6);
});
test("waiting out a crisis costs .4 for each unit of severity, and the note says the size is fitted", () => {
  const g = game(); g.run(swear + ";G.pub=[]"); g.run('var S={d:{sev:1}};frFx(S,"wait")'); assert.equal(g.run('G.pub.find(p=>p.k==="foreign").w'), +(-0.4 * g.run("PRESW")).toFixed(2));
  assert.match(require("node:fs").readFileSync(require("node:path").join(__dirname, "../docs/research/presidential-approval.md"), "utf8"), /fitted to that win rate/);
});
