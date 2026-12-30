"use strict";
// Bills left undecided on a President's or governor's desk, the first day in an executive office and the order of the desk (docs/research/unsigned-bills.md).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), E = (g, c) => g.run(c), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const NOTE = fs.readFileSync(path.join(__dirname, "../docs/research/unsigned-bills.md"), "utf8");
// a career that starts in the office, with one bill by another member waiting on the desk
function desk(off, extra) {
  const g = load();
  E(g, `newGame({st:"OH",pt:"D",sd:5,nm:"Test Player",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me);G.inbox=[];G.mm=[];G.bills=[];
   globalThis.T=(p,fin)=>{const sp=members(${off === 2 ? '"USH"' : '"SH"'}).find(m=>!m.P&&m.p==="R"),b=mkB("Probe Act",p,{id:sp.id,p:sp.p},h0(),G.bid++);b.lvl=${off === 2 ? '"F"' : '"S"'};b.ch=b.org=${off === 2 ? '"USH"' : '"SH"'};b.st="exec";b.fin=fin||p;b.hist=b.hist||[];b.rc=b.rc||[];b.pass=b.pass||{};b.ver=b.ver||{};b.qn=G.n.q;G.bills.push(b);return b};`);
  if (extra) E(g, extra);
  return g;
}
const SP = '[{t:"sp",k:"edu",d:40}]', TWO = '[{t:"sp",k:"edu",d:40},{t:"mw",d:1}]';

