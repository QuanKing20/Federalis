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
  const g = pres(22); const s = forceMk(g, "pcl", "pcPairs()[0]");
  assert.ok(s, "a clash arises");
  const b = json(g, `(()=>{const s=sxOpen().find(x=>x.k=='pcl'),A=agOf('F',s.d.ag[0]),B=agOf('F',s.d.ag[1]);return{ha:s.cast.a.id,hb:s.cast.b.id,ahx:A.hx,bmor:B.mor,ra:relPeek(who(s.cast.a.id)),rb:relPeek(who(s.cast.b.id))}})()`);
  decide(g, "pcl", "a");
  const a = json(g, `(()=>{const s=sxOpen().find(x=>x.k=='pcl'),A=agOf('F',s.d.ag[0]),B=agOf('F',s.d.ag[1]);return{ahx:A.hx,bmor:B.mor,ra:relPeek(who(s.cast.a.id)),rb:relPeek(who(s.cast.b.id))}})()`);
  assert.ok(a.ahx > b.ahx); assert.ok(a.bmor < b.bmor); assert.ok(a.ra > b.ra); assert.ok(a.rb < b.rb);
  for (let i = 0; i < 4; i++) g.run("G.cap=4;tick(1)");
  assert.match(json(g, "G.sx.hist.find(h=>h.k=='pcl').out"), /won the argument/);
});
test("cabinet clash: replacing a secretary opens a nomination; leaving it alone makes it public, then someone resigns", () => {
  const g = pres(22); forceMk(g, "pcl", "pcPairs()[0]");
  const ag = json(g, "sxOpen().find(x=>x.k=='pcl').d.ag"); const o = JSON.parse(open(g, "pcl"));
  const h = g.run(`G.ex.ag.F.filter(a=>a.head&&${JSON.stringify(ag)}.includes(a.id)).length`); assert.equal(h, 2);
  decide(g, "pcl", "fire"); assert.ok(g.run(`G.ex.nom.some(n=>n.l=='F'&&${JSON.stringify(ag)}.includes(n.ag)&&(n.st=='pick'||n.st=='vote'))||G.ex.ag.F.some(a=>${JSON.stringify(ag)}.includes(a.id)&&!a.head)`), "a post is open");
  const w = pres(22); forceMk(w, "pcl", "pcPairs()[0]");
  const sid = w.run("sxOpen().find(x=>x.k=='pcl').id"); const heads = json(w, "sxOpen().find(x=>x.k=='pcl').d.ag.map(i=>agOf('F',i).head)");
  for (let i = 0; i < 6; i++) w.run("G.inbox.forEach(i=>{if(i.st=='open')i.st='expired'});G.cap=4;tick(1)");
  assert.match(json(w, `G.sx.hist.find(h=>h.id==${sid}).out`), /resigned from|left their post|changed hands/);
  assert.ok(json(w, `G.sx.st.find(s=>s.id==${sid}).log.some(l=>/reached the papers/.test(l.t))`), "the feud went public before anyone resigned");
});
test("the same seed gives the same presidential stories", () => {
  const run = () => { const g = pres(33); for (let i = 0; i < 5; i++) g.run("G.cap=4;tick(1)"); return json(g, "G.sx.st.filter(s=>s.k=='pgv'||s.k=='pcl').map(s=>[s.k,s.id,s.t])"); };
  assert.deepEqual(run(), run()); assert.ok(run().length > 0);
});

// ---- Congress, agenda and pardon follow-ups
const reqBill = g => { g.run(`TXT="Raise sales tax by 0.2 points";ICH="USH";an()`); g.run("intro()"); return g.run("G.bills.find(b=>b.req).id"); };
const forceMk = (g, k, arg) => g.run(`(()=>{sxOpen().filter(x=>x.k=='${k}').forEach(x=>sxEnd(x));const s=STY.${k}.mk(${arg});s.t=STY.${k}.title(s);return s.id})()`);
test("the count on your bill names the leader and the swing votes, and a call moves a vote or says no", () => {
  const g = pres(); const id = reqBill(g); for (let i = 0; i < 2; i++) g.run("G.cap=4;tick(1)");
  const bid = g.run("G.bills.find(b=>b.req)&&G.bills.find(b=>b.req).id"); assert.ok(bid, "the request is still moving");
  const r0 = g.run("R"); forceMk(g, "pcn", "G.bills.find(b=>b.req)"); assert.equal(g.run("R"), r0, "no random draws");
  const s = json(g, "(()=>{const s=sxOpen().find(x=>x.k=='pcn');return{t:s.t,why:s.why,cast:Object.keys(s.cast)}})()");
  assert.match(s.t, /The count on “/); assert.match(s.why, /Yea, \d+ Nay/); assert.ok(s.cast.includes("l"), "the leader is named");
  const opts = JSON.parse(open(g, "pcn")).opts; assert.ok(opts.includes("pub") && opts.includes("ld"));
  assert.ok(opts.includes("ca"), "the nearest swing member can be called");
  const rel0 = json(g, "relPeek(who(sxOpen().find(x=>x.k=='pcn').cast.a.id))"); decide(g, "pcn", "ca");
  assert.ok(json(g, "relPeek(who(sxOpen().find(x=>x.k=='pcn').cast.a.id))") > rel0, "the call is remembered");
  decide(g, "pcn", "pub"); assert.ok(json(g, "G.bills.find(b=>b.req).hist.some(h=>h.ev=='rally')"), "going public is recorded on the bill");
});
test("a promise to sign a swing member's bill is a real deal that is kept or broken at your desk", () => {
  const g = pres(); reqBill(g); for (let i = 0; i < 2; i++) g.run("G.cap=4;tick(1)");
  forceMk(g, "pcn", "G.bills.find(b=>b.req)");
  g.run("(()=>{const m=who(sxOpen().find(x=>x.k=='pcn').cast.a.id);for(const x of G.bills.filter(b=>!b.req&&b.sp.id&&b.st!='dead'&&b.st!='law')){x.sp={id:m.id,p:m.p};if(tradeFor(m))break}})()");
  const opts = JSON.parse(open(g, "pcn")).opts; assert.ok(opts.includes("ta"), "the offer to sign is on the card");
  const n0 = json(g, "G.dl.length"); decide(g, "pcn", "ta"); assert.ok(json(g, "G.dl.length") > n0, "deals were recorded");
  assert.ok(json(g, "G.dl.some(d=>d.k=='sign'&&d.by=='me'&&d.mid==who(sxOpen().find(x=>x.k=='pcn').cast.a.id).id)"), "a signing promise was recorded");
});
test("your agenda: leaders are named and drafting a bill opens the drafting desk", () => {
  const g = pres(); forceMk(g, "pag", ""); const s = json(g, "(()=>{const s=sxOpen().find(x=>x.k=='pag');return{t:s.t,why:s.why}})()");
  assert.match(s.t, /^Your agenda in Congress: /); assert.match(s.why, /runs the U\.S\. House/);
  const res = decide(g, "pag", "bill"); assert.match(res, /drafting desk is open with “Increase \w+ spending by 5%”/); assert.equal(g.run("tab"), "Draft");
});
test("a pardon that goes wrong comes back to the desk as your decision; pausing clemency stops new petitions", () => {
  const g = pres(); g.run("pub('ethics',0,'x')");
  g.run(`G.ex.cr.push({k:'pdn',due:G.n.q,l:'F',pn:{nm:'Ora Vance',off:'wire fraud',vio:0,yrs:10,srv:5,good:false,vic:true},full:true})`);
  // find a quarter whose roll is bad, as exClemReport uses hn(q*13+srv,98)
  let found = false; for (let i = 0; i < 40 && !found; i++) { g.run(`for(let k=0;k<12;k++)G.ex.cr.push({k:'pdn',due:G.n.q+1,l:'F',pn:{nm:'Ora Vance',off:'wire fraud',vio:1,yrs:10,srv:3+k+${i}*12,good:false,vic:true},full:true});G.cap=4;tick(1)`);
    found = g.run("sxOpen().some(s=>s.k=='pcb')"); }
  assert.ok(found, "a bad outcome reaches the desk"); assert.match(json(g, "sxOpen().find(s=>s.k=='pcb').t"), /Ora Vance, whom you freed, is back in court/);
  assert.ok(JSON.parse(open(g, "pcb")).opts.includes("pause")); decide(g, "pcb", "pause");
  assert.ok(g.run("G.ex.clx>G.n.q"), "clemency is paused"); const before = json(g, "G.inbox.filter(i=>i.sub=='pdn').length");
  for (let i = 0; i < 4; i++) g.run("G.cap=4;tick(1)"); assert.equal(json(g, "G.inbox.filter(i=>i.sub=='pdn').length"), before, "no new petitions while paused");
});
test("a disaster request names the state and its governor", () => {
  const g = pres(); g.run("exDisaster('WV','Flood',3.2)"); const it = json(g, "G.inbox.find(i=>i.sub=='fda')");
  assert.equal(it.t, "West Virginia asks for disaster aid"); assert.match(it.body, /^Gov\. .+ \([DR]\) of West Virginia reports/);
});
test("people you choose between for the cabinet get faces when the list is made, and the unchosen are released sooner", () => {
  const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js"), run = runtime(ROOT, FLAGS);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:77,nm:"Dana Whitfield",start:"office",age:55});G.intro=0;MN.on=0;G.inbox=[];G.off=2;syncSeat();setExec('pres',G.me);G.cap=4;try{tick(1)}catch(e){}`);
  assert.ok(run("castOn()"), "casting is on in the shipped build");
  run("G.ex.ag.F.forEach(a=>{if(a.head)vacate('F',a,'resigned','test')})");
  const J = c => JSON.parse(run(`JSON.stringify(${c})`));
  const noms = J("G.ex.nom.filter(n=>n.l=='F'&&n.st=='pick').map(n=>n.cands.map(c=>[c.id,G.cast.f[c.id]!=null]))");
  assert.ok(noms.length >= 7, "every department has a list: " + noms.length); assert.ok(noms.every(l => l.length === 3 && l.every(x => x[1])), "every candidate has a face");
  assert.equal(J("castStats().knownGaps"), 0);
  const n = J("(()=>{const n=G.ex.nom.find(n=>n.l=='F'&&n.st=='pick');return{id:n.id,c:n.cands.map(c=>c.id)}})()");
  assert.ok(n.c.every(id => run(`G.cast.met[${id}]===1`)));
  run(`appoint(${n.id},0)`); assert.ok(run(`G.cast.met[${n.c[0]}]===1`), "the chosen one stays known"); assert.ok(n.c.slice(1).every(id => run(`G.cast.met[${id}]===undefined`)), "the others are released");
});
const gov = (sd = 77) => { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`G.off=1;syncSeat();setExec('gov',G.me);G.cap=4;tick(1);xNomAll('S');G.cap=4`); return g; };
test("governors get the same Congress-level desk against their own legislature", () => {
  const g = gov(); forceMk(g, "pag", ""); const s = json(g, "(()=>{const s=sxOpen().find(x=>x.k=='pag');return{t:s.t,why:s.why}})()");
  assert.match(s.t, /^Your agenda in the legislature: /); assert.match(s.why, /runs the State (House|Senate)/);
  g.run(`TXT="Raise sales tax by 0.2 points";ICH=introOpts()[0];an()`); g.run("intro()"); assert.ok(g.run("G.bills.some(b=>b.req&&b.lvl=='S')"), "a request to the state legislature exists");
  for (let i = 0; i < 2; i++) g.run("G.cap=4;tick(1)");
  forceMk(g, "pcn", "G.bills.find(b=>b.req&&b.lvl=='S')"); assert.match(json(g, "sxOpen().find(x=>x.k=='pcn').why"), /State (House|Senate) count/);
  assert.ok(JSON.parse(open(g, "pcn")).opts.includes("pub"));
});
test("governors' cabinet clashes name state directors", () => {
  const g = gov(22); let s = null; for (let i = 0; i < 8 && !s; i++) { g.run("G.cap=4;tick(1)"); s = g.run("sxOpen().some(x=>x.k=='pcl')"); }
  if (!s) { g.run("(()=>{const q=pcPairs()[0];const t=STY.pcl.mk(q);t.t=STY.pcl.title(t)})()"); }
  assert.match(json(g, "sxOpen().find(x=>x.k=='pcl').why"), /Director|Commissioner|Attorney General/);
});

