"use strict";
// Budgets follow the real calendar (docs/research/federal-budget.md, "The calendar").
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const run = (st, off) => { const g = newGame(st, "D", 9); g.run(`render=function(){};G.off=${off};syncSeat();setExec("${off === 2 ? "pres" : "gov"}",G.me)`); const o = [];
  for (let i = 0; i < 7; i++) { g.run("G.mm=[];if(G.en)enClose();tick(1)"); o.push(J(g, "[G.n.q,G.ex.bud.l,G.ex.bud.fy,G.ex.bud.st,(G.inbox.find(i=>i.sub==='bud'&&i.q===G.n.q)||{}).body||'']")); } return o; };
test("a governor's budget opens in January for the year that starts in the summer, and is settled by then", () => {
  const o = run("OH", 1), open = o.filter(x => x[4]); assert.ok(open.length >= 1); assert.ok(open.every(x => x[0] % 4 === 0), "January");
  const a = open[0]; assert.equal(a[2], 2027 + a[0] / 4 + 1); assert.match(a[4], /starts on July 1/); const jul = o.find(x => x[0] === a[0] + 2); assert.equal(jul[3], "done", "settled by July"); assert.equal(jul[2], a[2]);
  assert.match(run("TX", 1).find(x => x[4])[4], /starts on September 1/);
});
test("the federal spending bills open in the summer before October 1", () => {
  const open = run("OH", 2).filter(x => x[4]); assert.ok(open.length >= 1 && open.every(x => x[0] % 4 === 2)); assert.match(open[0][4], new RegExp(`spending year ${open[0][2]} starts on October 1`)); assert.doesNotMatch(open[0][4], /budget is due/);
});
test("the notes give the sources", () => { const t = fs.readFileSync("docs/research/federal-budget.md", "utf8"); for (const u of ["uscode/text/31/1105", "NASBO_2021", "2026-12-30"]) assert.ok(t.includes(u), u); });
test("a chamber held by the other party is said to be against you over party, not local politics", () => {
  for (const [st, sd] of [["OH", 80], ["FL", 80]]) { const g = newGame(st, "D", sd); g.run('render=function(){};G.off=1;syncSeat();setExec("gov",G.me);while(G.n.q%4)G.n.q++;G.ex.bd={};G.ex.bud={};bOpen()');
    const L = J(g, 'Object.entries(bTally().ch).filter(([c,x])=>!x.ok&&G.ld[c].maj!=="D").map(([c])=>bWhy(c))'); assert.ok(L.length, st); assert.ok(L.every(w => w && w.key === "Party"), st + " " + JSON.stringify(L)); }
});

test("a budget that an older career left open gets its result before the new one is opened", () => {
  const { newGame } = require("./desktop-hourly-harness.js"), g = newGame("OH", "D", 12);
  g.run('render=function(){};startFresh();newGame({st:"OH",pt:"D",sd:12,nm:"Dana W",age:44,start:"office"});G.intro=0;setExec("gov",G.me,"defeated");G.me.tm=1;G.off=1;syncSeat();G.n.q=8;G.ex.bd={};G.ex.bud={l:"S",fy:2029,req:Object.fromEntries(BAREA.map(k=>[k,2])),st:"draft",rd:0,tally:null,dem:[]};G.inbox=[];post("exec",{key:"bud2029",sub:"bud",tab:"Executive",t:"Budget season: FY2029",body:"x",opts:[{id:"go",l:"Open"}]});bOpen()');
  assert.equal(g.run("G.ex.bud.fy+G.ex.bud.st"), "2030draft");
  assert.match(g.run('G.inbox.find(i=>i.key=="bud2029").res'), /budget|passed/i, "the old card says how it ended"); assert.equal(g.run('G.inbox.find(i=>i.key=="bud2029").st'), "done"); assert.equal(g.run('G.inbox.find(i=>i.key=="bud2030").st'), "open");
  g.run("bOpen()"); assert.equal(g.run("G.ex.bud.fy"), 2030);
});