test("the note records the sources the rule was read from, with the date", () => {
  for (const s of ["https://www.archives.gov/founding-docs/constitution-transcript", "https://bookofthestates.org/tables/2023-3-16", "https://codes.ohio.gov/ohio-constitution/section-2.16", "2026-12-28", "Simplifications"]) assert.ok(NOTE.includes(s), s);
});
for (const [off, who] of [[2, "President"], [1, "Governor"]]) test(`${who}: an undecided bill becomes law without a signature and is never called the player's decision`, () => {
  const g = desk(off); E(g, `T(${SP});G.n.q=9;globalThis.B=G.bills[0];execStep(B)`);
  assert.equal(E(g, "B.st"), "law"); assert.match(E(g, "B.why"), /without a signature/);
  assert.ok(J(g, "B.hist.map(h=>h.t)").some(t => t.includes(`Became law without the ${who}’s signature`)));
  const said = J(g, "[...G.dig.map(d=>d.t),...G.mm.map(m=>JSON.stringify(m))]").join("\n");
  assert.match(said, /became law without your signature/i); assert.doesNotMatch(said, /You signed|Your decision|You vetoed/);
  assert.ok(!J(g, "(who(B.sp.id).mem||[]).map(m=>m.t)").some(t => /you signed|you vetoed/.test(t)));
});
test("a chosen signature and a chosen veto still work as decisions", () => {
  for (const [v, st, re] of [[1, "law", /You signed/], [0, null, /You vetoed/]]) {
    const g = desk(2); E(g, `T(${SP});G.n.q=9;globalThis.B=G.bills[0];G.act["x"+B.id]=${v};execStep(B)`);
    if (st) assert.equal(E(g, "B.st"), st);
    assert.match(J(g, "[...G.dig.map(d=>d.t),...G.mm.map(m=>JSON.stringify(m))]").join("\n"), re);
  }
});
test("Congress adjourning for good kills a bill left unsigned, with no override; a governor's bill still becomes law then", () => {
  const g = desk(2); E(g, `T(${SP});G.n.q=8;globalThis.B=G.bills[0];execStep(B)`);
  assert.equal(E(g, "B.st"), "dead"); assert.match(E(g, "B.why"), /Pocket veto/); assert.equal(E(g, 'B.hist.some(h=>h.ev=="override")'), false);
  const s = desk(1); E(s, `T(${SP});G.n.q=8;globalThis.B=G.bills[0];execStep(B)`); assert.equal(E(s, "B.st"), "law");
});
test("a promise to sign is neither kept nor broken when the bill becomes law by itself, and broken when it dies unsigned", () => {
  for (const [q, st] of [[9, "void"], [8, "broken"]]) {
    const g = desk(2); E(g, `T(${SP});G.n.q=${q};globalThis.B=G.bills[0];mkDeal({k:"sign",by:"me",mid:B.sp.id,bill:B.id,t:"sign "+B.t});execStep(B)`);
    assert.equal(J(g, 'G.dl.find(d=>d.k=="sign")').st, st);
  }
});
test("advancing names the waiting bill and what will happen to it, and a decided bill stays quiet", () => {
  const g = desk(2); E(g, `T(${SP});G.n.q=9;G.sx.st=[];`);
  assert.match(J(g, "advBrief(1)").txt, /“Probe Act” will become law without your signature/);
  E(g, "G.n.q=7"); assert.match(J(g, "advBrief(1)").txt, /“Probe Act” will die unsigned, because this Congress is ending/);
  const q = E(g, "G.n.q"); E(g, "ADV=null;nq(1)"); assert.equal(E(g, "G.n.q"), q, "the first click must only warn");
  E(g, 'G.act["x"+G.bills[0].id]=1'); assert.doesNotMatch((J(g, "advBrief(1)") || { txt: "" }).txt, /Probe Act/);
});
test("the desk shows every part of the final version, and says when Congress changed it", () => {
  const g = desk(2); E(g, `T(${SP},${TWO})`); const row = E(g, "officeSignatureRow(G.bills[0])");
  for (const p of J(g, "G.bills[0].fin.map(p=>esc(D(p,h0(),true)))")) assert.ok(row.toLowerCase().includes(p.toLowerCase()), p);
  assert.match(row, /Changed on the way here/); assert.match(row, /becomes law without your signature/);
  E(g, `G.bills=[];T(${SP})`); assert.doesNotMatch(E(g, "officeSignatureRow(G.bills[0])"), /Changed on the way here/);
});
test("one bill is one entry on the desk, with the sponsor call on the same row", () => {
  const g = desk(2); E(g, `G.sx.st=[];T(${SP});STY.pvs.mk(G.bills[0]);sxOpen().forEach(s=>{s.t=s.t||STY[s.k].title(s);sxAsk(s,0)})`);
  assert.equal(E(g, 'sxOpen().filter(s=>s.k=="pvs"&&sxStatus(s).k=="decide").length'), 1);
  assert.equal(J(g, "dkQueue(officeWork()).map(x=>x.t)").filter(t => t.includes("Probe Act")).length, 1);
  assert.match(E(g, "officeSignatureRow(G.bills[0])"), /Call the sponsor or explain/);
});
test("a vote is listed once for each chamber", () => {
  const g = desk(2); E(g, `T(${SP});G.bills[0].rc=[{ch:"USH",y:230,n:200,kind:"passage"},{ch:"USS",y:52,n:48,kind:"passage"},{ch:"USS",y:55,n:45,kind:"conference"}]`);
  const v = E(g, "passVotes(G.bills[0])"); assert.match(v, /230–200/); assert.match(v, /55–45/); assert.doesNotMatch(v, /52–48/);
});
test("an emergency due now is first on the desk; one that can wait comes after the bill that lapses this quarter", () => {
  const g = desk(2); E(g, `G.sx.st=[];T(${SP});G.n.q=10;STY.zz={title:()=>"A plant",ask:()=>({t:"A plant",body:"",why:"",opts:[{id:"a",l:"a"}]})};frInit().tn=70;const u=STY.frc.mk();sxOpen().forEach(s=>{s.t=s.t||STY[s.k].title(s);sxAsk(s,0)});G.sx.st.unshift({...JSON.parse(JSON.stringify(u)),id:777777,k:"zz",urg:1,t:"A plant"})`);
  const Q = J(g, "(()=>{const W=officeWork();return{brk:W.brk&&W.brk.k,first:dkQueue(W)[0].tag+'|'+dkQueue(W)[0].t}})()");
  assert.equal(Q.brk, "frc"); assert.equal(Q.first, "Signature|Probe Act", "a bill that lapses this quarter comes before a crisis that can wait longer");
  E(g, 'sxOpen().filter(s=>s.k=="frc").forEach(s=>{s.due=G.n.q;if(s.ask)s.ask.due=G.n.q})');
  assert.match(J(g, "(()=>{const x=dkQueue(officeWork())[0];return x.tag+'|'+x.t})()"), /^Breaking\|/, "an emergency that cannot wait is first of all");
});
test("a Supreme Court vacancy is named, and orders alone wait at the end as optional", () => {
  const g = desk(2); E(g, `G.sx.st=[];T(${SP});G.ex.nom=[];G.ct.vac=[{lv:"F",i:0,q:G.n.q}]`);
  const x = J(g, "dkQueue(officeWork()).map(x=>[x.tag,x.t])"); assert.deepEqual(x.slice(0, 2), [["Signature", "Probe Act"], ["Court vacancy", "A seat on the U.S. Supreme Court is empty"]]);
  E(g, `G.ct.vac=[];ags("F").forEach(a=>{if(!headOf(a)){const p=mkExec("Secretary","D",0);a.head=p.id}})`);
  const y = J(g, "dkQueue(officeWork()).map(x=>[x.tag,x.t])"); assert.deepEqual(y[y.length - 1], ["Optional", "Orders you may sign"]);
  assert.ok(!y.some(z => z[0] === "Only you"));
});
test("a governor who wins the presidency gets a first day; a re-elected President does not, and keeps the open files", () => {
  const g = desk(2); E(g, `G.me.fd={q:7,off:2,from:1,sh:51.2,ev:[298,240],opp:"Elena Moreno"}`);
  const h = E(g, "firstDayExec()"); assert.match(h, /298 electoral votes to 240, with 51\.2% of the national vote, against Elena Moreno/); assert.match(h, /Until now you were Governor of Ohio/); assert.match(h, /Welcome, President/);
  E(g, `G.sx.st=[];const s=sxMake("hou",G.home,{},{},"x",{});`); const n = E(g, "sxOpen().length"); assert.ok(n > 0);
  E(g, 'G.off=2;setExec("pres",G.me)'); assert.equal(E(g, "sxOpen().length"), n);
  E(g, 'G.off=1;G.prs=mkExec("President","R",0);setExec("pres",G.me)'); assert.equal(E(g, 'sxOpen().filter(s=>s.k=="hou").length'), 0);
  assert.match(E(g, 'G.sx.hist.find(h=>h.k=="hou").out'), /^Your successor as Governor took this file over from your old office/);
});
test("a sitting President is known to practically everyone", () => {
  const g = desk(2); E(g, "G.me.nid=64;G.camp=null;campTick()"); assert.ok(E(g, "pwNid()") >= 95);
});
test("the story of a bill you decided closes with your decision, and never says you let it pass", () => {
  for (const [v, re] of [[1, /^You signed it/], [undefined, /^You left it undecided/]]) {
    const g = desk(2); E(g, `G.sx.st=[];T(${SP});G.n.q=9;const s=STY.pvs.mk(G.bills[0]);s.t="x";sxAsk(s,0);${v === undefined ? "" : 'G.act["x"+G.bills[0].id]=1;'}execStep(G.bills[0])`);
    const h = J(g, 'G.sx.hist.find(h=>h.k=="pvs")'); assert.match(h.out, re); assert.doesNotMatch(h.out, /let the moment pass/);
  }
});
test("a year skip stops when a bill arrives on the desk", () => {
  const g = desk(2); E(g, `G.n.q=9;G.sx.st=[];G.inbox=[];globalThis.t0=tick;tick=function(){G.n.q++;if(G.n.q===11)T(${SP})};ADV={go:1,k:4};nq(4);tick=t0`);
  assert.equal(E(g, "G.n.q"), 11); assert.match(E(g, "msg"), /“Probe Act” is on your desk for a signature/);
});
test("three bills left undecided in one quarter share one page, and each says what it does", () => {
  const g = desk(1); E(g, `for(const p of [${SP},${TWO},${SP}])T(p);G.n.q=9;G.bills.slice().forEach((b,i)=>{b.t="Probe "+(i+1)+" <b>Act";execStep(b)})`);
  const M = J(g, "G.mm"); assert.equal(M.length, 1); assert.equal(M[0].title, "Probe 1 <b>Act and 2 more");
  for (const n of [1, 2, 3]) assert.ok(M[0].lines.some(l => l[0] === `“Probe ${n} <b>Act”:` && /\w{4}/.test(l[1])), JSON.stringify(M[0].lines));
  assert.match(M[0].lines.at(-1)[0], /What next/); assert.doesNotMatch(E(g, "momentH()"), /<b>Act/);
});