// ---- Round 3: pacing, bill on the desk, Senate fight, agenda card
test("a bill on the desk gets a showdown card that sets the real decision", () => {
  const g = pres(77); reqBill(g);
  g.run(`(()=>{const b=G.bills.find(b=>b.req);b.req=false;b.st="exec";b.wait=true;b.fin=b.p;})()`);
  g.run("PDF=true"); const n0 = g.run("pvAwait().length"); assert.equal(n0, 1, "the bill is awaiting a decision");
  forceMk(g, "pvs", "pvAwait()[0]"); assert.match(json(g, "sxOpen().find(x=>x.k=='pvs').t"), /is on your desk/);
  decide(g, "pvs", "veto"); assert.equal(g.run("G.act['x'+G.bills.find(b=>b.st=='exec').id]"), 0);
  decide(g, "pvs", "sign"); assert.equal(g.run("G.act['x'+G.bills.find(b=>b.st=='exec').id]"), 1);
});
test("a Senate fight opens when the other party runs the Senate, and a call changes the outlook for real", () => {
  const g = pres(77); g.run(`G.ld.USS.maj=G.me.p==="D"?"R":"D";G.ex.ag.F.forEach(a=>{if(a.head&&a.id===G.ex.ag.F[0].id)vacate('F',a,'resigned','test')});G.cap=4`);
  const n = json(g, "pnOpen().map(n=>n.id)"); assert.ok(n.length >= 1, "a vacancy has a list");
  g.run("PDF=true"); const hard = g.run("pnOpen().filter(n=>pnHard(n)).length");
  const mk = hard > 0 ? "pnOpen().find(n=>pnHard(n))" : "pnOpen()[0]";
  forceMk(g, "pnf", mk); assert.match(json(g, "sxOpen().find(x=>x.k=='pnf').t"), /^The Senate and your .+ nominee$/);
  const o = JSON.parse(open(g, "pnf")); assert.ok(o.opts.includes("first") && o.opts.includes("pub"));
  decide(g, "pnf", "first"); assert.ok(g.run("!G.ex.nom.some(n=>n.id==" + n[0] + "&&n.st=='pick')"), "the nomination moved on");
});
test("the agenda card for a President is about the agenda and Congress, not about a bill drafted by a legislator", () => {
  const g = pres(77); reqBill(g);
  g.run(`post("sto",{key:"pl77",tab:"Draft",t:"Your platform is slipping on taxes",body:"x",opts:[{id:"a",l:"a"}]})`);
  const it = json(g, "G.inbox.find(i=>i.key=='pl77')"); assert.match(it.t, /^The agenda you ran on: /); assert.match(it.body, /request of yours (is|are) before Congress|Nothing you asked for/);
  assert.deepEqual(it.opts.map(o => o.id), ["go", "ok"]);
  const gv = pres(78); gv.run(`G.off=1;syncSeat();setExec('gov',G.me);post("sto",{key:"pl78",tab:"Draft",t:"Your platform is slipping on taxes",body:"x",opts:[{id:"a",l:"a"}]})`);
  assert.doesNotMatch(json(gv, "G.inbox.find(i=>i.key=='pl78').t"), /^The agenda you ran on/);
});
test("over many careers the main presidential matters come up within the first two years", () => {
  // Seeds 100 to 123 read by hand on 2026-12-30: the count comes up in 16 of 24 careers (21 of 24 before bills moved at the real pace). It was 0 of 8 while a requested bill skipped its quarter on the calendar.
  const seen = { pgv: 0, pcl: 0, pcn: 0 }, N = 8;
  for (let sd = 108; sd < 108 + N; sd++) { const g = pres(sd); reqBill(g); const got = new Set();
    for (let i = 0; i < 8; i++) { g.run("G.en=null;G.cap=4;G.inbox.forEach(i=>{if(i.st=='open')i.st='expired'});try{tick(1)}catch(e){}"); if (g.run("G.off") !== 2) g.run("G.off=2;syncSeat();setExec('pres',G.me)");
      json(g, "G.sx.st.map(s=>s.k)").forEach(k => got.add(k)); }
    for (const k of Object.keys(seen)) if (got.has(k)) seen[k]++; }
  assert.ok(seen.pgv >= N - 1, "Governor on the line: " + seen.pgv + "/" + N); assert.ok(seen.pcl >= N * .6, "Cabinet clash: " + seen.pcl + "/" + N); assert.ok(seen.pcn >= N * .6, "Count on your bill: " + seen.pcn + "/" + N);
});
test("presidencies do not all open the same way: the order and timing of matters differ between careers", () => {
  const seqs = new Set();
  for (let sd = 400; sd < 408; sd++) { const g = pres(sd); reqBill(g); const first = {};
    for (let i = 0; i < 6; i++) { g.run("G.en=null;G.cap=4;try{tick(1)}catch(e){}"); if (g.run("G.off") !== 2) g.run("G.off=2;syncSeat();setExec('pres',G.me)");
      json(g, "G.sx.st.map(s=>[s.k,s.q])").forEach(([k, q]) => { if (/^p(gv|cl|cn|ag|vs)$/.test(k) && first[k] == null) first[k] = q; }); }
    seqs.add(Object.entries(first).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(e => e.join("")).join(" ")); }
  assert.ok(seqs.size >= 4, "distinct openings: " + seqs.size + " " + [...seqs].join(" | "));
});
test("clemency petitions differ between careers: other people, other quarters", () => {
  const seqs = new Set();
  for (let sd = 500; sd < 505; sd++) { const g = pres(sd); const seen = [];
    for (let i = 0; i < 40; i++) { g.run("G.en=null;G.cap=4;G.inbox.forEach(i=>{if(i.st=='open')i.st='expired'});try{exClemency()}catch(e){};G.n.q++"); }
    seqs.add(json(g, "G.inbox.filter(i=>i.sub=='pdn').map(i=>i.pn.nm+'@'+i.key)").join(",")); }
  assert.equal(seqs.size, 5, "five careers, five different petition lists"); assert.ok([...seqs].every(x => x.length > 0), "each has petitions");
});
test("the first two quarters of a presidency bring no company-closing cards", () => {
  const g = pres(77); g.run("G.sx.st.forEach(s=>{if(s.k=='clo')sxEnd(s)})"); g.run("G.n.q+=0");
  assert.equal(json(g, "STY.clo.scan().length"), 0, "no closings are offered at the start of the presidency");
  g.run("G.n.q+=3"); g.run("for(const st in G.S){const e=G.S[st].ec;e.ind.forEach(z=>{z.m=-5;z.d=0})}");
  assert.ok(json(g, "STY.clo.scan().length") > 0, "later they are");
});
test("the agenda card closes with the actual state of the agenda", () => {
  let ck = 0; const card = (g) => { ck++; g.run(`post("sto",{key:"plX${ck}",tab:"Draft",t:"Your platform is slipping on taxes",body:"x",opts:[{id:"a",l:"a"}]})`); return json(g, `G.inbox.find(i=>i.key=='plX${ck}').body`); };
  const g = pres(77); const none = card(g); assert.match(none, /Critics say the promises were only words\.$/);
  reqBill(g); const live = card(g); assert.match(live, /Your lead request (is still in committee|is waiting|is in conference|has passed|is still moving)/);
  g.run("(()=>{const b=G.bills.find(b=>b.req);b.st='dead';G.bills=G.bills.filter(x=>x!==b);(G.done=G.done||[]).push(b)})()"); const dead = card(g);
  assert.match(dead, /Congress killed what you asked for/); assert.notEqual(none, live); assert.notEqual(live, dead);
});
test("a save from before the per-career number keeps its petitions, pardons and cases, and loads the same way twice", () => {
  const g = pres(77); g.run(`G.ex.cr.push({k:'pdn',due:G.n.q+1,l:'F',pn:{nm:'Ora Vance',off:'wire fraud',vio:1,yrs:10,srv:7,good:false,vic:true},full:true});delete G.sx.ps;exClemency()`);
  const petitions = json(g, "G.inbox.filter(i=>i.sub=='pdn').map(i=>i.pn.nm)"); const text = g.run("saveText()");
  const after = () => { const h = load(); h.run(`render=function(){}`); h.run(`(()=>{const r=loadText(${JSON.stringify(text)});return typeof r==='string'?r:'ok'})()`);
    assert.equal(h.run("careerSalt()"), 0, "an old save has no number, so rolls resolve as before");
    assert.ok(json(h, "G.ex.cr.some(c=>c.pn&&c.pn.nm=='Ora Vance')"), "the pardon granted earlier is still pending with its own name");
    for (let i = 0; i < 4; i++) h.run("G.en=null;G.cap=4;try{tick(1)}catch(e){}");
    return json(h, "[G.inbox.filter(i=>i.sub=='pdn'||i.sub=='frd').map(i=>[i.t,i.key]),(G.news||[]).filter(n=>/pardon|clemency|commute/i.test(n.h||'')).map(n=>n.h),G.sx.st.filter(s=>s.k=='pcb').map(s=>s.t),G.ex.cr.map(c=>[c.k,c.due,c.pn&&c.pn.nm])]"); };
  const a = after(), b = after(); assert.deepEqual(a, b, "the same save gives the same results");
  assert.equal(g.run("G.sx.ps===undefined"), true);
  const fresh = pres(78); assert.ok(fresh.run("G.sx.ps>0"), "a new career carries its own number");
});
test("taking office hands the old seat's company closings and casework over, with a line saying who took them", () => {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:91,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  g.run("for(const st in G.S){const e=G.S[st].ec;e.ind.forEach(z=>{z.m=-5;z.d=0})}");
  for (let i = 0; i < 6 && !g.run("sxOpen().some(s=>s.k=='clo')"); i++) g.run("G.en=null;G.cap=4;try{tick(1)}catch(e){}");
  const n = g.run("sxOpen().filter(s=>s.k=='clo').length"); assert.ok(n >= 1, "the legislator has company closings open: " + n);
  g.run("G.off=2;syncSeat();setExec('pres',G.me)");
  assert.equal(g.run("sxOpen().filter(s=>s.k=='clo').length"), 0, "none are left on the President's desk");
  assert.match(json(g, "G.sx.hist.find(h=>h.k=='clo').out"), /took this file over from your old office/);
});
test("a career from before the per-career number still gets casework as President, so its random stream and court outcomes stay as they were", () => {
  const old = pres(77); old.run("delete G.sx.ps"); const fresh = pres(77);
  const drawn = g => { const r0 = g.run("R"); g.run("G.inbox=[];G.off=2;try{genCon()}catch(e){}"); return g.run("R") !== r0; };
  assert.equal(drawn(old), true, "an old save still draws its casework letter");
  assert.equal(drawn(fresh), false, "a new career draws nothing for it");
});

