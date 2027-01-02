// Governors and Presidents receive clemency petitions; the choice has public and delayed consequences.
const test = require("node:test"), assert = require("node:assert");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const mk = (role, seed) => { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:${seed},nm:"QA",start:"office",age:50});G.intro=0;MN.on=0`);
  g.run("lbills=function(){};scandal=function(){};G.bills=[];render=function(){}");
  g.run(`(()=>{const w={nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1};setExec('${role}',w,"defeated");G.off=${role == "gov" ? 1 : 2}})()`); g.run(`tick(1);xNomAll('${role == "gov" ? "S" : "F"}')`); return g; };
const petition = (g, tries = 60) => { for (let i = 0; i < tries && !g.run("openI().find(i=>i.sub=='pdn')"); i++) g.run("G.n.q++;exClemency()"); return g.run("openI().find(i=>i.sub=='pdn')"); };
test("a governor and a President both receive petitions for offenses that fit their courts", () => {
  const a = mk("gov", 24), p = mk("pres", 24); const x = petition(a), y = petition(p);
  assert.ok(x && y); assert.equal(x.l, "S"); assert.equal(y.l, "F"); assert.match(x.t, /Clemency petition/); assert.ok(!/tax evasion|wire fraud|bank fraud/.test(x.pn.off) && !/armed robbery|arson|manslaughter/.test(y.pn.off));
  assert.deepEqual(x.opts.map(o => o.id), ["pardon", "commute", "deny"]);
});
test("only one petition is open at a time, and none reach a citizen or legislator", () => {
  const g = mk("gov", 24); petition(g); const n = g.run("openI().filter(i=>i.sub=='pdn').length"); for (let i = 0; i < 40; i++) g.run("G.n.q++;exClemency()"); assert.equal(g.run("openI().filter(i=>i.sub=='pdn').length"), n); assert.equal(n, 1);
  const h = load(); h.run(`newGame({st:"OH",pt:"D",sd:24,nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;G.ex&&0`); h.run("exInit()"); for (let i = 0; i < 40; i++) h.run("G.n.q++;exClemency()"); assert.ok(!h.run("openI().some(i=>i.sub=='pdn')"));
});
test("denying changes nothing but opinion and news; a pardon is judged three quarters later", () => {
  const g = mk("gov", 24), it = petition(g); g.run(`inboxAct(${it.id},'deny')`); assert.ok(g.run("G.news.some(n=>/denies clemency/.test(JSON.stringify(n)))")); assert.equal(g.run("G.ex.cr.filter(c=>c.k=='pdn').length"), 0);
  const h = mk("gov", 24), jt = petition(h); const q = h.run("G.n.q"); h.run(`inboxAct(${jt.id},'pardon')`); assert.equal(h.run("G.ex.cr.filter(c=>c.k=='pdn').length"), 1); assert.equal(h.run("G.ex.cr.find(c=>c.k=='pdn').due"), q + 3);
  assert.ok(h.run("G.news.some(n=>/pardons/.test(JSON.stringify(n)))"));
});
test("a freed petitioner can offend again and cost the governor trust; the roll is deterministic", () => {
  const g = mk("gov", 24); let bad = 0, good = 0;
  for (let i = 0; i < 80; i++) { g.run(`G.n.q=${100 + i};G.ex.cr=[{k:'pdn',due:0,l:'S',full:true,pn:{nm:'A B',off:'arson',vio:1,yrs:14,srv:8,good:false,vic:true}}];G.news=[];exCr()`); if (g.run("G.news.some(n=>/arrested again/.test(JSON.stringify(n)))")) bad++; }
  for (let i = 0; i < 80; i++) { g.run(`G.n.q=${300 + i};G.ex.cr=[{k:'pdn',due:0,l:'S',full:true,pn:{nm:'A B',off:'check fraud',vio:0,yrs:6,srv:4,good:true,vic:false}}];G.news=[];exCr()`); if (g.run("G.news.some(n=>/rebuilds a life/.test(JSON.stringify(n)))")) good++; }
  assert.ok(bad >= 5 && bad < 40, "violent, poor record: " + bad); assert.ok(good >= 50, "clean record, nonviolent: " + good);
});
test("leaving office voids the petition", () => {
  const g = mk("gov", 24), it = petition(g); g.run("G.off=0;G.ex.cr=[]"); const r = g.run(`inboxAct(${it.id},'pardon');G.ex.cr.length`); assert.equal(r, 0);
});

// Sources read 2026-12-28: docs/research/clemency.md. If a state's rule is changed in the game, change the note and this table together.
const RULE = { n: ["AL", "CT", "GA", "SC", "UT"], i: ["ID"], r: ["AZ", "DE", "LA", "MA", "NH", "OK", "PA", "RI", "TX"], f: ["FL"], m: ["MN"], b: ["NE"], v: ["NV"] };
const inState = (st, seed = 24) => { const g = load(); g.run(`MN.on=0;newGame({st:"${st}",pt:"D",sd:${seed},nm:"QA",start:"office",age:50});G.intro=0;lbills=function(){};scandal=function(){};G.bills=[];render=function(){};G.off=1;syncSeat();setExec("gov",G.me);tick(1);xNomAll("S")`); return g; };
test("each state gives its governor the clemency power its own law gives", () => {
  const g = load(); g.run("MN.on=0"); for (const k in RULE) for (const st of RULE[k]) assert.equal(g.run(`CLEM.${st}`), k, st);
  assert.equal(g.run("Object.keys(CLEM).length"), 19); assert.ok(g.run("Object.keys(CLEM).every(k=>CLEMN[k])"));
  assert.deepEqual([...g.run("[...CLEMA].sort()")], ["AK", "AR", "KS", "MI", "MO", "MT", "OH", "WA"]);
});
test("a governor without the power gets no petition, and the board's own decisions are in the news", () => {
  for (const st of ["GA", "UT"]) { const g = inState(st); assert.ok(!petition(g, 80), st); assert.ok(g.run(`G.news.some(n=>/In this state the board decides, not the governor/.test(JSON.stringify(n)))`), st); }
});
test("a board that says no keeps the petition off the desk; a board that says yes is named on the card", () => {
  const g = inState("TX"); let asked = 0, refused = 0;
  for (let i = 0; i < 160; i++) { g.run("G.n.q++;G.news=[];exClemency()"); if (g.run(`G.news.some(n=>/The governor cannot act without its yes/.test(JSON.stringify(n)))`)) refused++; const it = g.run("openI().find(i=>i.sub=='pdn')"); if (it) { asked++; assert.match(it.body, /The Board of Pardons and Paroles voted to recommend release/); g.run(`inboxAct(${it.id},"deny")`); } }
  assert.ok(asked >= 5 && refused >= 5, `${asked} ${refused}`);
});
test("on a board the governor's vote counts as one vote, and a lost vote frees nobody", () => {
  const seen = new Set();
  for (const st of ["FL", "MN", "NE", "NV"]) { const g = inState(st); for (let i = 0; i < 200; i++) { g.run("G.n.q++;exClemency()"); const it = g.run("openI().find(i=>i.sub=='pdn')"); if (!it) continue;
    const seats = g.run(`clemSeats("${it.pn.mode}",openI().find(i=>i.id==${it.id}).pn)`), vote = i % 3 ? "pardon" : "deny"; assert.equal(it.opts[0].l, "Vote for a full pardon"); g.run("G.ex.cr=[]"); g.run(`inboxAct(${it.id},"${vote}")`);
    assert.equal(g.run(`G.ex.cr.some(c=>c.k=="pdn")`), vote == "pardon" && seats > 0, st); if (st == "FL" || st == "MN") assert.ok(seats < 2, "nothing passes without this governor"); seen.add(st + seats); } }
  for (const k of ["FL0", "FL1", "MN0", "MN1", "NE2", "NV1"]) assert.ok(seen.has(k), [...seen].join());
});
test("Idaho's governor is asked only about a crime that can bring life", () => {
  const g = inState("ID"); let n = 0; for (let i = 0; i < 300; i++) { g.run("G.n.q++;exClemency()"); const it = g.run("openI().find(i=>i.sub=='pdn')"); if (it) { n++; assert.equal(it.pn.off, "armed robbery"); g.run(`inboxAct(${it.id},"commute")`); } } assert.ok(n >= 1);
});
test("the attorney general's advice is on the card and remembered either way; an older petition still opens", () => {
  const g = inState("OH", 4), it = petition(g); assert.ok(it.pn.ag); assert.match(it.body, /Attorney General .+ (would let them out|wants the sentence to stand)\./);
  const ok = it.pn.agv > 0 ? "deny" : "commute"; g.run(`inboxAct(${it.id},"${ok}")`); assert.ok(g.run(`who(${it.pn.ag}).mem.some(e=>/against their advice/.test(e.t))`));
  const h = mk("gov", 24), o = petition(h); h.run(`(()=>{const p=openI().find(i=>i.id==${o.id}).pn;delete p.ag;delete p.agv;delete p.adv})()`); h.run(`inboxAct(${o.id},"commute")`); assert.equal(h.run(`G.ex.cr.filter(c=>c.k=="pdn").length`), 1);
});
test("when an official leaves, the rule they proposed leaves with them", () => {
  const g = mk("gov", 24); const id = g.run(`(()=>{const a=ags("S").find(a=>headOf(a)&&exRules("S",a).length);briefItem("S","rule",a);const it=G.inbox.find(i=>i.sub=="rule"&&i.st=="open");vacate("S",a,"dismissed","");return it.id})()`);
  const it = g.run(`G.inbox.find(i=>i.id==${id})`); assert.equal(it.st, "expired"); assert.match(it.res, /left the post, so “.+” was withdrawn\./);
});

test("in the last months a governor who needs a board's yes gets files the board has sent on, and one with no power gets none", () => {
  const n = st => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:23,nm:"QA",start:"office",age:50});G.intro=0;render=function(){};setExec("gov",G.me,"elected");G.off=1;syncSeat();G.inbox=[];G.news=[];exClemency(1);exClemency(2)`); return g.run(`G.inbox.filter(i=>i.sub=="pdn").length`); };
  assert.deepEqual(["PA", "ID", "GA"].map(n), [2, 1, 0]);
});

