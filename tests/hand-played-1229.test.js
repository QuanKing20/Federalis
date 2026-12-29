"use strict";
// Faults found while playing one career by hand from creation (docs/screens/play-notes-1229.md, 2026-12-29).
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader(), text = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function game(x = {}) { const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st: "WI", pt: "R", sd: 41, nm: "Rafael Ortega", start: "office", age: 40, se: "comp", ...x })});G.intro=0;MN.on=0;G.mm=[]`); return g; }
const FILE = `globalThis.bl=mkB("School Repair Act",parse("Grant $10 million to schools over 3 years.",h0()).P,{id:0,p:G.me.p},h0(),G.bid++);fileBill(bl,"SH",false)`;
test("a change on the quarter report is the difference between the two figures beside it", () => {
  const g = game(), h = text(g.run(`QREP={g:G,rows:[{lab:"Office budget",a:7.76,b:11.18,f:"omny"}],own:[],ev:[],also:[],came:[],desk:0,title:"Q2 2027"};qrepH()`));
  const m = h.match(/\$(\d+)k [▲▼] [+−]\$(\d+)k ?was \$(\d+)k/); assert.ok(m, h); assert.equal(+m[1] - +m[3], +m[2]);
});
test("the groups on a bill's page add up to the whole chamber", () => {
  const g = game(); g.run(FILE + `;bl.st="calendar"`); const n = JSON.parse(g.run(`JSON.stringify([coalOf(bl).reduce((a,x)=>a+x.y+x.u+x.n,0),members("SH").filter(m=>!m.P).length])`));
  assert.ok(n[1] > 50); assert.equal(n[0], n[1]); assert.match(g.run("coalH(bl)"), /Freedom Caucus/);
});
test("a pledge to a group is a promise to that group, not to the player", () => {
  const g = game(); g.run(FILE + `;mkDeal({k:"pledge",by:"me",mid:0,bill:bl.id,side:1,grp:GROUPS[0][0],t:"support "+bl.t+" (pledge to the "+GNAME(GROUPS[0][0])+")"})`);
  const h = text(g.run("G.foc=bl.id;campaign(bl)")), nm = g.run("GNAME(GROUPS[0][0])"); assert.ok(h.includes(`You promised the ${nm.replace(/^the /i, "")}: support`), h.slice(0, 600)); assert.doesNotMatch(h, /You promised Rafael/);
});
test("a member who agreed to a vote is not pressed for by name again: the next step names the leader", () => {
  const g = game(); g.run(FILE + `;bl.st="calendar";bl.sched=0`);
  const nm = g.run(`who(G.ld.SH.lead).nm`), h = q => text(g.run(q + ";JSON.stringify(pathOf(bl))"));
  assert.ok(h("bl.att=0;bl.pq=undefined;bl.pressed=0").includes(`Talk to ${nm} and ask for a vote`)); assert.ok(h("bl.att=.6").includes(`${nm} knows you want a vote`));
});
test("hiring is not the bright button when the budget cannot carry another salary", () => {
  const g = game(), h = () => g.run(`(dkPowers().filter(p=>/Hire/.test(p.t||p.l||""))).map(dkPowerBtn).join("")`);
  g.run("G.stf=0"); assert.match(h(), /class=""/); g.run("G.stf=1"); assert.match(h(), /class="s"/); assert.match(h(), /would pass the \$30k/);
});
test("leaving the witnesses to the staff is not told as nobody chosen", () => {
  const g = game(); g.run(FILE + `;bl.hd=G.n.q+1;bl.hn=0`); const h = () => g.run("String(statusOf(bl))"); assert.match(h(), /0 of 3 witnesses/); g.run("bl.wst=1"); assert.match(h(), /staff will choose/);
});
test("a step already told at the top of a story card is not told again under it", () => {
  const g = game(), s = `{act:[{q:0,t:"Call the office",r:"They promised nothing."}],log:[{y:1,t:"You: Call the office — They promised nothing."}]}`;
  assert.equal(g.run(`G.n.q=1;chxEarlierH(${s})`), ""); assert.match(g.run(`chxEarlierH({...${s},log:[{t:"The agency answered."}]})`), /Earlier/);
});
test("a lunch says somebody sits on the committee that has your bill only while that is so", () => {
  const g = game(); g.run(FILE + `;globalThis.cc=cmte("SH",bl.cm);globalThis.on1=who(cc.mem.find(i=>i));globalThis.off1=members("SH").find(m=>!m.P&&!cc.mem.includes(m.id))`);
  assert.match(g.run("dlLunch(on1)"), /has your bill/); assert.doesNotMatch(g.run("dlLunch(off1)"), /has your bill/); g.run(`bl.ch="SS"`); assert.doesNotMatch(g.run("dlLunch(on1)"), /has your bill/);
});
test("a bill that reaches the other chamber asks once who carries it, and says what each candidate brings", () => {
  const g = game(); g.run(FILE + `;bl.pass={SH:1};bl.ch="SS";bl.st="committee";bl.rc=[];carryPick(bl,"SS");fbTick()`);
  const L = JSON.parse(g.run(`JSON.stringify(G.inbox.filter(i=>i.st==="open"&&i.bill===bl.id))`)); assert.equal(L.length, 1, L.map(i => i.t).join()); assert.equal(L[0].k, "carry"); assert.match(L[0].body, /Chair .+ (is willing|is not willing)/);
  const say = L[0].opts.map(o => g.run(`cxlOf("i:${L[0].id}:${o.id}")`)); assert.ok(say.every(s => /in office|New to the chamber/.test(s) && /committee/.test(s)), say.join("|"));
});
test("several kept promises on one bill are one line in the quarter report", () => {
  const g = game(); g.run(FILE + `;globalThis.s0={q:G.n.q,cx:{dl:[]}};for(const m of members("SH").filter(m=>!m.P).slice(0,3)){mkDeal({k:"vote",by:"them",mid:m.id,bill:bl.id,t:bl.t,side:1});const d=G.dl[G.dl.length-1];s0.cx.dl.push(d.id);d.st="kept"}G.n.q++`);
  const L = JSON.parse(g.run("JSON.stringify(chxCame(s0))")).filter(e => /a vote for/.test(e.on)); assert.equal(L.length, 1); assert.match(L[0].now, /^All of them kept their word\.$/); assert.equal(L[0].ask.split(/, and |, | and /).length, 3);
});