// ---- A crisis abroad
const crisis = (sd = 77, ty = "border") => { const g = pres(sd); g.run("G.cap=4;G.F&&(G.F.dfx=1)");
  g.run(`(()=>{sxOpen().filter(x=>x.k=='frc').forEach(x=>sxEnd(x));const s=STY.frc.mk();s.t=STY.frc.title(s);return s.id})()`); return g; };
const askOf = g => json(g, "(()=>{const s=sxOpen().find(x=>x.k=='frc');const a=STY.frc.ask(s);return{t:a.t,body:a.body,opts:a.opts.map(o=>o.id),d:s.d}})()");
test("a crisis abroad names advisers who disagree, the agencies' confidence, and the law on sending forces", () => {
  const g = crisis(); const a = askOf(g);
  assert.ok(a.d.adv && a.d.adv.h !== a.d.adv.d, "two different advisers, one hawk and one dove");
  assert.match(a.body, /intelligence agencies report (high|moderate|low) confidence/);
  assert.match(a.body, /Attorney General .+ within 48 hours, and sixty days/);
  assert.match(a.body, /consult Congress before sending forces/);
  assert.ok(a.opts.includes("cons") && a.opts.includes("intel") && a.opts.includes("deploy"));
  const hawk = json(g, `who(${a.d.adv.h}).nm`), dove = json(g, `who(${a.d.adv.d}).nm`); assert.ok(a.body.includes(hawk) && a.body.includes(dove) && hawk !== dove);
});
test("consulting Congress costs a slot, is remembered by the leaders, and softens a later dispute", () => {
  const g = crisis(); const cap0 = g.run("G.cap"); decide(g, "frc", "cons");
  assert.equal(g.run("G.cap"), cap0 - 1); assert.equal(g.run("sxOpen().find(x=>x.k=='frc').d.cons"), 1);
  const lead = g.run("G.ld.USH.lead"); assert.ok(json(g, `(who(${lead}).mem||[]).some(m=>/consulted them before deciding on a foreign crisis/.test(m.t||m.txt||JSON.stringify(m)))`), "the Speaker remembers being consulted");
  assert.equal(askOf(g).opts.includes("cons"), false, "it is single use");
});
test("asking for a fresh assessment settles it or admits it cannot, and costs a quarter of tension", () => {
  const g = crisis(); const tn0 = g.run("G.fr.tn"); decide(g, "frc", "intel");
  assert.ok(g.run("G.fr.tn") > tn0, "waiting made it worse"); const k = g.run("sxOpen().find(x=>x.k=='frc').d.know"); assert.ok(k === 1 || k === 2);
  assert.match(askOf(g).body, /A fresh assessment/);
});
test("the reveal comes three quarters after the decision and follows the truth and what you chose", () => {
  const g = crisis(); g.run("sxOpen().find(x=>x.k=='frc').d.truth=2"); const adv = json(g, "sxOpen().find(x=>x.k=='frc').d.adv.h");
  g.run("pub('ethics',0,'x')"); const ap0 = g.run("G.ap"); decide(g, "frc", "deploy");
  for (let i = 0; i < 2; i++) g.run("G.en=null;G.cap=4;try{tick(1)}catch(e){}"); assert.equal(g.run("sxOpen().find(x=>x.k=='frc').d.rev||0"), 0, "not yet");
  for (let i = 0; i < 2; i++) g.run("G.en=null;G.cap=4;try{tick(1)}catch(e){}");
  assert.match(json(g, "G.sx.st.find(x=>x.k=='frc').log.map(l=>l.t).join(' ')"), /intelligence behind the deployment proved overstated/);
  assert.ok(json(g, `(who(${adv}).mem||[]).some(m=>/the advice they gave you on the crisis proved wrong/.test(JSON.stringify(m)))`), "the hawk's advice is remembered as wrong");
});
test("a President's crisis can open at any time but the election quarter, not too soon after the last one, and not while one waits", () => {
  const g = pres(77); g.run("PDF=1;frInit();G.fr.tn=95;sxOpen().filter(x=>x.k=='frc').forEach(x=>sxEnd(x))");
  const at = (y, qq) => { g.run(`G.n.q=${(y - 2027) * 4 + qq};G.fr.last=G.n.q-9`); let n = 0; for (let sd = 1; sd <= 40; sd++) n += g.run(`G.fr.sd=${sd * 97};STY.frc.scan().length`); return n; };
  assert.equal(at(2032, 3), 0, "never in the election quarter itself"); assert.ok(at(2032, 1) > 10 && at(2031, 1) > 10 && at(2030, 3) > 10, "the last year of a term is not quiet");
  g.run(`G.n.q=16;G.fr.last=15`); let n = 0; for (let sd = 1; sd <= 40; sd++) n += g.run(`G.fr.sd=${sd * 97};STY.frc.scan().length`); assert.equal(n, 0, "one quarter after the last");
  g.run("G.fr.last=0;STY.frc.mk();G.fr.last=0"); for (let sd = 1; sd <= 40; sd++) n += g.run(`G.fr.sd=${sd * 97};STY.frc.scan().length`); assert.equal(n, 0, "one still waits for a decision");
  g.run("PDF=0"); assert.equal(g.run("STY.frc.scan().length"), 0, "the original spawner offers nothing to a President");
});
test("over a term Presidents face crises at about the recorded rate, and no kind returns within three", () => {
  const note = require("node:fs").readFileSync(require("node:path").join(__dirname, "../docs/research/crises-abroad.md"), "utf8"); assert.match(note, /icbdata/); assert.match(note, /31 crises in 33 years/);
  const all = []; for (let sd = 1; sd <= 8; sd++) { const g = pres(sd); g.run("globalThis.L=[];sxOpen().filter(x=>x.k=='frc').forEach(x=>sxEnd(x))");
    for (let i = 0; i < 16; i++) g.run(`G.en=null;G.mm=[];tick(1);if(G.off!==2){G.off=2;setExec("pres",G.me)}for(const s of sxOpen().filter(s=>s.k==="frc"&&!s.d.res)){L.push(s.d.ty);frFx(s,"talks");s.d.rq=G.n.q}`);
    const L = json(g, "L"); all.push(L.length); L.forEach((k, i) => assert.ok(!L.slice(Math.max(0, i - 3), i).includes(k), "repeated: " + L)); }
  const mean = all.reduce((a, b) => a + b) / all.length; assert.ok(mean >= 2.8 && mean <= 4.8, "crises per term " + all);
});
test("every kind of crisis has its own advice, and the kinds added for a President stay out of other offices", () => {
  const g = pres(77); assert.deepEqual(json(g, "Object.keys(FRK).filter(k=>!PCV[k]||PCV[k].length!==2)"), []);
  g.run("G.off=0"); const seen = new Set(); for (let sd = 1; sd <= 60; sd++) seen.add(g.run(`G.fr.sd=${sd * 97};(()=>{const s=STY.frc.mk(),t=s.d.ty;sxEnd(s);return t})()`));
  assert.deepEqual([...seen].sort(), ["ally", "border", "cyber", "oil"]);
});
test("the cabinet is the same before and after the first quarter: the outgoing party's heads leave when the player is sworn in", () => {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:80,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  g.run("G.en=null;G.off=1;syncSeat();setExec('gov',G.me)");
  const vac = () => g.run("ags('S').filter(a=>!headOf(a)).length"), sit = () => g.run("officeExecH()").replace(/<[^>]+>/g, " "); /* the empty posts are told once, on the Departments tile */
  const v0 = vac(), s0 = sit(); assert.ok(v0 > 0, "the other party's heads have left: " + v0);
  g.run("exTransition()"); assert.equal(vac(), v0, "the quarter's own transition changes nothing more"); assert.equal(sit(), s0);
  assert.match(s0, v0 === g.run("ags('S').length") ? /all run by acting heads/ : /without|acting/);
});
test("district letters from the old seat are closed with a line when the player is sworn in, and the line names no party letter", () => {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:91,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  for (let i = 0; i < 8 && !g.run("G.inbox.some(i=>i.k=='con'&&i.st=='open')"); i++) g.run("G.en=null;G.cap=4;try{tick(1)}catch(e){}");
  assert.ok(g.run("G.inbox.some(i=>i.k=='con'&&i.st=='open')"), "an open district letter exists");
  g.run("G.off=2;syncSeat();setExec('pres',G.me)");
  assert.equal(g.run("G.inbox.filter(i=>i.k=='con'&&i.st=='open').length"), 0);
  const line = json(g, "G.inbox.filter(i=>i.k=='con').map(i=>i.res).find(Boolean)"); assert.match(line, /^(Your successor as [A-Z][^()]+|The transition staff) took this file over from your old office/); assert.doesNotMatch(line, /\([DRI]\)/);
});
test("with no confirmed cabinet yet, the leaders of Congress still advise on a crisis, and two of them disagree", () => {
  const g = pres(77); g.run("G.ex.ag.F.forEach(a=>{a.head=null})"); g.run("G.cap=4");
  g.run(`(()=>{sxOpen().filter(x=>x.k=='frc').forEach(x=>sxEnd(x));const s=STY.frc.mk();s.t=STY.frc.title(s);return s.id})()`);
  const a = askOf(g); assert.ok(a.d.adv && a.d.adv.h !== a.d.adv.d, "two advisers"); assert.match(a.body, /(Speaker|Majority Leader|Vice President) .+: “/);
});