test("on the four boards the attorney general votes the way the card says they think", () => {
  for (const st of ["FL", "MN", "NE", "NV"]) { let n = 0, tight = 0; const seen = new Set();
    for (const seed of [24, 7, 51]) { const g = inState(st, seed);
      for (let i = 0; i < 250; i++) { g.run("G.n.q++;exClemency()"); const it = g.run("openI().find(i=>i.sub=='pdn')"); if (!it) continue; g.run(`inboxAct(${it.id},"deny")`); if (!it.pn.ag) continue;
        n++; const yes = it.pn.agv > 0, seats = g.run(`CLEMB[clemOf("S")][0]`); seen.add(yes); assert.match(it.body, yes ? /Attorney General .+ would let them out\./ : /Attorney General .+ wants the sentence to stand\./);
        assert.ok(yes ? it.pn.oth >= 1 : it.pn.oth <= seats - 1, `${st}: ${it.body}`); if (it.pn.oth === (yes ? 1 : seats - 1)) tight++; } }
    assert.ok(n >= 40 && seen.size === 2 && (tight || st === "NV"), `${st} ${n} ${[...seen]} ${tight}`); }
});

test("a petition or a governor's defiance left unanswered never does what the player did not choose", () => {
  for (const st of ["OH", "MN", "NE"]) { const g = inState(st); let stay = 0, went = 0;
    for (let i = 0; i < 200; i++) { g.run("G.n.q++;exClemency()"); const it = g.run("openI().find(i=>i.sub=='pdn')"); if (!it) continue; const alone = it.pn.mode && g.run(`clemSeats("${it.pn.mode}",openI().find(i=>i.id==${it.id}).pn)`) === 2;
      const r = JSON.parse(g.run(`G.ex.cr=[];(()=>{const it=G.inbox.find(i=>i.id==${it.id});it.st="open";exAct(it,"auto",1);return JSON.stringify([it.res,G.ex.cr.filter(c=>c.k=="pdn").length])})()`));
      assert.equal(r[1], 0, st); assert.match(r[0], alone ? /You did not vote\. The others freed/ : /You never answered, so .+ stays in prison\./); alone ? went++ : stay++; }
    assert.ok(stay >= 5 && (st !== "NE" || went >= 1), `${st} ${stay} ${went}`); }
  const g = mk("pres", 24), r = JSON.parse(g.run(`(()=>{G.inbox.forEach(i=>i.st="done");G.ex.ord.push({id:9001,l:"F",st:"active",nm:"Fair Rents Order",q:G.n.q,by:0});briefItem("F","dispF",null);const it=openI().find(i=>i.sub=="dispF"),c=G.cap=4,n=(G.gov.mem||[]).length;exAct(it,"auto",1);return JSON.stringify([it.res,G.cap-c,(G.gov.mem||[]).length-n])})()`));
  assert.deepEqual(r, ["You did not respond, and the state went on refusing.", 0, 0]);
});
