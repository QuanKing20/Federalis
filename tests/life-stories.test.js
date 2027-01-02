"use strict";
// Ages, schooling, jobs and first wins agree (docs/research/life-stories.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const start = (st, sd) => { const g = runtime(ROOT, FLAGS); g(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:${sd},nm:"D W",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0`); return g; };
const J = (g, s) => JSON.parse(g(`JSON.stringify(${s})`));
const ALL = `[...new Map([...CHALL.flatMap(c=>members(c)),...Object.values(G.pool||{})].filter(m=>m&&!m.P).map(m=>[m.id,m])).values()]`;
const years = (g, n) => g(`for(let i=0;i<${n * 4};i++){if(G.en)enClose();G.mm=[];G.inbox=[];tick(1)}`);

test("people first win no younger than the state asks (the table itself is checked in election-rules-1228)", () => {
  const g = start("OH", 14), A = st => [g(`lifeMin("SH","${st}")`), g(`lifeMin("SS","${st}")`), g(`lifeMin("GOV","${st}")`)];
  for (const [st, v] of Object.entries({ OH: [18, 18, 18], NC: [21, 25, 30], KY: [24, 30, 30], TX: [21, 26, 30], DE: [24, 27, 30], NH: [18, 30, 30] })) assert.deepEqual(A(st), v, st);
  assert.deepEqual([g('lifeMin("USH")'), g('lifeMin("USS")')], [25, 30]);
});
for (const [st, sd] of [["OH", 14], ["TN", 7], ["AZ", 9]]) test(`${st}: everybody was old enough for the job, had it for years, and met the minimum age, now and twelve years on`, () => {
  const g = start(st, sd), check = when => {
    const bad = J(g, `${ALL}.map(m=>{const j=LFJ[m.job],w=lifeWin(m),out=[];if(!j||m.jlv||m.job==="retired general")return null;if(w-j[0]<LIFEYRS)out.push("won at "+w+" as "+m.job);if(/^retired/.test(jobSay(m))&&w<j[2])out.push("retired at "+w);if(/^former /.test(jobSay(m))&&w<j[0])out.push(jobSay(m));return out.length?m.nm+": "+out.join(", "):null}).filter(Boolean)`);
    assert.deepEqual(bad.slice(0, 5), [], when + ": " + bad.length);
  };
  check("at the start");
  const min = J(g, `["SH","SS"].map(c=>[Math.min(...members(c).filter(m=>!m.P).map(m=>lifeWin(m))),lifeMin(c)])`); for (const [a, b] of min) assert.ok(a >= b, `youngest ${a}, minimum ${b}`);
  assert.ok(J(g, `${ALL}.filter(m=>lifeWin(m)<30).length`) > 40, "there are still young people");
  years(g, 12); check("twelve years on");
});
test("the year of the first win never moves", () => {
  const g = start("OH", 14); g(`globalThis.F0={};globalThis.MOVED=[];globalThis.look=()=>{for(const c of CHALL)for(const m of members(c))if(!m.P){const y=firstYr(m);if(F0[m.id]!=null&&F0[m.id]!==y)MOVED.push(m.nm+" "+F0[m.id]+" "+y);F0[m.id]=y}}`);
  g(`for(let i=0;i<24;i++){look();if(G.en)enClose();G.mm=[];G.inbox=[];tick(1)}look()`); assert.deepEqual(J(g, "MOVED.slice(0,5)"), []);
  // in a career from before, where the year is not stored
  g(`for(const c of CHALL)for(const m of members(c))delete m.fw;F0={};for(let i=0;i<8;i++){look();if(G.en)enClose();G.mm=[];G.inbox=[];tick(1)}`); assert.deepEqual(J(g, "MOVED.slice(0,5)"), []);
});
test("an old career keeps every age, job and face, and only says what can be true", () => {
  const g = start("OH", 14);
  const r = J(g, `(()=>{const m=members("SH").find(m=>!m.P&&isF(m)),n=members("SH").find(x=>!x.P&&x!==m),k={b:m.birthYear};delete m.fw;m.job="pharmacist";m.yrs=8;m.birthYear=careerYear()-29;m.mem=[];delete n.fw;n.job="retired teacher";n.yrs=2;n.birthYear=careerYear()-36;
    const before=JSON.stringify(G),bio=bioOf(m),lab=jobSay(m),say=chJobLine(m),card=proH(m)+personCardH(m,"Member"),lab2=jobSay(n),bio2=bioOf(n);return{bio,lab,say,lab2,bio2,card,same:JSON.stringify(G)===before,age:ageOf(m),job:m.job}})()`);
  assert.equal(r.lab, "former pharmacy student"); assert.match(r.bio, /pharmacy student/); assert.doesNotMatch(r.bio, /pharmacist|pills|counter open|working life/); assert.equal(r.say, ""); assert.doesNotMatch(r.card, />pharmacist</);
  assert.equal(r.lab2, "former teacher"); assert.doesNotMatch(r.bio2, /working life|had taught/); assert.ok(r.same); assert.equal(r.age, 29); assert.equal(r.job, "pharmacist");
  // opening the saved career changes nothing
  assert.ok(g(`(()=>{const t=saveText();loadText(t);return saveText()===t})()`));
});
test("a line that takes years in the job is only for somebody who had them, and the others keep the line they had", () => {
  const g = start("OH", 14), r = J(g, `(()=>{const L=members("USH").filter(m=>!m.P&&LFJ[m.job]&&LFJ[m.job][0]<30).slice(0,300),out=[];let kept=0;for(const m of L){delete m.fw;m.yrs=2;m.birthYear=careerYear()-70;const old=lvBio(m);m.birthYear=careerYear()-2-LFJ[m.job][0]-3;const t=lvBio(m);if(t===old)kept++;for(const s of t.split(/(?<=[.]) /).slice(0,2))if(lvNeed(s)>3)out.push(s)}return{out,kept,n:L.length}})()`);
  assert.deepEqual(r.out.slice(0, 3), []); assert.ok(r.n > 200); assert.ok(r.kept > r.n * .4 && r.kept < r.n, `kept ${r.kept} of ${r.n}`);
});
test("someone who has only lost never won office, and everybody's painting is the one for their age", () => {
  const g = start("OH", 14); years(g, 3);
  const r = J(g, `(()=>{const L=Object.values(G.pool).filter(m=>!m.P&&m.out&&!m.yrs&&!chOf(m)&&!(m.car||[]).some(e=>/^(?:Elected|Became|Moved|Comeback|Appointed)/.test(e.t)));const F=${ALL}.filter(m=>castFaceOf(m.id)).map(m=>{const id=castFaceOf(m.id),e=pfIdx().get(id),age=ageOf(m);
    if(courtPortraits.has(id))return age>=45&&pfFile(m)===id+(age<55?"d":age<65?"e":age<75?"f":"g");
    return pfFile(m)===e.i+pfStages(e)[pfBandOf(age)]});return{n:L.length,bad:L.filter(m=>/first won office/.test(bioOf(m))).length,f:F.length,ok:F.filter(Boolean).length}})()`);
  assert.ok(r.n > 0); assert.equal(r.bad, 0); assert.ok(r.f > 50); assert.equal(r.ok, r.f);
});
test("losing again does not move the year somebody first won office", () => {
  const g = start("OH", 14), r = J(g, `(()=>{const m=Object.assign(freshFor("SH",0,"D"),{yrs:1});delete m.fw;const C={ch:"SH"};G.n.q=2;regCand(C,m);const a=firstYr(m);m.out={q:3,how:"defeated"};const b=firstYr(m);G.n.q=9;regCand(C,m);m.out={q:11,how:"defeated"};return[a,b,firstYr(m)]})()`);
  assert.equal(r[0], r[1]); assert.equal(r[1], r[2], "still " + r[0]);
  const o = J(g, `(()=>{const m=Object.assign(freshFor("SH",0,"D"),{yrs:1});delete m.fw;G.n.q=3;m.out={q:3,how:"defeated"};G.pool[m.id]=m;const a=firstYr(m);G.n.q=9;regCand({ch:"SH"},m);m.out={q:11,how:"defeated"};return[a,firstYr(m)]})()`);
  assert.equal(o[0], o[1], "nor in a career saved before the year was stored");
});
test("department heads, nominees and judges were old enough for the job behind them", () => {
  const g = start("OH", 7), r = J(g, `(()=>{const seen=new Set(),no=new Set(),bad=[],look=m=>{seen.add(m.job);if(!LFJ[m.job]){no.add(m.job);return}if(lifeYears(m)<LIFEYRS)bad.push(m.job+" at "+lifeWin(m));if(jobSay(m)!==m.job&&!/^retired/.test(m.job))bad.push(jobSay(m))};
    for(const l of["F","S"])for(const a of AGD)for(let i=0;i<60;i++){look(xcand(l,a[0],"D"));if(i<20)look(mkSec(l,a[0],"R",0))}return{no:[...no],bad:bad.slice(0,5),n:seen.size}})()`);
  assert.deepEqual(r.no, [], "a job without an age in LFJ"); assert.deepEqual(r.bad, []); assert.ok(r.n >= 10, r.n + " jobs drawn");
  const c = J(g, `(()=>{const out=[];for(let i=0;i<30;i++){G.ex.nom=[];G.ct.sc.F[0]=null;G.ct.vac=[{lv:"F",i:0,q:0,f:0}];ctNom("F",G.ct.vac[0]);for(const m of G.ex.nom[0].cands)out.push([m.job,LFJ[m.job]?lifeYears(m):-1])}return out})()`);
  assert.equal(c.length, 90, c.length + " court nominees"); assert.deepEqual(c.filter(x => x[1] < 3).slice(0, 5), []);
});
test("a department head of an older career who was too young for the job is shown as what they were, and keeps the age", () => {
  const g = start("OH", 7), r = J(g, `(()=>{const m=who(G.ex.ag.S[0].head);m.job="university president";m.yrs=4;m.fw=careerYear()-4;m.birthYear=careerYear()-40;const a=[jobSay(m),ageOf(m)];m.birthYear=careerYear()-55;return[...a,jobSay(m)]})()`);
  assert.deepEqual(r, ["former professor", 40, "university president"]);
});
test("somebody called retired is old enough to be", () => {
  const g = start("OH", 7), r = J(g, `[["retired machinist",30],["retired teacher",30],["retired machinist",70],["line cook",30]].map(([job,a])=>{const m=bornAt({id:9,job},a);lifeRest(m);return ageOf(m)})`);
  assert.ok(r[0] >= 62 && r[0] < 74, String(r[0])); assert.ok(r[1] >= 52 && r[1] < 64, String(r[1])); assert.deepEqual(r.slice(2), [70, 30]);
});