// ---- The National Security Adviser (50 U.S.C. 3021; CRS memo of 2 March 2017, both opened 2026-12-28)
test("the President is offered two or three people with leanings, and the one named is a voice in the crisis", () => {
  const g = pres(); g.run("G.en=null;G.ex.nsa=null;sxOpen().filter(x=>x.k=='pns').forEach(x=>sxEnd(x));PDF=1");
  g.run("pnsMake()"); const c = json(g, "pnsCands().map(p=>({id:p.id,l:PNL(p)}))"); assert.ok(c.length >= 2 && c.length <= 3, "candidates " + c.length);
  assert.ok(new Set(c.map(x => x.l)).size >= 2, "different leanings: " + JSON.stringify(c));
  assert.equal(json(g, "pnsCands().filter(p=>p.P||!NSJOB.includes(p.job)||ageOf(p)<53).length"), 0, "each has a career in the field and is old enough to have had one"); assert.equal(new Set(json(g, "pnsCands().map(p=>p.job)")).size, c.length, "three different careers");
  g.run("sxOpen().filter(x=>x.k=='pns').forEach(x=>sxEnd(x));STY.pns.mk()");
  const o = JSON.parse(open(g, "pns")); assert.ok(o.opts.includes("ign") && o.opts.includes("n0") && o.opts.includes("n1"));
  const res = decide(g, "pns", "n0"); assert.match(res, /needs no vote of the Senate/);
  const id = json(g, "G.ex.nsa.id"); assert.equal(id, c[0].id);
  assert.equal(g.run("pcRole(who(" + id + "))"), "National Security Adviser");
  g.run(`(()=>{sxOpen().filter(x=>x.k=='frc').forEach(x=>sxEnd(x));const s=STY.frc.mk();s.t=STY.frc.title(s)})()`);
  const a = json(g, "(()=>{const A=pcAdvisers();return[A.hawk.p.id,A.dove.p.id,A.hawk.role,A.dove.role]})()");
  assert.ok(a.slice(0, 2).includes(id), "the adviser is one of the two voices"); assert.ok(a.slice(2).includes("National Security Adviser"));
  assert.notEqual(a[0], a[1]);
});
test("a crisis with no adviser named gets one put forward by the staff, and the secretary of health is no longer the hawk", () => {
  const g = pres(33); g.run("G.ex.nsa=null"); g.run(`(()=>{sxOpen().filter(x=>x.k=='frc').forEach(x=>sxEnd(x));const s=STY.frc.mk();s.t=STY.frc.title(s)})()`);
  assert.ok(json(g, "G.ex.nsa&&G.ex.nsa.auto===1"), "auto-appointed");
  const roles = json(g, "(()=>{const A=pcAdvisers();return[A.hawk.role,A.dove.role]})()"); assert.ok(roles.includes("National Security Adviser"));
  const h = json(g, "(()=>{const a=ags('F').find(a=>a.id==='hlt');const h=a&&headOf(a);const A=pcAdvisers();return h?[A.hawk.p.id===h.id,A.dove.p.id===h.id]:[false,false]})()"); assert.deepEqual(h, [false, false]);
});
test("a National Security Adviser from an old save is kept; the post is optional and costs no schedule slot", () => {
  const g = pres(); const cap = g.run("G.cap"); g.run("G.ex.nsa=null;sxOpen().filter(x=>x.k=='pns').forEach(x=>sxEnd(x));STY.pns.mk()"); decide(g, "pns", "ign");
  assert.equal(g.run("G.cap"), cap, "no slot spent"); assert.equal(json(g, "G.ex.nsa||null"), null);
});
// ---- Signature sheet feedback and old-seat items
test("the Executive-tab signature sheet shows which way you decided", () => {
  const src = require("fs").readFileSync(require("path").join(__dirname, "../desktop-preview/src/exdesk.js"), "utf8");
  assert.match(src, /aria-pressed/); assert.match(src, /You will sign this when the quarter ends/); assert.match(src, /You will veto this when the quarter ends/);
});
test("at swearing-in the old seat's requests, votes, group notes and platform cards are closed", () => {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:77,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`G.inbox.push({k:'ask',sub:'trade',st:'open',t:'x',key:'trx',q:G.n.q},{k:'vote',st:'open',t:'v',key:'vx',q:G.n.q},{k:'ecn',st:'open',t:'e',key:'ex',q:G.n.q},{k:'sto',st:'open',t:'p',key:'pl1',q:G.n.q})`);
  g.run("G.off=2;syncSeat();setExec('pres',G.me)");
  assert.equal(json(g, "G.inbox.filter(i=>i.st=='open'&&['ask','vote','ecn'].includes(i.k)||i.st=='open'&&i.k=='sto'&&/^(pl|ld)/.test(i.key)).length"), 0);
});

