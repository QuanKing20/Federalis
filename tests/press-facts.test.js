"use strict";
// The same event in three papers: each tells it from different true facts, many alike reports make one story, and every drawing shows what the story is about.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
function game(sd, st, pt, n) {
  const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt, sd, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[];globalThis.DAYS=[];globalThis.LEAD=new Set();globalThis.PIX=[]`);
  for (let i = 0; i < n; i++) run(`G.mm=[];if(G.en)enClose();G.inbox=[];tick(1);(()=>{const q=G.news[0].q;for(const c of Object.keys(G.ld||{}))for(const p of ["D","R"]){const a=pfLead(c,p);if(a)LEAD.add(a[0])}
    DAYS.push({q,raw:pdNews().filter(x=>x.q===q).map(x=>({k:pdKey(x),h:x.h,f:x.f||null})),papers:PDO.map(o=>pdDay(q)[o].map(x=>({k:pdKey(x),grp:(x.grp||[]).map(y=>({k:pdKey(y),h:y.h,b:y.b})),h:x.h,b:x.b,t:(pdRead(x).R||{t:""}).t,f:framed(x,o)})))});
    for(const o of PDO)for(const x of pdDay(q)[o]){const t=(pdRead(x).R||{t:""}).t;if(/^(?:censusx|veto|mrejn|mretire|mlost|retire|steer)$/.test(t))PIX.push({t,h:x.h,b:x.b,s:pdPicture(x,o)})}})()`);
  return run;
}
const RUNS = [game(5, "OH", "D", 20), game(7, "PA", "D", 32)], DAYS = RUNS.flatMap(r => J(r, "DAYS")), LEAD = new Set(RUNS.flatMap(r => J(r, "[...LEAD]"))), PIX = RUNS.flatMap(r => J(r, "PIX"));
const sent = b => b.split(/(?<=[.?!”])\s+/).filter(s => s.length > 15);

test("papers that share a story do not print the same report", () => {
  let n = 0, mostly = 0; const same = [];
  for (const d of DAYS) for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) for (const a of d.papers[i]) { const b = d.papers[j].find(x => x.k === a.k); if (!b) continue; n++; if (a.f.b === b.f.b) same.push(a.h);
    const A = sent(a.f.b), B = sent(b.f.b), S = B.filter(x => A.includes(x)), len = L => L.join("").length; if (len(S) / Math.max(1, Math.min(len(A), len(B))) >= .6) mostly++; }
  assert.ok(n > 120, "shared stories: " + n); assert.deepEqual(same, [], "word for word the same"); assert.ok(mostly / n < .05, `mostly the same words: ${mostly} of ${n}`);
});
test("only a recorded party leader is quoted beyond what the report itself says, never the player", () => {
  let n = 0; for (const d of DAYS) for (const p of d.papers) for (const x of p) for (const m of x.f.b.matchAll(/([A-Z][\w’-]+ [A-Z][\w’-]+), the (?:Democratic|Republican) leader in the [^,]+, said: “/g)) { n++; assert.ok(LEAD.has(m[1]), m[1] + " leads a party"); assert.notEqual(m[1], "Dana Whitfield"); }
  assert.ok(n >= 5, "leaders quoted: " + n);
});
test("many alike reports in one quarter are one story, with everybody still in it", () => {
  let n = 0; for (const d of DAYS) for (const p of d.papers) {
    for (const x of p) if (x.grp.length) { n++; assert.ok(!p.some(y => x.grp.some(z => z.k === y.k)), d.q + ": not told twice"); assert.ok(x.grp.length >= 2); assert.match(x.t, /^m/); }
    for (const [t, max] of [["rejn", 2], ["retire", 2], ["lost", 2], ["conf", 2]]) assert.ok(p.filter(x => x.t === t).length <= max, `${d.q}: ${p.filter(x => x.t === t).length} separate ${t} stories`);
  }
  assert.ok(n >= 6, "round-ups: " + n);
  const g = J(RUNS[0], `(()=>{const q="Q9 2099",a=G.news;G.news=[["Ann Bell","Attorney General","20–30"],["Bo Cruz","Labor Commissioner","24–26"]].map(z=>({q,h:"State Senate rejects "+z[0]+" for "+z[1],b:"The vote was "+z[2]+", with Lee Moss (D) leading the opposition. The governor must name someone else; the department is run by an acting head."})).concat(a);PDD.clear();PDC.clear();const r=PDO.map(o=>pdDay(q)[o].map(x=>framed(x,o)));const c=G.news.slice(0,2).map(x=>PDO.some(o=>pdCarried(x,o)));G.news=a;return{r,c}})()`);
  const all = g.r.flat(); assert.ok(all.length >= 1 && g.r.every(p => p.length <= 1)); assert.deepEqual(g.c, [true, true], "each report counts as carried"); assert.match(all.map(x => x.h + x.b).join(" "), /two/i);
});
test("the drawing belongs to the story: seats for the census, votes for a veto, a tally for a round-up", () => {
  const by = t => PIX.filter(p => p.t === t); for (const t of ["censusx", "veto", "mretire"]) assert.ok(by(t).length, t + " was played");
  for (const p of by("censusx")) { assert.match(p.s, /Gain seats[\s\S]*Lose seats/); for (const m of p.b.split(". ")[0].matchAll(/([A-Z][a-z]+(?: [A-Z][a-z]+)*) (?:gains|loses) (\w+)/g)) assert.ok(p.s.includes(m[1]), m[1]); assert.doesNotMatch(p.s, /pd-scene/); }
  for (const [d, x] of DAYS.flatMap(d => d.papers.flat().filter(x => x.t === "censusx").map(x => [d, x]))) if (/loses[^.]*Pennsylvania/.test(x.b) && d === DAYS.slice(20).find(z => z.q === d.q)) assert.match(x.f.b, /Pennsylvania/, "the home state is named in every paper");
  for (const p of by("veto")) { const v = p.b.match(/Yeas (\d+), Nays (\d+)/); if (v) assert.ok(p.s.includes(`${v[1]} Yea · ${v[2]} Nay`), p.h); }
  for (const t of ["retire", "mretire", "mlost", "mrejn"]) for (const p of by(t)) assert.doesNotMatch(p.s, /data-scene="people-hall"/, p.h);
});
test("the census drawing gives every state the seats the report gives it, and as many are won as lost", () => {
  const r = J(RUNS[0], `(()=>{const [a,b]="Texas gains four seats, Florida two, and Arizona, North Carolina and Utah one each; California loses four, New York two, and Rhode Island, Ohio and Oregon one each".split("; ");return[pfSeats(a),pfSeats(b)]})()`);
  assert.deepEqual(r[0], [["Texas", 4], ["Florida", 2], ["Arizona", 1], ["North Carolina", 1], ["Utah", 1]]); assert.deepEqual(r[1], [["California", 4], ["New York", 2], ["Rhode Island", 1], ["Ohio", 1], ["Oregon", 1]]);
});
test("an order reads as an order inside a sentence, and a court’s count puts the winning side first", () => {
  const r = J(RUNS[0], `(()=>{const T="Raise the wage floor for government contractors",f=(h,b)=>PDO.map(o=>{const x={q:"Q8 2099",h,b};G.news.unshift(x);PDD.clear();const r=framed(x,o);G.news.shift();PDD.clear();return r});return{s:f("Tenants Union takes "+T+" to court","Tenants Union v. State of Ohio: the plaintiff argues it involves an agency acting beyond its powers. A preliminary hearing is set for next quarter."),v:pdTidy("Court upholds it. The vote on the lead provision was 0–7.")}})()`);
  for (const x of r.s) { assert.doesNotMatch(x.h + " " + x.b, /(?:over|stop|to) Raise the wage/); assert.match(x.h + " " + x.b, /order to raise the wage floor/i); } assert.match(r.v, /7–0 for the ruling/);
});
test("a regular reader does not meet the same sentence or headline over and over", () => {
  for (const run of RUNS) { const D = J(run, "DAYS"); for (let i = 0; i < 3; i++) { const H = {}, S = {}; for (const d of D) for (const x of d.papers[i]) { H[x.f.h] = (H[x.f.h] || 0) + 1; const s = sent(x.f.b)[0] || ""; if (i && !/\d/.test(s) && s.length < 120) S[s] = (S[s] || 0) + 1; }
    const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || ["", 0]; assert.ok(top(H)[1] <= 4, `headline ${top(H)}`); assert.ok(top(S)[1] <= 8, `opening ${top(S)}`); } }
});
test("careers from older builds, without stored facts, still open with full stories; reading them stores nothing", () => {
  const r = J(RUNS[1], `(()=>{const a=saveText();for(const x of G.news)delete x.f;PDD.clear();PDC.clear();const b=saveText(),d=JSON.stringify(R),q=[...new Set(G.news.map(x=>x.q))],T=q.flatMap(k=>PDO.flatMap(o=>pdDay(k)[o].map(x=>{pdPicture(x,o);return framed(x,o)}))),same=saveText()===b&&JSON.stringify(R)===d;loadText(a);return{n:T.length,bad:T.filter(x=>!x.h||x.b.length<20||/undefined|NaN|null/.test(x.h+x.b)),same}})()`);
  assert.ok(r.n > 20, "stories: " + r.n); assert.deepEqual(r.bad, []); assert.equal(r.same, true);
});
