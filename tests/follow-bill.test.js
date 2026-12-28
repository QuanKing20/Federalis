"use strict";
// Following a bill all the way: the card, the chair's amendment decision, the signing moment, and the sources the rules come from.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function setup(hostile) {
  const g = load();
  g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Fb QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  for (let i = 0; i < 4; i++) g.run("tick()");
  g.run(`(()=>{const c=pch(),src=G.bills.find(x=>x.p&&x.p.length&&x.lvl=="S");const b=mkB("Fb Act",JSON.parse(JSON.stringify(src.p)),{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,c,false);
   b.pass[c]=1;b.ver[c]=b.p;G.fbT=b.id;afterPass(b,c,b.p);const C=cmte(b.ch,b.cm);let n=0;
   for(const id of C.mem){const m=who(id);if(m&&!m.P&&id!=C.chair&&n<${hostile}){m.ideo=5;n++}}})()`);
  return g;
}
const BILL = g => J(g, `(()=>{const b=G.bills.concat(G.done).find(x=>x.id==G.fbT);return {st:b.st,ch:b.ch,fba:b.fba,last:b.hist.slice(-2).map(h=>h.t)}})()`);
const CARDS = (g, sub) => J(g, `G.inbox.filter(i=>i.sub=="${sub}"&&i.bill==G.fbT).map(i=>({id:i.id,st:i.st,t:i.t,body:i.body,opts:i.opts.map(o=>o.id)}))`);

test("one card follows the bill into the second chamber and names its carrier and chair", () => {
  const g = setup(0);
  g.run("fbTick()");
  const c = CARDS(g, "fb");
  assert.equal(c.length, 1, "exactly one Following card");
  const who = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT)||G.done.find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);return {car:who(b.carry).nm,chair:who(C.chair).nm}})()`);
  assert.ok(c[0].body.includes(who.car), "names the carrier: " + c[0].body);
  assert.ok(/\bChair /.test(c[0].body) && c[0].body.includes(who.chair), "names the chair: " + c[0].body);
  g.run("tick()"); g.run("tick()");
  const all = CARDS(g, "fb");
  assert.ok(all.filter(x => x.st === "open").length <= 1, "never two open Following cards for one bill");
});
test("the chair offers an amendment only when it would win the committee, and the player decides", () => {
  const g = setup(3);
  g.run("tick()");
  const c = CARDS(g, "fbam");
  assert.equal(c.length, 1, "the chair's offer appears");
  assert.deepEqual(c[0].opts, ["fbyes", "fbno"]);
  assert.match(c[0].body, /committee votes it needs/);
  assert.equal(BILL(g).st, "committee", "the bill waits for the answer");
  g.run(`inboxAct(${c[0].id},"fbyes")`);
  assert.equal(BILL(g).fba, 1);
  g.run("tick()");
  const b = BILL(g);
  assert.equal(b.st, "calendar", JSON.stringify(b));
  assert.match(b.last.join(" "), /offered an amendment/);
});
test("holding the text lets the committee vote on it as filed, and the record says so", () => {
  const g = setup(3);
  g.run("tick()");
  const c = CARDS(g, "fbam")[0];
  g.run(`inboxAct(${c.id},"fbno")`);
  g.run("tick()");
  const b = BILL(g);
  assert.equal(b.st, "dead", JSON.stringify(b));
  assert.match(b.last.join(" "), /you held your text/);
});
test("no answer for a quarter means the staff accepts the amendment", () => {
  const g = setup(3);
  g.run("tick()"); g.run("tick()");
  assert.equal(BILL(g).fba, 1);
  assert.notEqual(BILL(g).st, "committee");
});
test("with no hostile committee there is no amendment card", () => {
  const g = setup(0);
  g.run("tick()");
  assert.equal(CARDS(g, "fbam").length, 0);
});
test("a signing moment for the player's own bill names the people behind it", () => {
  const g = setup(0);
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.fin=JSON.parse(JSON.stringify(b.p));b.st="exec";const ex=G.gov;ex.p=b.sp.p;ex.ideo=bv(b,b.fin).i;
   G.dl=G.dl.filter(d=>!(d.k=="sign"&&d.bill==b.id));G.mm=[];execStep(b);const m=G.mm.find(x=>x.k=="law"+b.id);return {st:b.st,m:m&&m.lines.map(l=>l.join(" ")),car:who(b.carry).nm}})()`);
  assert.equal(r.st, "law");
  assert.ok(r.m, "a moment was queued");
  assert.ok(r.m.some(l => /The people behind it/.test(l) && l.includes(r.car)), JSON.stringify(r.m));
});
test("others' bills and executive requests get no recall row", () => {
  const g = setup(0);
  assert.equal(g.run(`fbRow({req:1,sp:{id:0}})`), null);
  assert.equal(g.run(`fbRow({sp:{id:9}})`), null);
});
test("the rules shown match the sources read", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0');
  // Book of the States 2023 table: majority in 6 states, three-fifths in 7, two-thirds in the other 36 (read 2026-12-28).
  const c = J(g, `(()=>{let a=0,t=0;for(const s of Object.keys(OVR)){if(OVR[s][0]==1)a++;if(OVR[s][0]==3)t++}return {a,t}})()`);
  assert.equal(c.a, 6); assert.equal(c.t, 7);
  assert.match(g.run('ovLab("USH")'), /two-thirds of those present and voting/); // Constitution Art. I §7
  const doc = fs.readFileSync(path.join(__dirname, "..", "docs", "research", "following-a-bill.md"), "utf8");
  for (const s of ["ten days (Sundays excepted)", "law.cornell.edu/constitution/articlei", "bookofthestates.org/tables/2023-3-16", "Deliberate simplifications"]) assert.ok(doc.includes(s), s);
});
test("a veto moment for the player's own bill names the people behind it", () => {
  const g = setup(0);
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.fin=JSON.parse(JSON.stringify(b.p));b.st="exec";const x=G.gov;x.p=b.sp.p=="D"?"R":"D";x.ideo=bv(b,b.fin).i+3;
   b.rc=chs(false).map(ch=>{const n=members(ch).length;return{q:dt(),ch,kind:"passage",y:Math.ceil(n*.52),n:Math.floor(n*.48),p:0,nv:0}});
   G.dl=G.dl.filter(d=>!(d.k=="sign"&&d.bill==b.id));G.mm=[];execStep(b);const m=G.mm.find(x=>x.k=="veto"+b.id);return {st:b.st,m:m&&m.lines.map(l=>l.join(" ")),car:who(b.carry).nm}})()`);
  assert.ok(r.m, "a veto moment was queued: " + r.st);
  assert.ok(r.m.some(l => /The people behind it/.test(l) && l.includes(r.car)), JSON.stringify(r.m));
});