// ---- Lobbying for a vote
test("a President can lobby a member of the chamber that holds a federal bill: one slot, a memory, only for the right chamber", () => {
  const g = pres(44); g.run("G.en=null;G.cap=4");
  g.run(`(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req)||null;if(b){b.st='committee'}})()`);
  let b = json(g, "(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req&&b.st==='committee');return b?{id:b.id,ch:b.ch}:null})()");
  assert.ok(b, "a federal bill is before Congress in a fresh presidency");
  g.run(`G.bills.find(x=>x.id==${b.id}).st='committee'`);
  const mid = json(g, `(()=>{const m=members('${b.ch}').find(m=>m&&!m.P&&!m.out);return m?m.id:null})()`);
  assert.ok(mid != null, "a member of that chamber exists");
  assert.equal(g.run(`lobbyOk(who(${mid}),G.bills.find(x=>x.id==${b.id}))`), true);
  g.run("G.met={};G.cap=3"); g.run(`who(${mid}).rel=0;talk(${mid},${b.id})`);
  assert.equal(g.run("G.cap"), 2, "the call used a schedule slot"); assert.equal(g.run(`G.met[${mid}]`), g.run("G.n.q"), "the meeting is recorded");
  const other = json(g, `(()=>{const m=members('${b.ch}'==='USH'?'USS':'USH').find(m=>m&&!m.P&&!m.out);return m?m.id:null})()`);
  assert.ok(other != null); assert.equal(g.run(`lobbyOk(who(${other}),G.bills.find(x=>x.id==${b.id}))`), false, "a member of the other chamber cannot vote on it yet");
  g.run(`G.bills.find(x=>x.id==${b.id}).st='exec'`); assert.equal(g.run(`lobbyOk(who(${mid}),G.bills.find(x=>x.id==${b.id}))`), false, "nothing to lobby on once the bill is on the desk");
});
test("the member's page offers the lobby button to the President and not the old refusal", () => {
  const g = pres(45); g.run("G.en=null");
  const r = json(g, "(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);if(!b)return null;b.st='committee';const m=members(b.ch).find(m=>m&&!m.P&&!m.out);return m?proActH(m):null})()");
  assert.ok(r && /Call about/.test(r) && /onclick=\"PRO=null;talk\(/.test(r), "button missing: " + String(r).slice(0, 200));
});

// ---- Commit after bd262946: adviser card, lobbying detail, merged chronology
test("the adviser card gives each candidate's old job and how they would advise, as people to choose between", () => {
  const g = pres(); g.run("G.en=null;G.ex.nsa=null;sxOpen().filter(x=>x.k=='pns').forEach(x=>sxEnd(x));PDF=1;STY.pns.mk()");
  const a = json(g, "(()=>{const s=sxOpen().find(x=>x.k=='pns');const r=STY.pns.ask(s);return{opts:r.opts.filter(o=>o.pick).map(o=>o.pick),n:s.d.c.length,why:r.body}})()");
  assert.equal(a.opts.length, a.n); assert.ok(a.n >= 2);
  for (const k of a.opts) { assert.match(k.want, /would (press for a show of force|argue for talks|weigh each case)/); assert.match(k.role, /^(Retired|Professor|Career diplomat|Deputy|State Department)/); }
  assert.equal((a.why.match(/Whoever you name/g) || []).length, 1);
  assert.match(g.run("sxOptsH({id:1,stg:0,due:G.n.q+1,askId:null},STY.pns.ask(sxOpen().find(x=>x.k=='pns')))"), /class="pp pp-/);
});
test("the lobbying list says where the member stands and whether the vote matters, with one highlighted choice", () => {
  const g = pres(45); g.run("G.en=null");
  const r = json(g, "(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);b.st='committee';const m=members(b.ch).find(m=>!m.P&&!m.out);return proActH(m)})()");
  assert.match(r, /is (leaning Yea|undecided|leaning Nay|firmly opposed): /); assert.match(r, /Count: \d+ Yea, \d+ Nay, \d+ undecided; \d+ needed/);
  assert.equal((r.match(/class="pro-talk"/g) || []).length <= 1, true, "gold only for the one worth doing");
  assert.equal((r.match(/schedule slot/g) || []).length, 1, "the cost is said once");
});
test("one file in one quarter is one entry in the chronology, with the handover as its ending", () => {
  const src = require("fs").readFileSync(require("path").join(__dirname, "../desktop-preview/src/chamber-ch67.js"), "utf8");
  assert.match(src, /y\.s === x\.s && y\.q === x\.q/); assert.match(src, /x\.t(\.filter\([^`]*)?\.map\(z => `<span>/);
});

// ---- Paying the price in a call
// Same member, same bill, with and without: the member's own vote value is read before and after, never whether they "gave their word" (the first version of this test counted members who were with the bill already).
const FLOOR = `const tx=(m,b)=>V(m,bv(b,b.ver[b.ch]||b.p)),bills=()=>G.bills.filter(b=>b.lvl==='F'&&!b.req&&(b.st==='committee'||b.st==='calendar'));`;
test("a visit moves the member's own vote on that bill, more for the President's party, and nobody else's; another bill is untouched", () => {
  for (const [sd, pt] of [[44, "D"], [46, "R"]]) { const g = pres(sd, pt); g.run("G.en=null");
    const r = json(g, `(()=>{${FLOOR}const R=[];for(const b of bills()){const M=members(b.ch).filter(m=>!m.P&&!m.out);for(const own of [1,0]){const m=M.find(m=>(m.p===chief('F').p?1:0)===own&&tx(m,b)>-.3&&tx(m,b)<-.05);if(!m)continue;const n=M.find(x=>x.id!==m.id),b2=bills().find(x=>x.id!==b.id);
      const v0=tx(m,b),n0=tx(n,b),o0=b2?tx(m,b2):0;G.met={};G.cap=4;G.cv=null;talk(m.id,b.id);const v1=tx(m,b);cvAct('lb:visit');const c=b.cmt;b.cmt={};const v2=tx(m,b);b.cmt=c;R.push({own,call:v1-v0,visit:v2-v1,other:tx(n,b)-n0,b2:b2?tx(m,b2)-o0:0,cap:G.cap})}}return R})()`);
    assert.ok(r.some(x => x.own) && r.some(x => !x.own), "both parties sampled");
    for (const x of r) { assert.ok(x.call > .01, "the call moves them a little: " + x.call); assert.ok(x.visit > .04, "the visit moves them: " + x.visit); assert.ok(x.visit <= .19, "modest: " + x.visit); assert.equal(x.other, 0, "nobody else moves"); assert.equal(x.b2, 0, "their other votes do not move"); }
    const avg = k => { const L = r.filter(x => x.own === k); return L.reduce((a, x) => a + x.visit, 0) / L.length; }; assert.ok(avg(1) > avg(0), "own party responds more"); }
});
test("an ally's word moves the member only when the ally backs the bill, and effort on one member is capped", () => {
  const g = pres(44); g.run("G.en=null");
  const r = json(g, `(()=>{${FLOOR}const R={yes:[],no:[]};for(const b of bills())for(const m of members(b.ch).filter(m=>!m.P&&!m.out&&tx(m,b)>-.3&&tx(m,b)<0)){G.met={};G.cap=4;G.cv=null;const L0=JSON.stringify(b.lby||{});talk(m.id,b.id);const o=G.cv&&G.cv.opts.find(o=>o.id.startsWith('lb:ally:'));if(o){const al=who(+o.id.slice(8)),k=tx(al,b)>=LEAN?'yes':'no';if(R[k].length<6){const v=tx(m,b);cvAct(o.id);const c=b.cmt;b.cmt={};R[k].push(tx(m,b)-v);b.cmt=c}}b.lby=JSON.parse(L0)}
    const b=bills()[0],m=members(b.ch).find(m=>!m.P&&m.p===chief('F').p);for(let i=0;i<20;i++)lbMove(m,b,'visit');R.cap=b.lby[m.id];return R})()`);
  assert.ok(r.yes.length && r.no.length, "both kinds of ally met"); for (const x of r.yes) assert.ok(x > .02, "moves: " + x); for (const x of r.no) assert.equal(x, 0, "an ally who opposes the bill moves nobody"); assert.equal(r.cap, .24, "twenty visits stop at the cap");
});
test("a save made before the lobbying term reads the same votes", () => {
  const g = pres(44); const r = json(g, `(()=>{${FLOOR}const b=bills()[0],m=members(b.ch).find(m=>!m.P);const a=[];V(m,bv(b,b.p),a);return[b.lby===undefined,a.some(x=>x[0]==='lobby')]})()`);
  assert.deepEqual(r, [true, false]);
});
// ---- the price of a promised signature
const TRADE = `${FLOOR}const find=ok=>{for(const b of bills())for(const m of members(b.ch).filter(m=>!m.P&&!m.out&&m.id!==b.sp.id)){const t=tradeFor(m);if(!t||t.id===b.id)continue;const v=tx(m,b);if(v<LEAN&&ok(m,b,t,v))return{m,b,t}}return null};`;
test("a promised signature is refused by a member too far away, asks more with each promise open, and cannot be sold twice", () => {
  let far = 0, near = 0; for (const [sd, pt] of [[44, "D"], [46, "D"], [12, "D"], [7, "R"], [5, "D"], [21, "D"]]) { const g = pres(sd, pt); g.run("G.en=null");
    const r = json(g, `(()=>{${TRADE}const go=x=>{G.met={};G.cap=4;G.cv=null;talk(x.m.id,x.b.id);cvAct('trade');return!!(x.b.cmt&&x.b.cmt[x.m.id]>0)};const o={};
      const f=find((m,b,t,v)=>v<-.55&&v>-.85);if(f)o.far=go(f);const n=find((m,b,t,v)=>m.p===chief('F').p&&v>-.3);if(n){o.b0=pmBar(n.m,n.t);o.near=go(n);G.met={};G.cv=null;talk(n.m.id,n.b.id);const b2=bills().find(b=>b.id!==n.b.id&&b.ch===n.b.ch&&b.sp.id!==n.m.id);o.again=b2?lobbyOpts({},n.m,b2).some(x=>x.id==='trade'):false;G.dl.push({st:'open',k:'sign',by:'me',bill:-5});o.b1=pmBar(n.m,n.t)}return o})()`);
    if ("far" in r) { far++; assert.equal(r.far, false, "too far: declined"); }
    if ("near" in r) { near++; assert.equal(r.near, true, "close enough: accepted"); assert.equal(r.again, false, "the same signature is not offered twice"); assert.ok(r.b1 > r.b0 + .1, "another open promise raises the price"); } }
  assert.ok(far > 0 && near > 0, `both cases met: ${far}, ${near}`);
});
test("own-party opponents of the promised bill remember the promise, and again when it is signed; the button says so first", () => {
  let n = 0; for (const [sd, pt] of [[44, "D"], [46, "D"], [12, "D"], [7, "R"], [5, "D"], [21, "D"]]) { const g = pres(sd, pt); g.run("G.en=null");
    const r = json(g, `(()=>{${TRADE}const x=find((m,b,t,v)=>m.p===chief('F').p&&v>-.3&&pmAgainst(t).length>=3&&chType(m)!=='keeper'&&(chType(m)!=='crusader'||chOnCause(m,t)));/* a member whose temperament trades: the others are never offered one */if(!x)return null;const A=pmAgainst(x.t),top=A[0].m,rel0=top.rel;G.met={};G.cap=4;G.cv=null;talk(x.m.id,x.b.id);const h=convoH(),cap=G.cap;cvAct('trade');const mem=()=>(top.mem||[]).filter(e=>/signature|objection/.test(e.t||'')).length;const m1=mem(),rel1=top.rel;x.t.fin=x.t.p;deskTell(x.t,true);return{n:A.length,h,m1,m2:mem(),rel0,rel1,rel2:top.rel,free:G.cap===cap,kept:G.dl.some(d=>d.k==='sign'&&d.st==='kept')}})()`);
    if (!r) continue; n++; assert.ok(r.h.includes(`${r.n} in your own party lean Nay on it`), "the price is on the button"); assert.ok(r.free); assert.equal(r.m1, 1); assert.equal(r.m2, 2); assert.ok(r.kept); assert.ok(r.rel1 < r.rel0 && r.rel2 < r.rel1 - 1, `standing falls twice: ${r.rel0} ${r.rel1} ${r.rel2}`); }
  assert.ok(n > 0, "a promise with a price was made");
});
test("a change to the text shows the count it would leave before it is chosen, and that is exactly the count it leaves, promises included", () => {
  let n = 0, lost = 0; for (const [sd, pt] of [[44, "D"], [46, "D"], [12, "D"], [7, "R"]]) { const g = pres(sd, pt); g.run("G.en=null");
    const r = json(g, `(()=>{${FLOOR}const R=[];for(const b of bills()){const M=members(b.ch).filter(m=>!m.P&&!m.out&&m.id!==b.sp.id);let k=0;for(const m of M.filter(m=>tx(m,b)>-.5&&tx(m,b)<0)){if(k>=5)break;const P=b.ver[b.ch]||b.p;
      b.cmt={};for(const x of M.filter(x=>x!==m&&tx(x,b)<-.2).slice(0,9))b.cmt[x.id]=1;G.met={};G.cap=4;G.cv=null;const L=JSON.stringify(b.lby||{});talk(m.id,b.id);const o=G.cv&&G.cv.opts.find(o=>o.id.startsWith('lb:fix:'));if(!o){b.cmt={};b.lby=JSON.parse(L);continue}
      k++;const c0=Object.keys(b.cmt).length;const label=lobbyOpts({},m,b).find(x=>x.id===o.id).n;cvAct(o.id);R.push([label,whipN(b,b.ch),c0-Object.keys(b.cmt).filter(k=>+k!==m.id).length]);b.ver[b.ch]=P;b.cmt={};b.lby=JSON.parse(L)}}return R})()`);
    for (const [label, w, gone] of r) { n++; if (gone > 0) lost++; assert.ok(label.includes(` ${w.yf} after`) || label.includes(`stays at ${w.yf} Yea`), label + " got " + w.yf); assert.ok(label.includes(`(${w.u} undecided`)); } }
  assert.ok(n >= 8 && lost > 0, `changes tried: ${n}, of which ${lost} cost other members' promises`);
});
// ---- the Senate's 60-vote line (congress.js floor(): cloture needs 60 Yeas)
test("a call about a Senate bill counts to 60 while a filibuster can block it, and to 51 only with cloture invoked or reconciliation open", () => {
  const g = pres(44); g.run("G.en=null");
  const r = json(g, `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);b.ch='USS';b.st='calendar';b.ver.USS=b.p;return{recon0:(G.recon=G.n.q,b.clo=0,reconOK(b)),line:lineOf(b,'USS',51),clo:(b.clo=1,lineOf(b,'USS',51)),rec:(b.clo=0,G.recon=G.n.q-4,b.p=[{t:'sp',k:'edu',d:50}],b.ver.USS=b.p,b.sp.p=G.ld.USS.maj,lineOf(b,'USS',51)),minority:(b.sp.p=G.ld.USS.maj==='D'?'R':'D',lineOf(b,'USS',51)),house:lineOf(b,'USH',218)}})()`);
  assert.equal(r.recon0, false, "used this year"); assert.deepEqual([r.line.n, r.line.fil], [60, 1]); assert.match(r.line.t, /60 needed to end a filibuster/); assert.equal(r.clo.n, 51); assert.equal(r.rec.n, 51); assert.match(r.rec.t, /51 needed through reconciliation, otherwise 60/); assert.equal(r.minority.n, 60, "the minority party has no reconciliation"); assert.equal(r.house.n, 218);
});
test("at 59 projected Yeas the President is told one more is needed for cloture, and the gold call is on a member who can be won", () => {
  const g = pres(44); g.run("G.en=null");
  const r = json(g, `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);G.bills=[b];b.ch='USS';b.st='calendar';b.ver.USS=b.p;b.clo=0;G.recon=G.n.q;const S=members('USS').filter(m=>!m.P&&!m.out&&m.id!==b.sp.id),m=S.find(m=>{const v=V(m,bv(b,b.p));return v>-.5&&v<LEAN&&Math.abs(m.loy-.5)<.1});/* middling loyalty: the pledges this test sets include the party leader's, which move loyal and independent members */
    const to=n=>{b.cmt={};for(const x of S)if(x!==m)b.cmt[x.id]=-1;for(const x of S.filter(x=>x!==m)){if(whipN(b,'USS').yf>=n)break;b.cmt[x.id]=2}const w=whipN(b,'USS'),i=lobbyInfo(m,b),h=proActH(m);return{yf:w.yf,short:i.short,why:i.why,gold:h.includes('class="pro-talk"'),line:h.includes('60 needed to end a filibuster')}};return[to(55),to(59),to(61),to(70),(b.clo=1,to(55))]})()`);
  assert.deepEqual(r.map(x => x.yf), [55, 59, 61, 70, 55]); assert.deepEqual(r.map(x => x.short), [5, 1, 0, 0, 0]); assert.match(r[1].why, /1 more Yea needed to end a filibuster/); assert.match(r[2].why, /right at the 60-vote line/); assert.match(r[3].why, /has its votes without them/); assert.match(r[4].why, /has its votes without them/);
  assert.deepEqual(r.map(x => x.gold), [true, true, true, false, false]); assert.deepEqual(r.map(x => x.line), [true, true, true, true, false]);
});
test("in play, a call never says a Senate bill has its votes when the next step is a cloture vote it fails", () => {
  const g = load(); g.run(`newGame({st:"TX",pt:"R",sd:7,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};G.off=2;syncSeat();setExec('pres',G.me);G.cap=4;var CLO=[];{const f0=floor;floor=function(b){const said=b.ch==='USS'&&!b.req?members('USS').filter(m=>!m.P&&!m.out).some(m=>/has its votes/.test(lobbyInfo(m,b).why)):null,c0=b.cf||0;f0(b);if(said!==null)CLO.push([said,(b.cf||0)>c0,b.hist.some(h=>h.ev==='reconciliation')])}}`);
  for (let i = 0; i < 16; i++) g.run("G.en=null;G.cap=4;G.inbox.forEach(i=>{if(i.st=='open')i.st='expired'});tick(1);if(G.off!==2){G.off=2;syncSeat();setExec('pres',G.me)}");
  const r = json(g, "CLO"), f = r.filter(x => x[1]); assert.ok(f.length >= 2, "failed cloture votes met: " + f.length); for (const x of f) assert.ok(!x[0] || x[2], "told it had its votes, then cloture failed with no reconciliation");
});
// ---- one count
test("the lobbying line, the chamber's lists and the bill's own page give one count, and the three groups add up", () => {
  for (const [sd, pt] of [[44, "D"], [7, "R"]]) { const g = pres(sd, pt); g.run("G.en=null;HM='party'");
    const r = json(g, `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req&&b.ch==='USH');b.st='calendar';const w=whipN(b,'USH'),m=members('USH').find(m=>!m.P&&!m.out),mv=members('USH').filter(m=>!m.P).map(m=>[lobbyInfo(m,b).lean,Math.abs(lobbyInfo(m,b).v)<LEAN]);return{w,t:b.t,call:proActH(m),mv,path:pathH?pathH(b):'',n:members('USH').length}})()`);
    assert.equal(r.w.yf + r.w.nf + r.w.u, r.n); assert.ok(r.call.includes(`Count: ${r.w.yf} Yea, ${r.w.nf} Nay, ${r.w.u} undecided`));
    for (const [lean, und] of r.mv) assert.equal(lean === "undecided", und, "a member the call names undecided is one the count holds undecided");
    if (r.path.includes("Floor count")) assert.ok(r.path.includes(`Floor count: ${r.w.yf} lean Yea of ${r.n}`), r.path.slice(0, 300)); }
});
test("the Chamber page's likely Yeas are the firm Yeas, with the undecided beside them", () => {
  const g = pres(44); g.run("G.en=null;HM='party'");
  const r = json(g, `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req&&b.ch==='USH');b.st='calendar';HM='b'+b.id;tab='Legislature';const w=whipN(b,'USH');return{w,h:(LGX.reset(),LGX.projected(b,'USH'))}})()`);
  assert.deepEqual([r.h.y, r.h.n, r.h.u], [r.w.yf, r.w.nf, r.w.u]);
});
// ---- a federal case pays the U.S. Treasury (31 U.S.C. 3302(b), read 2026-12-28), a state case the state
test("an investigation reaches the desk of the governor or the President and is counted as waiting, and another office's item still does not", () => {
  for (const [off, l] of [[1, "S"], [2, "F"]]) { const g = pres(12); g.run("G.en=null"); const r = json(g, `(()=>{const a=agOf('${l}','jus');if(!headOf(a))return null;G.off=${off};G.inbox=[];briefItem('${l}','enf',a);const i=G.inbox.find(i=>i.sub==='enf');return{desk:officeWork().inbox.some(x=>x.id===i.id),acts:i.opts.map(o=>o.id),other:officeInboxItem({...i,off:${off + 2}})}})()`);
    assert.ok(r, "the department has a head"); assert.equal(r.desk, true, "shown on the desk"); assert.ok(r.acts.includes("settle")); assert.equal(r.other, false, "a decision from another office stays hidden"); }
});
test("a President's settlement, court win and hiring never touch a state's reserves; a governor's do", () => {
  const run = (off, code) => { const g = pres(44); g.run("G.en=null"); if (off === 1) g.run("G.off=1;syncSeat();setExec('gov',G.me);xNomAll('S')");
    return json(g, `(()=>{const l='${off === 2 ? "F" : "S"}',jus=agOf(l,'jus'),o=OFFS[0],R=()=>Object.values(G.S).reduce((a,s)=>a+s.res,0),r0=R(),f0=G.F.bp||0,q=G.n.q;let res='';${code};return{res,dr:R()-r0,df:(G.F.bp||0)-f0,pop:h0().pop}})()`); };
  const settle = `const it={id:991,sub:'enf',ag:'jus',mid:headOf(jus)&&headOf(jus).id,ev:.9,off:o,q,l};exAct(it,'settle');res=it.res`, win = `G.ex.cr=[{k:'case',due:q,ev:2,off:o,l}];exCr();res=(G.news||[]).slice(0,3).map(n=>JSON.stringify(n)).join(' ')`, hire = `const it={id:992,sub:'stf',ag:'jus',q,l};exAct(it,'hire');res=it.res`;
  const a = run(2, settle), b = run(1, settle); assert.match(a.res, /into the U\.S\. Treasury/); assert.equal(a.dr, 0); assert.ok(a.df < 0); assert.match(b.res, /into the state treasury/); assert.ok(b.dr > 0); assert.equal(b.df, 0);
  const m = +b.res.match(/\$([\d.]+) (million|billion)/)[1] * (/billion/.test(b.res) ? 1000 : 1); assert.ok(Math.abs(m - b.dr * b.pop) <= Math.max(1, m * .02), `the sum named is the sum paid: ${m} vs ${b.dr * b.pop}`);
  const c = run(2, win), d = run(1, win); assert.equal(c.dr, 0); assert.ok(c.df < 0); assert.ok(d.dr > 0); assert.equal(d.df, 0);
  const e = run(2, hire), f = run(1, hire); assert.equal(e.dr, 0); assert.ok(e.df > 0, "federal hiring is federal spending"); assert.ok(f.dr < 0); assert.equal(f.df, 0);
});
test("a vote called on a short count says why on the bill's record, and the calling itself is unchanged", () => {
  let short = 0; for (const [st, pt, sd] of [["OH", "D", 12], ["PA", "R", 7]]) { const g = load(); g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};G.off=2;syncSeat();setExec('pres',G.me);G.cap=4;
    var SCW=[];{const s0=schedule;schedule=function(ch){const was=new Set(G.bills.filter(b=>b.sched).map(b=>b.id));s0(ch);for(const b of G.bills)if(b.sched&&!was.has(b.id)&&b.ch===ch){const w=whipN(b,ch);SCW.push([w.yf<w.need,JSON.stringify(b).includes('though the count is short ('+w.yf+' Yea, '+w.nf+' Nay, '+w.u+' undecided'),b.sc.ym,b.sc.lv,!!(b.disch||b.lref||b.req)])}}}`);
    for (let i = 0; i < 8; i++) g.run("G.en=null;G.cap=4;G.inbox.forEach(i=>{if(i.st=='open')i.st='expired'});tick(1);if(G.off!==2){G.off=2;syncSeat();setExec('pres',G.me)}");
    for (const [s, said, ym, lv, other] of json(g, "SCW")) { assert.equal(said, s, "a reason exactly when the count is short"); if (s) short++; if (!other) assert.ok(ym >= .5 && lv >= -.1, "leaders still call on the majority party's support") /* the bill keeps lv rounded to two places: a leader at -0.095 is above the game's limit of -0.1 and reads -0.1 here */; } }
  assert.ok(short >= 2, "short votes were called: " + short);
});
test("the crisis card keeps the War Powers paragraph whether or not the Attorney General is one of the two voices", () => {
  const g = crisis(); const body = json(g, "sxOpen().find(x=>x.k=='frc')&&STY.frc.ask(sxOpen().find(x=>x.k=='frc')).body"); assert.match(body, /War Powers Resolution/);
  g.run("(()=>{const s=sxOpen().find(x=>x.k=='frc');s.d.adv.l=null})()");
  assert.match(json(g, "STY.frc.ask(sxOpen().find(x=>x.k=='frc')).body"), /The law: Sending forces in starts the clock under the War Powers Resolution/);
});

// ---- Count shown without double counting; call choices grouped
test("a floor count's firm Yea, firm Nay and undecided add up to the chamber, and the old totals the vote uses are unchanged", () => {
  const g = pres(44);
  const r = json(g, "(()=>{const o=[];for(const b of G.bills.filter(b=>b.lvl==='F'&&!b.req)){const w=whipN(b,b.ch);o.push({w,n:members(b.ch).length})}return o})()");
  assert.ok(r.length >= 2);
  for (const x of r) { assert.equal(x.w.yf + x.w.nf + x.w.u, x.n, "firm Yea + firm Nay + undecided = chamber size " + JSON.stringify(x.w)); assert.equal(x.w.y + x.w.n, x.n, "the lean totals the vote logic uses still split the chamber"); assert.ok(x.w.yf <= x.w.y && x.w.nf <= x.w.n); }
  const line = json(g, "(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);b.st='committee';const m=members(b.ch).find(m=>!m.P&&!m.out);return[proActH(m),whipN(b,b.ch)]})()");
  const w = line[1]; assert.ok(line[0].includes(`Count: ${w.yf} Yea, ${w.nf} Nay, ${w.u} undecided; ${w.need} needed`), "the lobbying line shows firm counts");
});
test("in an executive's call the ways to pay are one labelled group with gold on only one choice; legislators' meetings are unchanged", () => {
  const g = pres(46); g.run("G.en=null");
  const h = json(g, `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);b.st='committee';for(const m of members(b.ch).filter(m=>!m.P&&!m.out)){if(!lobbyInfo(m,b).inPlay)continue;G.met={};G.cap=4;G.cv=null;talk(m.id,b.id);if(G.cv&&G.cv.opts.some(o=>o.id==='lb:visit'))return convoH()}return''})()`);
  assert.match(h, /Ways to give them what they asked for/); assert.match(h, /cvAct\('lb:visit'\)/);
  const gold = (h.match(/<button class="" onclick="cvAct\('[^']+'\)">/g) || []).length; assert.equal(gold, 1, "exactly one gold choice: " + gold);
  const h2 = json(g, `(()=>{G.cv={mid:members('USH').find(m=>!m.P&&!m.out).id,bid:G.bills.find(b=>b.lvl==='F'&&!b.req).id,lines:['x'],opts:[{id:'soft',l:'Soft'},{id:'leave',l:'Leave'}],v:0,q:G.n.q};return convoH()})()`);
  assert.doesNotMatch(h2, /Ways to give them/); assert.match(h2, /<button class="" onclick="cvAct\('soft'\)">/);
});
test("the adviser card has no separate plate: its people are the choices", () => {
  const src = require("fs").readFileSync(require("path").join(__dirname, "../desktop-preview/src/chamber-ch67.js"), "utf8");
  assert.match(src, /face = s\.k === "out" \? G\.me : s\.k !== "pns" && s\.k !== "site" \? \(m => [^;]*\)\(lead\(s\)\) : null/); // the page itself is looked at in tests/launcher-stage-1230.test.js
});
test("the adviser card carries its story kind and hides the deadline box so the Name buttons fit a 720-pixel screen", () => {
  const fs = require("fs"), p = require("path"), r = f => fs.readFileSync(p.join(__dirname, "../desktop-preview/src", f), "utf8");
  assert.match(r("chamber-ch67.js"), /a\.dataset\.sk = s\.k/); assert.match(r("presidency.css"), /\.ch67-card\[data-sk="pns"\] \.sx-decision-status\{display:none!important\}/);
  assert.equal(json(pres(), "STY.pns.title()"), "National Security Adviser");
});
test("a call started on a member's page opens the conversation where it is drawn; a refused call stays on the member's page", () => {
  const g = pres(44); g.run("G.en=null");
  const click = `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req&&b.ch==='USH'&&(b.st==='committee'||b.st==='calendar')),m=members('USH').find(m=>!m.P&&!m.out&&m.id!==b.sp.id&&(m.rel||0)<30);PRO=m.id;tab='People';G.cv=null;const on=(proActH(m).match(/onclick="([^"]*talk\\([^"]*)"/)||[])[1];`;
  const a = json(g, click + `G.met={};G.cap=4;eval(on);return{on,tab,cv:!!G.cv,PRO,shown:convoH().includes('meeting-room')}})()`);
  assert.deepEqual([a.tab, a.cv, a.PRO, a.shown], ["Legislature", true, null, true], a.on);
  const r = json(g, click + `G.met={};G.cap=0;eval(on);return{tab,cv:!!G.cv,same:PRO===m.id}})()`); assert.deepEqual(r, { tab: "People", cv: false, same: true });
});
test("a sponsor is never lobbied for, or paid with, their own bill", () => {
  const g = pres(44); g.run("G.en=null");
  const r = json(g, `(()=>{const o={n:0,own:0};for(const b of G.bills.filter(b=>b.lvl==='F'&&!b.req&&b.sp.id>0&&(b.st==='committee'||b.st==='calendar'))){const m=who(b.sp.id);if(!m||m.out)continue;o.n++;if(lobbyBills(m).some(x=>x.id===b.id)||lobbyOpts({},m,b).some(x=>x.id==='trade'&&tradeFor(m).id===b.id))o.own++}return o})()`);
  assert.ok(r.n >= 2); assert.equal(r.own, 0);
});
test("temperament still decides who trades: a member who does not trade votes is never offered a signature", () => {
  let other = 0; for (const [sd, pt] of [[44, "D"], [7, "R"]]) { const g = pres(sd, pt); g.run("G.en=null");
    const r = json(g, `(()=>{const B=G.bills.filter(b=>b.lvl==='F'&&!b.req&&b.ch==='USH'&&(b.st==='committee'||b.st==='calendar'));const M=members('USH').filter(m=>!m.P&&!m.out),out={};const [b,t]=B;for(const k of ['keeper','dealer','fighter']){const m=M.find(m=>chType(m)===k&&m.id!==b.sp.id);const sp=t.sp;t.sp={id:m.id,p:m.p};t.st='calendar';out[k]=[!!tradeFor(m),lobbyOpts({},m,b).some(o=>o.id==='trade')];t.sp=sp}return out})()`);
    assert.deepEqual(r.keeper, [true, false]); for (const k of ["dealer", "fighter"]) { assert.deepEqual(r[k], [true, true], k); other++; } }
  assert.equal(other, 4);
});
// ---- second round of the reviewer's findings
test("every federal bill in a member's chamber can be raised in a call, the most useful first and the rest under a fold", () => {
  const g = pres(44); g.run("G.en=null"); let most = 0;
  for (let i = 0; i < 6; i++) { const r = json(g, `(()=>['USH','USS'].map(ch=>{const B=G.bills.filter(b=>b.lvl==='F'&&!b.req&&b.ch===ch&&(b.st==='committee'||b.st==='calendar')),m=members(ch).find(m=>!m.P&&!m.out&&!B.some(b=>b.sp.id===m.id)),h=proActH(m);return{n:B.length,ok:B.filter(b=>lobbyOk(m,b)).length,btn:(h.match(/talk\\(/g)||[]).length,fold:/more bills? you can raise/.test(h)}}))()`);
    for (const x of r) { assert.equal(x.ok, x.n); assert.equal(x.btn, x.n); assert.equal(x.fold, x.n > 4); most = Math.max(most, x.n); } g.run("G.en=null;G.cap=4;tick(1);if(G.off!==2){G.off=2;syncSeat();setExec('pres',G.me)}"); }
  assert.ok(most > 4, "a chamber with more than four bills was met: " + most);
});
test("a rule you approved is not proposed again while it lasts, a shelved one waits two years, and an older save's rule in force is recognized; governors too", () => {
  for (const off of [2, 1]) { const l = off === 2 ? "F" : "S"; const g = pres(44); g.run("G.en=null"); if (off === 1) g.run("G.off=1;syncSeat();setExec('gov',G.me);xNomAll('S')");
    const r = json(g, `(()=>{const a=agOf('${l}','edu'),R=ruleSet('${l}','edu'),has=i=>exRules('${l}',a).includes(R[i]),o={a0:[has(0),has(1)]},q0=G.n.q;const it=i=>({id:900+i,sub:'rule',ag:'edu',mid:headOf(a).id,rule:R[i],q:G.n.q,l:'${l}'});exAct(it(0),'fin');exAct(it(1),'shelve');o.a1=[has(0),has(1)];const M=G.ex.rm;G.ex.rm={};o.old=has(0);G.ex.rm=M;G.ex.ord.forEach(x=>{if(/ule: /.test(x.nm))x.st='done'});G.n.q=q0+7;o.a7=[has(0),has(1)];G.n.q=q0+8;o.a8=[has(0),has(1)];G.n.q=q0+16;o.a16=[has(0),has(1)];return o})()`);
    assert.deepEqual(r, { a0: [true, true], a1: [false, false], old: false, a7: [false, false], a8: [false, true], a16: [true, true] }, l); }
});
test("in play, no department proposes the same approved rule twice within its life", () => {
  for (const [off, sd] of [[2, 12], [1, 7]]) { const g = pres(sd); if (off === 1) g.run("G.off=1;syncSeat();setExec('gov',G.me);xNomAll('S')");
    const seen = {}; let n = 0; for (let q = 0; q < 14; q++) { const L = json(g, `(()=>{const o=[];G.en=null;for(const i of G.inbox.filter(i=>i.st==='open'&&i.sub==='rule')){o.push(i.ag+':'+i.rule[0]);exAct(i,'fin')}return o})()`);
      for (const k of L) { n++; assert.ok(!(k in seen), `${k} proposed in quarter ${seen[k]} and again in ${q}`); seen[k] = q; }
      g.run(`G.cap=4;tick(1);if(G.off!==${off}){G.off=${off};syncSeat();setExec('${off === 2 ? "pres" : "gov"}',G.me)}`); }
    assert.ok(n >= 2, "rules were proposed: " + n); }
});
test("Congress files no sales or property tax cut, raises no property tax, and words a sales item as the federal excise tax", () => {
  // IRS, Understanding Taxes, https://apps.irs.gov/app/understandingTaxes/teacher/whys_thm04_les01.jsp and https://en.wikipedia.org/wiki/Property_tax_in_the_United_States (read 2026-12-28)
  const g = pres(44);
  const r = json(g, `(()=>{const F={},S={};for(const T of BL)for(const [lv,o] of [['F',F],['S',S]]){const b=genBill(h0(),T[1],{id:-1,p:'R'},new Set(BL.filter(c=>c!==T).map(c=>c[0])),null,lv);if(!b)continue;o[b.t]=1;if(b.p.some(p=>p.t==='tax'&&p.k==='prop'))o.prop=1}
    return{F,S,ex:D({t:'tax',k:'sal',d:.25},h0(),true),pf:parse('Raise the property tax by 0.1 points',natView(h0())).bad.length,ps:parse('Raise the property tax by 0.1 points',h0()).bad.length}})()`);
  assert.ok(!r.F.prop && !r.F["Property Tax Relief Act"] && !r.F["Sales Tax Relief Act"]); assert.ok(r.S["Property Tax Relief Act"] && r.S["Sales Tax Relief Act"], "states still do"); assert.ok(r.F["Health Access Act"]);
  assert.match(r.ex, /federal excise taxes/); assert.deepEqual([r.pf, r.ps], [1, 0]);
  const o = json(g, `(()=>{const b=G.bills.find(b=>b.lvl==='F'&&!b.req);const P=[{t:'sp',k:'edu',d:150}];return[amendOpts({...b,lvl:'F'},P),amendOpts({...b,lvl:'S'},P)].map(L=>L.filter(a=>a.kind==='offset').map(a=>a.l).join('|'))})()`);
  assert.match(o[0], /federal excise tax/); assert.doesNotMatch(o[0], /sales/); assert.match(o[1], /sales tax/);
});
test("a President or governor hands on a briefing, not a district file; a legislator still hands on the file", () => {
  for (const [off, w] of [[2, "President"], [1, "governor"], [3, null]]) { const g = pres(44); g.run("G.en=null");
    const r = json(g, `(()=>{G.off=${off};return[ltFile(),ltJob()]})()`); if (w) assert.deepEqual(r, ["the transition briefing", w]); else assert.equal(r[0], "the district file"); }
});
test("adviser cards call it an approach, not a want", () => {
  const g = pres(44); const o = json(g, "(()=>{const s=STY.pns.mk();return s?STY.pns.ask(s).opts.filter(o=>o.pick).map(o=>o.pick.wantL):null})()"); assert.ok(o && o.length >= 2); for (const x of o) assert.equal(x, "Approach");
});

// ---- Backgrounds that fit the job (docs/research/adviser-backgrounds.md)
test("cabinet nominees come from careers that fit the department, and drawing the adviser list creates nobody", () => {
  const note = require("node:fs").readFileSync(require("node:path").join(__dirname, "../docs/research/adviser-backgrounds.md"), "utf8"); assert.match(note, /en\.wikipedia\.org/); assert.match(note, /2026-12-28/);
  const g = pres(77); assert.deepEqual(json(g, "Object.keys(AGT.F).filter(k=>!XJOB[k]||XJOB[k].length<4)"), []);
  for (const k of json(g, "Object.keys(AGT.F)")) assert.ok(json(g, `[0,1,2,3,4].map(()=>xcand("F",${JSON.stringify(k)},"D").job)`).every(j => json(g, `XJOB[${JSON.stringify(k)}]`).includes(j)), k);
  g.run("G.ex.nsa=null"); const n0 = g.run("Object.keys(G.pool).length"), r0 = g.run("R"), p0 = g.run("G.sx.pid"); g.run("PDF=1;STY.pns.scan();pnsCands();PDF=0"); assert.equal(g.run("Object.keys(G.pool).length"), n0); assert.equal(g.run("R"), r0); assert.equal(g.run("G.sx.pid"), p0);
});
test("a career that already has an adviser, or a list on the desk, keeps those people", () => {
  const g = pres(77); g.run("sxOpen().filter(x=>x.k=='pns').forEach(x=>sxEnd(x));globalThis.OLD=Object.values(G.pool).filter(p=>p.out&&p.nm&&p.out.how!=='died'&&!p.nsj).slice(0,3)");
  g.run("G.ex.nsa={id:OLD[0].id,q:0,lean:'dove'};pcAdvisers()"); assert.equal(g.run("G.ex.nsa.id===OLD[0].id"), true);
  g.run("G.ex.nsa=null;globalThis.S=sxMake('pns',G.home,{},{c:OLD.map(p=>p.id),res:0},'x')"); assert.equal(g.run("STY.pns.ask(S).opts[0].l"), "Appoint " + g.run("OLD[0].nm"));
});
