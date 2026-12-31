"use strict";
// A President's desk is the nation's, and the agenda counts what the President has already done (docs/research/presidential-desk-1228.md, Round 13).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), E = (g, c) => g.run(c), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
function start(off, sd = 5, pre = 0) {
  const g = load(); E(g, `newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};for(let i=0;i<${pre};i++){G.en=null;tick(1)}G.inbox=[];G.mm=[];G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me)`); return g;
}
const edu = '(()=>{const sp=members("USH").find(m=>!m.P),b=mkB("Schools Investment Act",[{t:"sp",k:"edu",d:50}],{id:sp.id,p:sp.p},h0(),G.bid++);b.lvl="F";b.ch=b.org="USH";b.st="exec";b.fin=b.p;b.hist=[];b.rc=[];b.pass={};b.ver={};b.qn=G.n.q;G.bills=[b];lawOf(b,false)})()';

test("plants, power permits, rates and closings at home open for a governor and not for a President", () => {
  const scan = 'G.sx.cl={};enHome().act=1;({site:STY.site.scan().filter(x=>x.sc===G.home).length,all:["site","plant","rate","clo"].flatMap(k=>STY[k].scan()).filter(x=>x.sc===G.home).length})';
  const run = off => { const g = start(off, 5, 6); return JSON.parse(E(g, `JSON.stringify((()=>{${scan.replace("({", "return({")}})())`)); };
  assert.ok(run(1).site > 0, "a governor still gets plants to bid on"); assert.equal(run(2).all, 0);
});
test("a file on a power plant from the old job is handed over at the swearing-in", () => {
  const g = start(1, 5, 4); E(g, `sxMake("rate",G.home,{},{},"x");sxOpen().forEach(s=>{s.t=s.t||"A file"})`);
  assert.ok(J(g, 'sxOpen().some(s=>s.k==="rate")')); E(g, 'G.off=2;syncSeat();setExec("pres",G.me)'); assert.equal(E(g, 'sxOpen().some(s=>s.k==="rate")'), false);
});
test("the year in review is the nation's for a President and the state's for a governor", () => {
  for (const [off, re] of [[2, /in review: the nation$/], [1, /in review: Ohio$/]]) {
    const g = start(off, 5, 7); let r = null; E(g, "G.news=[]");
    for (let i = 0; i < 5 && !r; i++) { E(g, `G.en=null;G.mm=[];if(G.off!==${off}){G.off=${off};setExec(${off === 2 ? '"pres"' : '"gov"'},G.me)}tick(1)`); r = J(g, "G.news").find(x => /in review: (the nation|Ohio)$/.test(x.h)); }
    assert.ok(r, "a year in review was printed"); assert.match(r.h, re); assert.match(r.b, /Unemployment [\d.]+% to [\d.]+%/); if (off === 2) assert.match(r.b, /The economy (grew|shrank) [\d.]+%/);
  }
});
test("the agenda names the laws and budget money already won, and an address followed by a signed law is a promise kept", () => {
  const g = start(2); E(g, 'G.ex.adr={q:G.n.q,k:"edu",l:"F",y:2027}'); assert.equal(E(g, "adrKept(G.ex.adr)"), false); assert.equal(E(g, "paIssue()"), "edu");
  E(g, `G.ex.bud={l:"F",fy:2030,req:{edu:2,hlt:0,inf:0,wel:-1,hou:0},st:"draft",rd:0,dem:[]};bEnact(0,0);${edu}`);
  assert.deepEqual(J(g, 'agDone("F","edu",0)'), ["the FY2030 budget (up 8%)", "“Schools Investment Act”"]); assert.deepEqual(J(g, 'agDone("F","wel",0)'), [], "a cut is not a win"); assert.deepEqual(J(g, 'agDone("S","edu",0)'), [], "a federal law is not the governor's");
  assert.equal(E(g, "adrKept(G.ex.adr)"), true); assert.match(E(g, "STY.pag.mk().why"), /You named education the priority.*FY2030 budget.*Schools Investment Act/);
  E(g, 'G.plat=["edu"];G.bills=[];G.inbox=[];post("sto",{key:"pl9",tab:"Draft",t:"Critics on education",body:"",opts:[]})'); assert.match(E(g, "G.inbox[0].body"), /you have signed the FY2030 budget \(up 8%\) and “Schools Investment Act”/);
});
test("a law passed over the President's veto is not credited to the President", () => {
  const g = start(2); E(g, edu.replace("lawOf(b,false)", "lawOf(b,true);G.done.push(b)")); assert.deepEqual(J(g, 'agDone("F","edu",0)'), []);
});
test("the quarter report leads with the crisis, not a home-state matter, and shows a face once", () => {
  const g = start(2, 5, 3); E(g, `G.sx.st=[];const m=members("USH").find(x=>!x.P),c={p:{k:"p",id:m.id}};for(const k of ["cor","cor","frc"]){const s=sxMake(k,G.home,c,{},"x");s.t=k+s.id;sxLog(s,"Something happened.");}`);
  const ev = J(g, 'qrBuild({q:G.n.q-1,off:2,ap:50},1,0,[],"x").ev'); assert.match(ev[0].t, /^frc/); assert.equal(ev.filter(e => e.id != null).length, 1);
});
test("a failing state department is the governor's file, not the President's", () => {
  const scan = 'G.ex.ag.S.forEach(a=>{a.perf=20;a.bk=60});STY.agf.scan().length';
  assert.ok(E(start(1), scan) > 0); assert.equal(E(start(2), scan), 0);
});
test("the three people offered as security adviser come from three walks of life", () => {
  const field = j => /retired/.test(j) ? "military" : /diplomat|State Department/.test(j) ? "diplomacy" : /professor|deputy/.test(j) ? "policy" : j;
  for (const sd of [5, 11, 23]) { const g = start(2, sd); E(g, "G.ex.nsa=null;pnsMake()"); assert.deepEqual(J(g, "pnsNew().map(p=>p.job)").map(field).sort(), ["diplomacy", "military", "policy"]); }
});
test("a crisis opens with what happened, not with its own title again", () => {
  const g = start(2, 5, 3), r = J(g, '(()=>{const s=STY.frc.mk();return {t:s.t||s.d.t,l:s.log[0].t}})()'); assert.ok(r.l.length > 20); assert.notEqual(r.l, r.t + ".");
});
test("an appointee's page claims no election, district, seat or caucus; a legislator's still does", () => {
  const g = start(1, 5, 3); E(g, "G.ex.nsa=null;pnsMake();pnsSet(pnsNew()[0],0)");
  const P = J(g, '[...ags("F").map(headOf).filter(Boolean),pnsNow()].map(m=>({b:bioOf(m),c:careerOf(m).map(x=>x[1]).join("|"),w:mdWhy(m)}))');
  assert.ok(P.length > 3); for (const x of P) { assert.doesNotMatch(x.b, /won office|district|recruited to run|\ban uni|Caucus/); assert.doesNotMatch(x.c, /First elected/); assert.doesNotMatch(x.w, /keep the seat|chair the/); }
  assert.match(E(g, "bioOf(members('USH').find(m=>!m.P))"), /won office|district/);
});
test("a department opens the game under someone from its own field", () => {
  const g = start(2, 9); const bad = J(g, '["F","S"].flatMap(l=>ags(l).map(a=>[a.id,(headOf(a)||{}).job])).filter(([k,j])=>j&&!XJOB[k].includes(j))'); assert.deepEqual(bad, []);
});
test("a pragmatist adviser speaks as one in a crisis, and says how sure the agencies are", () => {
  const g = start(2, 5, 3); E(g, 'G.ex.nsa=null;pnsMake();pnsSet(pnsNew().find(p=>PNL(p)==="pragmatist"),0)');
  const r = J(g, '(()=>{const s=STY.frc.mk();s.d.conf="low";return {b:STY.frc.ask(s).body,mid:PCM[s.d.ty]}})()');
  const q = /National Security Adviser [^:]+: “([^”]+)”/.exec(r.b); assert.ok(q); assert.equal(q[1], "I would not bet lives on this intelligence yet. " + r.mid);
});
test("a story's long text keeps a quotation whole and gives each speaker a paragraph", () => {
  const g = start(2); const r = J(g, 'sxParas("It happened. Allies want to know. More follows. Adviser Ann Lee: “We are not sure. Wait a day. Then act.” Vice President Bo Cruz: “Act now. Do not wait.” The law: Tell Congress.")');
  assert.deepEqual(r.slice(2), ["Adviser Ann Lee: “We are not sure. Wait a day. Then act.”", "Vice President Bo Cruz: “Act now. Do not wait.”", "The law: Tell Congress."]);
});
test("the first-day page counts what the desk counts, also when the letters are empty", () => {
  for (const off of [1, 2]) { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:50});MN.on=0;render=function(){};for(let i=0;i<8;i++){G.en=null;tick(1)}G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me);G.intro=1;G.inbox=[];for(let i=0;i<8&&officeWork().total<1;i++){G.en=null;tick(1);G.intro=1;G.inbox=[]}`); // a quiet quarter has nothing to count: play on to one that has
    const n = g.run("officeWork().total"); assert.ok(n >= 1, String(n)); const h = g.run("firstDay()"); assert.match(h, new RegExp(`${n} matter${n === 1 ? " is" : "s are"} waiting for you`)); assert.doesNotMatch(h, /Your inbox is empty/); }
});
test("a race with no poll yet is never pinned on a rival from your own party", () => {
  const g = load(); g.run(`newGame({st:"GA",pt:"R",sd:21,nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};G.off=1;syncSeat();setExec("gov",G.me)`);
  g.run("for(let i=0;i<7;i++){G.en=null;tick(1)}"); const f = J(g, "(f=>({p:!!f.p,on:f.on,own:f.opp&&f.opp.p}))(seasonFacts(G.camp))"); assert.equal(f.own, "R", "the test needs a primary rival"); assert.equal(f.p, false); assert.equal(f.on, "the Democratic nominee");
});
test("a feud between a governor's departments does not quote the President's powers", () => {
  const t = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/presidency.js"), "utf8"); assert.match(t, /EXL\(\)==="F"\?" The Constitution lets you require/); assert.match(t, /nomination the \$\{upN\(EXL\(\)\)\} must confirm/);
});
