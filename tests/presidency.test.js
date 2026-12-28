// The presidential desk (docs/research/presidential-desk-1228.md): no resident casework for the President, governors who call Washington, cabinet clashes between named secretaries.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const json = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const pres = (sd = 77, pt = "D") => { const g = load(); g.run(`newGame({st:"OH",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`G.off=2;syncSeat();setExec('pres',G.me);G.cap=4;tick(1);xNomAll('F');G.cap=4`); return g; };
const open = (g, k) => g.run(`(()=>{const s=sxOpen().find(x=>x.k=='${k}');if(!s)return null;sxAsk(s,0);const it=G.inbox.find(i=>i.st=='open'&&i.sid==s.id);return JSON.stringify({id:s.id,stg:s.stg,due:s.due,ask:s.askId,opts:it?it.opts.map(o=>o.id):[]})})()`);
const decide = (g, k, oid) => { const o = JSON.parse(open(g, k)); return g.run(`sxDo(${o.id},'${oid}',${o.stg},${o.due},${JSON.stringify(o.ask)})`); };
const mkPgv = (g, st, u) => { g.run(`G.S.${st}.u=G.n.u+${u}`); g.run(`(()=>{const s=STY.pgv.mk('${st}',{k:'jobs',w:1,du:${u}});s.t=STY.pgv.title(s)})()`); };

