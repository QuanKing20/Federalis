"use strict";
// Found by reading every card of two governors' first two years (Pennsylvania and Texas, 2026-12-30).
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const gov = (st, pt, seed, off = "gov") => { const g = newGame(st, pt, seed); g.run(`render=()=>{};MN.on=0;G.intro=0;setExec("${off}",G.me,"defeated");G.me.tm=1;G.off=${off === "gov" ? 1 : 2};syncSeat();exStale();officeStaffing();G.mm=[];xNomAll(EXL());for(let i=0;i<2;i++)tick(1);G.mm=[];if(G.off<0)throw 1`); return g; };
test("a big case comes at most every three quarters, and the same case not again for three years", () => {
  let n = 0; for (const [st, pt, seed] of [["TX", "R", 34], ["PA", "D", 21], ["OH", "D", 3]]) {
    const g = gov(st, pt, seed), at = []; for (let q = 0; q < 24; q++) { for (const x of J(g, `openI().filter(i=>i.sub==="enf").map(i=>[i.q,i.t])`)) at.push(x); g.run('for(const it of openI())if(it.sub==="enf")inboxAct(it.id,"drop");G.mm=[];tick(1)'); if (g.run("G.off") !== 1) break; }
    n += at.length; at.forEach(([q, t], i) => { for (const [q2, t2] of at.slice(i + 1)) { assert.ok(q2 - q >= 3, `${st}: ${q} and ${q2}`); if (t === t2) assert.ok(q2 - q >= 12, `${st} "${t}" in ${q} and ${q2}`); } });
  }
  assert.ok(n >= 3, "cases still come: " + n);
});
test("a pledge is not called broken before its own date, and is once the date has passed", () => {
  const g = gov("PA", "D", 21); g.run('G.plat=["wel"];G.bills=[];G.done=[];G.pls={};G.n.q=7;G.dl=[];mkDeal({k:"pledge",by:"me",mid:0,grp:"lab",iss:"wel",t:"act on welfare",due:12});G.inbox=[];platTick()');
  assert.equal(g.run('G.pls.wel||0'), 0); assert.equal(g.run('G.inbox.filter(i=>/platform/.test(i.t)).length'), 0);
  g.run('G.n.q=15;platTick()'); assert.equal(g.run("G.pls.wel"), 1);
});
test("the contracts card says the charge once", () => {
  const g = gov("TX", "R", 34), b = J(g, '(()=>{const a=G.ex.ag.S.find(a=>headOf(a)),s=STY.cor.mk("S",a,headOf(a));return sxAskOf(s).body})()');
  assert.equal(b.match(/reports that/g).length, 1, b);
});
test("a caseworker does not blame a backlog the card says does not exist", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/stories.js"), "utf8");
  assert.match(src, /a\.bk>=1\?"Your caseworker could not move it; the delay is systemic\."/);
});
test("a governor's quarrel is between department heads, a President's between secretaries", () => {
  const read = off => { const g = gov("TX", "R", 34, off); return J(g, `(()=>{const l=EXL(),A=G.ex.ag[l].slice(0,2);A.forEach(a=>{if(!headOf(a)){const p=sxPerson(0,"R");a.head=p.id;G.pool[p.id]=p}});const s=STY.pcl.mk({a:A[0],b:A[1],ha:who(A[0].head),hb:who(A[1].head),gap:1,w:1});const a=sxAskOf(s);return [0,1,2,3].map(i=>pcTop(i)).join(" ")+a.body+a.why})()`); };
  const s = read("gov"), f = read("pres"); assert.doesNotMatch(s, /secretar|Congress/); assert.match(s, /department head/); assert.match(f, /secretaries/); assert.match(f, /Congress asks/);
});
test("a retired writer does not write about shifts and raises, and a worker not about a pension", () => {
  const g = gov("PA", "D", 21); let old = 0, work = 0;
  const T = J(g, `(()=>{const o=[];for(let i=0;i<60;i++){G.n.q=i%20;G.stories=0;G.con=[{id:i+1,nm:"A B",job:i%2?"retired postal worker":"home-care aide",town:"Oakdale",iss:"wel",mood:0}];G.inbox=[];for(let j=0;j<8&&!G.inbox.length;j++)genCon();for(const x of G.inbox)if(x.k==="con"&&!x.sub)o.push([i%2,x.body])}return o})()`);
  for (const [r, b] of T) if (r) { old++; assert.doesNotMatch(b, /shift|two jobs|My hours|small raise/); } else { work++; assert.doesNotMatch(b, /My pension|My check/); }
  assert.ok(old > 5 && work > 5, `${old} and ${work}`);
});