test("the President's desk carries no resident letters, casework or delegation meetings", () => {
  for (const sd of [11, 22, 33]) { const g = pres(sd); let bad = 0;
    for (let i = 0; i < 6; i++) { g.run("G.cap=4;tick(1)"); if (g.run("G.off") !== 2) break;
      bad += json(g, "G.inbox.filter(i=>i.k=='con'||i.sub=='deleg'||(i.k=='sx'&&/^Constituent case/.test(i.t))).length"); }
    assert.equal(bad, 0, "seed " + sd);
    assert.equal(json(g, "G.sx.st.filter(s=>s.k=='con').length"), 0, "no casework story for the President"); }
});
test("a governor still gets letters from residents", () => {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:77,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`G.off=1;syncSeat();setExec('gov',G.me);G.cap=4;tick(1);xNomAll('S')`);
  let n = 0; for (let i = 0; i < 8; i++) { g.run("G.cap=4;tick(1)"); n += json(g, "G.inbox.filter(i=>i.k=='con'||(i.k=='sx'&&/^Constituent case/.test(i.t))).length"); }
  assert.ok(n > 0, "governors keep the local desk");
});
test("governor on the line: a grant moves federal money, the state treasury and the governor's memory; a report follows", () => {
  const g = pres(); const r0 = g.run("R");
  mkPgv(g, "TX", 1.2); assert.equal(g.run("R"), r0, "creating the call draws no random numbers");
  const before = json(g, "({res:G.S.TX.res,bp:G.F.bp||0,rel:relPeek(sxGov('TX')),amt:sxOpen().find(s=>s.k=='pgv').d.amt})");
  assert.ok(before.amt >= 10);
  assert.deepEqual(JSON.parse(open(g, "pgv")).opts.slice(0, 6), ["grant", "visit", "sec", "refer", "no", "ign"]);
  const res = decide(g, "pgv", "grant"); assert.match(res, /federal money and adds to the deficit/);
  const after = json(g, "({res:G.S.TX.res,bp:G.F.bp,rel:relPeek(sxGov('TX'))})");
  assert.equal(after.res, before.res + before.amt); assert.ok(after.bp > before.bp, "federal ledger charged"); assert.ok(after.rel > before.rel, "the governor remembers");
  for (let i = 0; i < 4; i++) g.run("G.cap=4;tick(1)");
  const out = json(g, "G.sx.hist.filter(h=>h.k=='pgv').map(h=>h.out)"); assert.equal(out.length, 1); assert.match(out[0], /unemployment rate is/);
});
test("governor on the line: refusing is remembered, ignoring costs more than answering", () => {
  const a = pres(); mkPgv(a, "TX", 1); const r0 = json(a, "relPeek(sxGov('TX'))"); decide(a, "pgv", "no"); assert.ok(json(a, "relPeek(sxGov('TX'))") < r0 - 3);
  const b = pres(); mkPgv(b, "TX", 1); const q0 = json(b, "relPeek(sxGov('TX'))"); for (let i = 0; i < 5; i++) b.run("G.cap=4;tick(1)");
  assert.ok(json(b, "relPeek(sxGov('TX'))") < q0, "an unanswered call is a slight"); assert.match(json(b, "G.sx.hist.find(h=>h.k=='pgv').out"), /left to manage on its own/);
});
test("governor on the line: a visit needs a schedule slot and the call ends if you leave office", () => {
  const g = pres(); mkPgv(g, "TX", 1); g.run("G.cap=0"); const o = JSON.parse(open(g, "pgv"));
  assert.equal(g.run(`sxDo(${o.id},'visit',${o.stg},${o.due},${JSON.stringify(o.ask)})`), "", "no slot, no visit");
  g.run("G.off=-1"); g.run("G.cap=4;tick(1)"); assert.ok(!g.run("sxOpen().some(s=>s.k=='pgv')"));
});
test("cabinet clash: backing one secretary helps that department, hurts the other and is remembered by both", () => {
  const g = pres(22); let s = null; for (let i = 0; i < 6 && !s; i++) { g.run("G.cap=4;tick(1)"); s = g.run("sxOpen().find(x=>x.k=='pcl')?sxOpen().find(x=>x.k=='pcl').id:null"); }
  assert.ok(s, "a clash arises");
  const b = json(g, `(()=>{const s=sxOpen().find(x=>x.k=='pcl'),A=agOf('F',s.d.ag[0]),B=agOf('F',s.d.ag[1]);return{ha:s.cast.a.id,hb:s.cast.b.id,ahx:A.hx,bmor:B.mor,ra:relPeek(who(s.cast.a.id)),rb:relPeek(who(s.cast.b.id))}})()`);
  decide(g, "pcl", "a");
  const a = json(g, `(()=>{const s=sxOpen().find(x=>x.k=='pcl'),A=agOf('F',s.d.ag[0]),B=agOf('F',s.d.ag[1]);return{ahx:A.hx,bmor:B.mor,ra:relPeek(who(s.cast.a.id)),rb:relPeek(who(s.cast.b.id))}})()`);
  assert.ok(a.ahx > b.ahx); assert.ok(a.bmor < b.bmor); assert.ok(a.ra > b.ra); assert.ok(a.rb < b.rb);
  for (let i = 0; i < 4; i++) g.run("G.cap=4;tick(1)");
  assert.match(json(g, "G.sx.hist.find(h=>h.k=='pcl').out"), /won the argument/);
});
test("cabinet clash: replacing a secretary opens a nomination; leaving it alone makes it public, then someone resigns", () => {
  const g = pres(22); for (let i = 0; i < 6 && !g.run("sxOpen().some(x=>x.k=='pcl')"); i++) g.run("G.cap=4;tick(1)");
  const ag = json(g, "sxOpen().find(x=>x.k=='pcl').d.ag"); const o = JSON.parse(open(g, "pcl"));
  const h = g.run(`G.ex.ag.F.filter(a=>a.head&&${JSON.stringify(ag)}.includes(a.id)).length`); assert.equal(h, 2);
  decide(g, "pcl", "fire"); assert.ok(g.run(`G.ex.nom.some(n=>n.l=='F'&&${JSON.stringify(ag)}.includes(n.ag)&&(n.st=='pick'||n.st=='vote'))||G.ex.ag.F.some(a=>${JSON.stringify(ag)}.includes(a.id)&&!a.head)`), "a post is open");
  const w = pres(22); for (let i = 0; i < 6 && !w.run("sxOpen().some(x=>x.k=='pcl')"); i++) w.run("G.cap=4;tick(1)");
  const sid = w.run("sxOpen().find(x=>x.k=='pcl').id"); const heads = json(w, "sxOpen().find(x=>x.k=='pcl').d.ag.map(i=>agOf('F',i).head)");
  for (let i = 0; i < 6; i++) w.run("G.inbox.forEach(i=>{if(i.st=='open')i.st='expired'});G.cap=4;tick(1)");
  assert.match(json(w, `G.sx.hist.find(h=>h.id==${sid}).out`), /resigned from|left their post|changed hands/);
  assert.ok(json(w, `G.sx.st.find(s=>s.id==${sid}).log.some(l=>/reached the papers/.test(l.t))`), "the feud went public before anyone resigned");
});
test("the same seed gives the same presidential stories", () => {
  const run = () => { const g = pres(33); for (let i = 0; i < 5; i++) g.run("G.cap=4;tick(1)"); return json(g, "G.sx.st.filter(s=>s.k=='pgv'||s.k=='pcl').map(s=>[s.k,s.id,s.t])"); };
  assert.deepEqual(run(), run()); assert.ok(run().length > 0);
});
