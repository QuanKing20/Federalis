"use strict";
// Moves for the minority party: a majority carrier, amending into a majority bill, a hearing for a vote.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
// A small, real bill: it used to copy the career's first bill, a cut to a corporate tax Ohio does not levy, which cost nothing.
function setup() {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:6,nm:"Mn QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  g.run("elect=function(){}");
  g.run(`(()=>{const c=pch(),P=[{t:"tax",k:"inc",d:-.1}];const b=mkB("Mn Act",P,{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,c,false);G.mnT=b.id;const C=cmte(b.ch,b.cm),ch=who(C.chair);ch.ideo=ch.p=="R"?5:-5;let n=0;for(const m of members(b.ch)){if(!m.P&&m.p==ch.p&&m.id!=ch.id&&n<5){m.ideo=b.i;m.loy=.4;n++}}})()`);
  return g;
}
const BILLQ = (g, e) => J(g, `(()=>{const b=G.bills.concat(G.done).find(x=>x.id==G.mnT);return ${e}})()`);
const tickTo = (g, cond) => { for (let i = 0; i < 12 && !J(g, cond); i++) g.run("tick()"); return J(g, cond); };

test("a minority member stuck behind the other party's chair is offered majority carriers, once", () => {
  const g = setup();
  assert.ok(tickTo(g, `G.inbox.some(i=>i.sub=="mccarry"&&i.st=="open")`), "an offer appears");
  const c = J(g, `(()=>{const i=G.inbox.find(i=>i.sub=="mccarry");return{n:i.cands.length,opts:i.opts.map(o=>o.id),body:i.body,ps:i.cands.map(id=>who(id).p),chair:cmte(G.bills.find(b=>b.id==i.bill).ch,G.bills.find(b=>b.id==i.bill).cm).chair}})()`);
  assert.ok(c.n >= 1 && c.n <= 3); assert.ok(c.opts.includes("mcno"));
  const cp = J(g, `who(${c.chair}).p`); assert.ok(c.ps.every(p => p === cp), "all carriers are of the chair's party");
  assert.match(c.body, /you stay the author/);
  g.run("tick();tick()"); assert.equal(J(g, `G.inbox.filter(i=>i.sub=="mccarry").length`), 1, "one card per bill");
});
test("a carrier changes the chair's view and the members' votes, costs a slot, and is remembered", () => {
  const g = setup(); tickTo(g, `G.inbox.some(i=>i.sub=="mccarry"&&i.st=="open")`);
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="mccarry"),b=G.bills.find(x=>x.id==it.bill),C=cmte(b.ch,b.cm),ch=who(C.chair);
   const before={ok:chairOK(ch,b,0),n:members(b.ch).filter(m=>!m.P&&vote(m,bv(b,b.p))>0).length,lean:members(b.ch).filter(m=>!m.P&&m.p==ch.p).reduce((s,m)=>s+V(m,bv(b,b.p)),0)};G.cap=3;const m=who(it.cands[0]);m.chr="keeper";const t=mcAct(it,"mc0");
   const after={ok:chairOK(ch,b,0),n:members(b.ch).filter(m=>!m.P&&vote(m,bv(b,b.p))>0).length,lean:members(b.ch).filter(m=>!m.P&&m.p==ch.p).reduce((s,m)=>s+V(m,bv(b,b.p)),0),mc:b.mc,spid:b.sp.id,cos:b.cos.includes(m.id),cap:G.cap,mem:(m.mem||[]).some(x=>/carried your bill/.test(x.t||"")),t};return{before,after,id:m.id}})()`);
  assert.equal(r.after.mc, r.id); assert.equal(r.after.spid, 0, "the player stays the author"); assert.ok(r.after.cos);
  assert.equal(r.after.cap, 2, "one slot"); assert.ok(r.after.mem, "the carrier remembers");
  assert.ok(r.after.n >= r.before.n, "no member loses a Yea"); assert.ok(r.after.lean > r.before.lean + 1, "the carrier's party moves toward Yea: " + JSON.stringify(r));
});
test("each kind of member asks for something different", () => {
  const out = {};
  for (const k of ["dealer", "keeper", "crusader", "fighter", "climber", "homebody"]) {
    const g = setup(); tickTo(g, `G.inbox.some(i=>i.sub=="mccarry"&&i.st=="open")`);
    out[k] = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="mccarry");G.cap=3;const m=who(it.cands[0]);m.chr="${k}";m.cat=m.cat==null?0:m.cat;const t=mcAct(it,"mc0");return{t,cap:G.cap,dl:G.dl.filter(d=>d.mid==m.id&&d.st=="open").length,ob:(G.ob||[]).filter(o=>o.cr==m.id&&o.st=="open").length}})()`);
  }
  assert.equal(out.fighter.cap, 1, "a fighter wants you beside them: two slots in all");
  assert.match(out.climber.t, /lead/); assert.match(out.homebody.t, /name stays out/);
  assert.ok(out.dealer.dl + out.dealer.ob >= 1 && out.keeper.dl + out.keeper.ob >= 1 && out.crusader.dl >= 1, "dealer, keeper and crusader leave a debt: " + JSON.stringify(out));
  assert.equal(new Set(Object.values(out).map(x => x.t)).size >= 5, true, "the answers differ");
});
test("a player who ignores the offer sees no change", () => {
  const a = setup(), b = setup();
  for (let i = 0; i < 6; i++) { a.run("tick()"); b.run("tick()"); }
  const s = g => BILLQ(g, `[b.st,b.age,b.mc==null,b.hs||0]`);
  assert.deepEqual(s(a), s(b));
  assert.ok(BILLQ(a, "b.mc==null"));
});
function hostSetup() {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:6,nm:"Mn QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){};elect=function(){}');
  g.run(`(()=>{const c=pch(),h0_=h0(),P1=parse("Spend $10 million on infrastructure.",h0_,false).P,P2=parse("Spend $40 million on infrastructure.",h0_,false).P;
   const b=mkB("Mn Roads",P1,{id:0,p:G.me.p},h0_,G.bid++);fileBill(b,c,false);G.mnT=b.id;const C=cmte(b.ch,b.cm),ch=who(C.chair);ch.ideo=ch.p=="R"?5:-5;
   const m=members(c).find(z=>!z.P&&z.p==ch.p&&z.id!=ch.id);const h=mkB("Host Roads",P2,{id:m.id,p:m.p},h0_,G.bid++);fileBill(h,c,false);h.hn=1;h.hd=G.n.q;m.ideo=h.i;m.loy=.4;G.mnH=h.id;G.mnM=m.id;G.bills=G.bills.filter(x=>x===b||x===h||x.ch!==c);genBill=function(){return null}})()`); // no other bill in the chamber can be the host
  return g;
}
test("a minority bill that the chair will not hear can ride on a majority member's bill, with credit", () => {
  const g = hostSetup();
  assert.ok(tickTo(g, `G.inbox.some(i=>i.sub=="mfold"&&i.st=="open")`), "the offer appears");
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="mfold"),h=G.bills.find(x=>x.id==it.host),p0=h.ver[h.ch]||h.p,before=p0.length,sum=P=>+P.reduce((n,p)=>n+p.d,0).toFixed(3),d0=sum(p0),dm=sum(G.bills.find(x=>x.id==G.mnT).p);G.cap=2;const t=mfAct(it,"mfyes");const mine=G.bills.concat(G.done,G.arch||[]).find(x=>x.id==G.mnT);
    return{t,cap:G.cap,hostId:h.id,after:(h.ver[h.ch]||h.p).length,before,d0,dm,d1:sum(h.ver[h.ch]||h.p),cred:(h.cred||[]).length,cos:h.cos.includes(0),mineSt:mine.st,why:mine.why,mem:(who(G.mnM).mem||[]).some(x=>/amendment that made their bill stronger/.test(x.t||"")),row:mfRow(h)}})()`);
  assert.equal(r.hostId, J(g, "G.mnH")); assert.equal(r.after, r.before, "both spend on roads, so the law has one amount, not two lines"); assert.ok(r.dm > 0); assert.ok(Math.abs(r.d1 - r.d0 - r.dm) < .002, "and the amount is the sum: " + JSON.stringify(r)); assert.equal(r.cap, 1);
  assert.equal(r.mineSt, "dead"); assert.match(r.why, /no loss on the record/); assert.ok(r.cred === 1 && r.cos && r.mem);
  assert.match(r.row[1], /added at your request/);
});
test("no host bill, no offer: a lone minority bill gets no folding card", () => {
  const g = setup(); for (let i = 0; i < 6; i++) g.run("tick()");
  assert.equal(J(g, `G.inbox.filter(i=>i.sub=="mfold").length`), 0);
});
test("a dealer chair sells a hearing for a promise on the ledger; a fighter does not", () => {
  const out = {};
  for (const k of ["dealer", "fighter"]) {
    const g = setup(); g.run(`(()=>{const b=G.bills.find(x=>x.id==G.mnT),C=cmte(b.ch,b.cm);who(C.chair).chr="${k}";b.mcq=1;b.mfq=1})()`);
    out[k] = tickTo(g, `G.inbox.some(i=>i.sub=="mhear"&&i.st=="open")`); out[k + "g"] = g; if(process.env.DBG)console.log(k,out[k],J(g,`[G.n.q,G.inbox.filter(i=>i.st=="open").map(i=>i.sub||i.k)]`));
  }
  assert.equal(out.dealer, true, "the dealer offers a trade"); assert.equal(out.fighter, false, "a fighter does not sell a hearing");
  const g = out.dealerg;
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="mhear"),b=G.bills.find(x=>x.id==it.bill),ch=who(it.mid);const before=chairOK(ch,b,0);G.cap=2;const dl0=G.dl.length,ob0=(G.ob||[]).length;const t=mhAct(it,"mhyes");
    const after=chairOK(ch,b,0);const ledger=(G.dl.length-dl0)+((G.ob||[]).length-ob0);return{before,after,cap:G.cap,ledger,t,mem:(ch.mem||[]).some(x=>/promised a vote in return for a hearing/.test(x.t||""))}})()`);
  if(process.env.DBG)console.log(JSON.stringify(r));assert.equal(r.before, false); assert.equal(r.after, true, "the chair will now hear it"); assert.equal(r.cap, 1); assert.ok(r.ledger >= 1, "the promise is on the ledger: " + r.t); assert.ok(r.mem);
  g.run("tick()"); assert.ok(BILLQ(g, "b.hd>0||b.hn==1||b.st!='committee'"), "a hearing follows");
});
test("shipped: script tag, inventory entry and research note", () => {
  assert.match(fs.readFileSync("desktop-preview/index.html", "utf8"), /src\/minority\.js/);
  assert.ok(JSON.parse(fs.readFileSync("desktop-preview/tools/runtime-profile/inventory.json", "utf8"))["src/minority.js"]);
  assert.ok(fs.existsSync("docs/research/minority-moves.md"));
});

test("when a carrier offer opens for a stalled bill, the chair's 'will not schedule' card closes (one card per stall)", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:3,nm:"Dana Reyes",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;render=function(){}');
  g.run('TTL="";TXT="Raise the minimum wage to $15 an hour.";DR=null;an();intro()');
  const r = JSON.parse(g.run('(()=>{let n=0,a=null;for(;n<4;n++){tick();G.en&&(G.en.seen=1);G.mm=[];const w=officeWork().inbox.filter(i=>i.st=="open");const mc=w.filter(i=>i.sub=="mccarry").length,ch=w.filter(i=>/^ch\\d+$/.test(i.key||"")).length;if(mc){a={n,mc,ch};break}}return JSON.stringify(a)})()'));
  assert.ok(r, "a carrier offer opened within four quarters");
  assert.equal(r.ch, 0, "the chair-stall card for the same bill is closed: " + JSON.stringify(r));
});

test("the carrier card draws each possible carrier as a person: face, role, what they want and their own button", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:3,nm:"Dana Reyes",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;render=function(){}');
  g.run('TTL="";TXT="Raise the minimum wage to $15 an hour.";DR=null;an();intro();tick()');
  const r = JSON.parse(g.run('(()=>{const it=G.inbox.find(i=>i.st=="open"&&i.sub=="mccarry");if(!it)return JSON.stringify(null);return JSON.stringify({h:itemH(it),n:it.opts.filter(o=>o.pick).length})})()'));
  assert.ok(r, "a carrier card opened");
  const cards = (r.h.match(/class="pp-c"/g) || []).length;
  assert.ok(cards >= 2 && cards === r.n, "one person card per carrier: " + cards + " of " + r.n);
  assert.match(r.h, /<span>Wants<\/span>/);
  assert.match(r.h, /inboxAct\(\d+,'mc0'\)/);
  assert.match(r.h, />Not now</, "the non-person choice stays a plain button");
});

function ohio(sd = 3) {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"Dana Reyes",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;render=function(){}`);
  return g;
}
test("a favor you owe and never answer is a broken promise: the debt is marked broken and the creditor remembers a betrayal", () => {
  const g = ohio();
  const r = JSON.parse(g.run(`(()=>{const ch=members(pch()).find(m=>!m.P&&m.p=="R");const b=G.bills.find(x=>!x.req&&x.st=="committee");const o=obMake(ch,G.me,b,"vote");
   const it=post("ask",{key:"ob"+o.id,mid:ch.id,bill:b.id,ch:b.ch,sub:"trade",ob:o.id,t:"Return the favor",body:"x",dl:1,opts:[{id:"yes",l:"Yes"},{id:"no",l:"No"}]});
   const before=(ch.mem||[]).length;let n=0;while(it.st=="open"&&n++<6)tick();
   return JSON.stringify({ob:o.st,card:it.st,betray:(ch.mem||[]).filter(x=>x.k=="betray"||x.t=="betray").length,n})})()`));
  assert.equal(r.card, "expired", JSON.stringify(r));
  assert.equal(r.ob, "broken", "an unanswered debt is broken, not lapsed: " + JSON.stringify(r));
});
test("the hearing price fits the chair: a climber asks for credit, a keeper for your word, a dealer for a vote on a named bill", () => {
  const seen = new Set();
  for (let sd = 3; sd < 60 && new Set([...seen].map(x => x.split("|")[0])).size < 2; sd++) { // careers are read until two kinds of chair were met
    const g = load();
    g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"Dana Reyes",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;render=function(){}`);
    g.run('TTL="";TXT="Raise the minimum wage to $15 an hour.";DR=null;an();intro()');
    for (let q = 0; q < 9; q++) {
      g.run("tick();G.en&&(G.en.seen=1);G.mm=[]");
      const c = JSON.parse(g.run('JSON.stringify(G.inbox.filter(i=>i.sub=="mhear").map(i=>({b:i.body,o:i.opts[0].l})))'));
      for (const x of c) { const k = /climber/.test(x.b) ? "climber" : /keeper/.test(x.b) ? "keeper" : "dealer"; seen.add(k + "|" + x.o + "|" + x.b.match(/will schedule one for ([^.]*)\./)[1].replace(/“[^”]*”/, "“X”")); }
    }
  }
  const prices = [...seen];
  assert.ok(prices.length >= 2, "at least two kinds of chair were met: " + prices.join(" // "));
  const byKind = {}; for (const p of prices) { const [k, , t] = p.split("|"); (byKind[k] = byKind[k] || new Set()).add(t); }
  const all = Object.values(byKind).map(s => [...s][0]);
  assert.equal(new Set(all).size, all.length, "no two kinds of chair ask for the same thing: " + JSON.stringify(Object.fromEntries(Object.entries(byKind).map(([k, v]) => [k, [...v]]))));
});
test("a fold offer is looked for every quarter: a host that appears after the first check still produces the offer", () => {
  let g;
  const fold = () => JSON.parse(g.run('JSON.stringify(officeWork().inbox.filter(i=>i.st=="open"&&i.sub=="mfold").length)'));
  let waited = 0; // the bill is checked while no moving majority bill covers its ground; careers are read until one has such a quarter
  for (let sd = 3; sd < 20 && !waited; sd++) { g = ohio(sd); g.run('TTL="";TXT="Spend $10 million on infrastructure.";DR=null;an();intro()');
  for (let q = 0; q < 6 && !waited && fold() == 0; q++) { g.run("tick();G.en&&(G.en.seen=1);G.mm=[]"); if (JSON.parse(g.run("(()=>{const b=G.bills.find(x=>x.sp.id==0);return !!(b&&b.mfq)})()"))) waited = 1; } }
  assert.ok(waited, "the bill was checked at least once with no host");
  assert.equal(fold(), 0, "no host yet, so no offer");
  g.run(`(()=>{const b=G.bills.find(x=>x.sp.id==0),C=cmte(b.ch,b.cm),chair=who(C.chair),sp=members(b.ch).find(m=>!m.P&&m.p==chair.p);const d=parse("Spend $50 million on public schools.",G.S[G.home],false);
    const h=mkB("Schools Host",d.P,{id:sp.id,p:sp.p},h0(),G.bid++);fileBill(h,b.ch,false);h.st="committee";h.hd=G.n.q+2;h.hs=1;G.hostId=h.id})()`);
  // one offer at a time: a carrier offer for the same bill comes first, and the fold follows once it is set aside
  g.run('(()=>{const c=G.inbox.find(i=>i.st=="open"&&i.sub=="mccarry");if(c)inboxAct(c.id,"mcno")})()');
  let n = 0; while (fold() == 0 && n++ < 3) g.run("tick();G.en&&(G.en.seen=1);G.mm=[]");
  assert.equal(fold(), 1, "the host appeared after the first check and the fold offer still came");
});
test("one card per stall: 'will die' and 'will not schedule' do not sit beside a hearing, carrier or fold offer for the same bill", () => {
  const g = ohio();
  g.run('TTL="";TXT="Raise the minimum wage to $15 an hour.";DR=null;an();intro()');
  const r = JSON.parse(g.run('(()=>{let bad=null;for(let n=0;n<9;n++){tick();G.en&&(G.en.seen=1);G.mm=[];const w=officeWork().inbox.filter(i=>i.st=="open");for(const i of w){if(/^c[hix]\\d+$/.test(i.key||"")&&w.some(j=>j!==i&&j.bill===i.bill&&(/^(mccarry|mfold|mhear)$/.test(j.sub||"")||(j.key=="cx"+i.bill&&i.key!="cx"+i.bill))))bad={n,key:i.key,t:i.t}}}return JSON.stringify(bad)})()'));
  assert.equal(r, null, "two open cards about the same stall: " + JSON.stringify(r));
});

test("a sponsor refuses a provision that pulls against their own bill or their positions, even when it would add votes", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Dana Reyes",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;render=function(){}');
  const r = J(g, `(()=>{const s=h0(),P=t=>parse(t,s,false).P,m=members(pch()).filter(x=>!x.P&&x.p=="R").sort((a,b)=>b.ideo-a.ideo)[0],inc=P("Raise the income tax by 0.5 points.")[0];
    const x=mkB("Relief",P("Cut the sales tax by 0.5 points."),{id:m.id,p:"R"},s,G.bid++),M=members(pch());
    return{tax:mfPulls(m,x.p,inc),bySales:mfPulls(m,x.p,P("Raise the sales tax by 0.2 points.")[0]),same:mfPulls(m,x.p,P("Cut the income tax by 0.2 points.")[0]),
      against:mfPulls(m,P("Spend $20 million on infrastructure."),inc),roads:mfPulls(m,P("Spend $40 million on infrastructure."),P("Spend $10 million on infrastructure.")[0]),
      y0:yesN(M,x,x.p),y1:yesN(M,x,x.p.concat([inc]))}})()`);
  assert.ok(r.y1 > r.y0, "the vote count alone would have welcomed the tax: " + JSON.stringify(r));
  assert.equal(r.tax, true, "a sales tax relief bill does not take an income tax rise"); assert.equal(r.bySales, true);
  assert.equal(r.against, true, "a conservative does not take a tax rise into an unrelated bill either");
  assert.equal(r.same, false, "another tax cut fits"); assert.equal(r.roads, false, "more of the same fits");
});
function foldedLaw(edit) {
  const g = hostSetup(); tickTo(g, `G.inbox.some(i=>i.sub=="mfold"&&i.st=="open")`);
  g.run(`G.cap=2;mfAct(G.inbox.find(i=>i.sub=="mfold"&&i.st=="open"),"mfyes");G.mm=[]`);
  return J(g, `(()=>{const h=G.bills.find(x=>x.id==G.mnH);h.fin=(${edit || "P=>P"})(h.ver[h.ch]||h.p);h.st="exec";G.gov.ideo=h.i;mkDeal({k:"sign",by:"them",mid:G.gov.id,bill:h.id,t:"sign it",side:1});execStep(h);
    const m=G.mm.find(x=>x.k=="law"+h.id);return{st:h.st,kick:m&&m.kicker,row:m&&m.lines[0],html:m?momentH():"",ms:G.ms.some(x=>x.k=="mfl"+h.id),news:G.news.map(n=>n.t||n.h||JSON.stringify(n)).slice(0,8)}})()`);
}
test("when the host bill is signed, the player is told their idea became law", () => {
  const r = foldedLaw();
  assert.equal(r.st, "law"); assert.equal(r.kick, "Your idea became law");
  assert.equal(r.row[0], "Your idea in the law:"); assert.match(r.row[1], /infrastructure/); assert.match(r.html, /Your idea in the law/); assert.equal(r.ms, true);
});
test("no false credit: when the provision was taken out before signing, the news says so and no moment opens", () => {
  const r = foldedLaw('P=>[{t:"tax",k:"sal",d:-.1}]');
  assert.equal(r.st, "law"); assert.equal(r.kick, undefined); assert.equal(r.ms, false);
  assert.ok(r.news.some(t => /without your provision/.test(JSON.stringify(t))), JSON.stringify(r.news));
});
test("an open hearing offer holds back the carrier and fold offers for the same bill, and only for that bill", () => {
  const g = setup();
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.mnT);b.hs=2;b.age=3;post("chair",{key:"mh"+b.id,sub:"mhear",mid:cmte(b.ch,b.cm).chair,bill:b.id,ch:b.ch,t:"x",body:"x",dl:3,opts:[{id:"mhno",l:"No"}]});
    mcTick();const held=G.inbox.filter(i=>i.st=="open"&&i.bill==b.id&&/^(mccarry|mfold|mhear)$/.test(i.sub||"")).length;
    G.inbox.find(i=>i.sub=="mhear").st="done";mcTick();return{held,after:G.inbox.some(i=>i.st=="open"&&i.bill==b.id&&i.sub=="mccarry")}})()`);
  assert.equal(r.held, 1, "one card for the stall"); assert.equal(r.after, true, "the carrier offer comes once the hearing offer is answered");
});

test("a provision joins one it only adds to; a different one, or a time-limited one, stays its own line", () => {
  const g = load(); g.run('newGame({st:"OH",pt:"D",sd:3,nm:"Mn QA",start:"office",age:40});G.intro=0');
  const r = J(g, `(()=>{const P=t=>parse(t,h0(),false).P,j=(a,b)=>mfJoin(P(a),P(b)[0]);const x=j("Spend $5 million on police.","Spend $3 million on police.");
    return{one:x.length,sum:D(x[0],h0()),want:D(P("Spend $8 million on police.")[0],h0()),other:j("Spend $5 million on police.","Spend $3 million on infrastructure.").length,
      pilot:j("Spend $5 million on police.","Spend $3 million on police for two years.").length,up:j("Raise the sales tax by 0.5 points.","Cut the sales tax by 0.2 points.").length,wage:j("Raise the minimum wage to $15 an hour.","Raise the minimum wage to $16 an hour.").length}})()`);
  assert.equal(r.one, 1); assert.equal(r.sum, r.want); assert.deepEqual([r.other, r.pilot, r.up, r.wage], [2, 2, 2, 2]);
});
// time left when the offer is made: q0 quarters before the session boundary
const late = (g, left) => g.run(`(()=>{const b=G.bills.find(x=>x.id==G.mnT);for(const i of G.inbox)i.st="done";b.hs=2;b.age=2;b.mcq=0;b.mhq=0;b.mfo=1;b.hn=0;b.hd=0;b.qn=1;b.lm=1;while(sessLeft(b)!=${left})G.n.q++;})()`);
test("no carrier and no hearing is offered when too little of the session is left; the card names the last quarter, and accepting then still gets the hearing", () => {
  for (const sub of ["mccarry", "mhear"]) {
    const make = left => { const g = setup(); late(g, left);
      g.run(`(()=>{const b=G.bills.find(x=>x.id==G.mnT),c=who(cmte(b.ch,b.cm).chair);c.chr="dealer";${sub == "mhear" ? "b.mcq=1" : "b.mhq=1;c.ideo=b.i+(c.p=='R'?1.1:-1.1)"}})();mcTick()`); return g; };
    assert.equal(J(make(2), `G.inbox.some(i=>i.st=="open"&&i.sub=="${sub}")`), false, sub + ": two quarters left is too late");
    const g = make(3), it = J(g, `(i=>i&&{body:i.body,left:i.due-G.n.q,now:qlab(G.n.q)})(G.inbox.find(i=>i.st=="open"&&i.sub=="${sub}")||null)`);
    assert.ok(it, sub + ": three quarters left is enough"); assert.equal(it.left, 1, "this is the last quarter to accept");
    assert.ok(it.body.includes("a deal after " + it.now + " comes too late"), it.body);
    g.run(`G.cap=3;const IT=G.inbox.find(i=>i.st=="open"&&i.sub=="${sub}");${sub == "mhear" ? 'mhAct(IT,"mhyes")' : 'mcAct(IT,"mc0")'}`);
    g.run("tick();tick()"); assert.ok(BILLQ(g, "b.hn==1||b.st!='committee'"), sub + ": accepted in the last quarter, the bill is still heard");
    assert.notEqual(BILLQ(g, "b.why||''").includes("without a hearing"), true);
  }
});
test("an offer that has become too late is refused without charging anything, and is taken off the desk", () => {
  const g = setup(); tickTo(g, `G.inbox.some(i=>i.sub=="mccarry"&&i.st=="open")`);
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="mccarry"&&i.st=="open"),b=G.bills.find(x=>x.id==it.bill);b.qn=1;b.lm=1;while(sessLeft(b)!=1)G.n.q++;G.cap=3;const dl=G.dl.length,t=mcAct(it,"mc0"),c=G.cap;mRefresh();return{t,c,dl:G.dl.length-dl,mc:b.mc==null,st:it.st,res:it.res}})()`);
  assert.match(r.t, /Too little of the session/); assert.deepEqual([r.c, r.dl, r.mc, r.st], [3, 0, true, "expired"]); assert.match(r.res, /Too little/);
});
test("before paying, the card says how far off the chair is, and what it says is what happens", () => {
  const seen = {};
  for (let gap = 24; gap <= 64; gap += 2) {
    const g = setup();
    const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.mnT),c=who(cmte(b.ch,b.cm).chair);c.ideo=b.i+(c.p=="R"?1:-1)*${gap}*.05;b.hs=2;b.age=2;if(chairOK(c,b,0))return null;mcTick();const it=G.inbox.find(i=>i.st=="open"&&i.sub=="mccarry");if(!it)return null;
      const f=mcFar(b,c,who(it.cands[0]));if(f.m)f.m=f.m.id;G.cap=3;who(it.cands[0]).chr="keeper";const body=it.body;mcAct(it,"mc0");const ok=chairOK(c,b,0);let more=null;
      if(f.k=="cos"){b.cos.push(f.m);more=chairOK(c,b,0)}if(f.k=="amend"){b.ver[b.ch]=f.a&&amendOpts(b,b.ver[b.ch]||b.p).find(a=>a.id==f.a.id).fn(b.ver[b.ch]||b.p);more=chairOK(c,b,0)}return{k:f.k,body,ok,more}})()`);
    if (!r) continue; seen[r.k] = r;
    assert.equal(r.ok, r.k === "yes", `gap ${gap}: the card said ${r.k}`); if (r.more !== null) assert.equal(r.more, true, `gap ${gap}: the further step named on the card works`);
    assert.match(r.body, { yes: /With a carrier, .* would schedule the hearing/, cos: /A carrier alone is not enough: .* one more (Republican|Democrat)/, amend: /only if the text changed too/, no: /A carrier will not be enough: .* would still refuse/ }[r.k]);
  }
  assert.ok(seen.yes && seen.no, "both ends are covered: " + Object.keys(seen));
  assert.ok(seen.cos || seen.amend, "and a middle case: " + Object.keys(seen));
});
test("a hearing that is already set or held is not for sale", () => {
  for (const f of ["b.hn=1", "b.hd=G.n.q+1"]) {
    const g = setup();
    const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.mnT),c=who(cmte(b.ch,b.cm).chair);c.chr="dealer";b.hs=2;b.age=3;b.mcq=1;const sold=()=>G.inbox.filter(i=>i.st=="open"&&i.sub=="mhear"&&i.bill==b.id);
      mhTick();const free=sold()[0];if(!free)return null;G.cap=2;${f};const t=mhAct(free,"mhyes"),cap=G.cap,dl=G.dl.length+(G.ob||[]).length;mRefresh();const gone=sold().length;b.mhq=0;mhTick();return{t,cap,gone,again:sold().length,hfv:b.hfv==null}})()`);
    assert.ok(r, "with nothing scheduled the dealer does sell one"); assert.match(r.t, /already scheduled/);
    assert.deepEqual([r.cap, r.gone, r.again, r.hfv], [2, 0, 0, true], f);
  }
});

test("a career that owes any of these debts saves and opens again, with the debt and the bill as they were", () => {
  for (const [sub, act, kind] of [["mccarry", "mc0", "dealer"], ["mccarry", "mc0", "keeper"], ["mccarry", "mc0", "crusader"], ["mccarry", "mc0", "fighter"], ["mccarry", "mc0", "climber"], ["mccarry", "mc0", "homebody"], ["mccarry", "mc0", "loyalist"],
    ["mhear", "mhyes", "dealer"], ["mhear", "mhyes", "keeper"], ["mhear", "mhyes", "climber"], ["mfold", "mfyes", ""]]) for (const trade of kind == "dealer" ? [0, 1] : [1]) {
    const g = sub == "mfold" ? hostSetup() : setup();
    g.run(`(()=>{const b=G.bills.find(x=>x.id==G.mnT),c=who(cmte(b.ch,b.cm).chair);c.rel=20;${sub == "mhear" ? `c.chr="${kind}";b.mcq=1;b.mfo=1` : sub == "mccarry" ? "b.mhq=1;b.mfo=1" : "b.mhq=1;b.mcq=1"};${trade ? "" : "tradeFor=()=>null;"}})()`);
    assert.ok(tickTo(g, `G.inbox.some(i=>i.sub=="${sub}"&&i.st=="open")`), sub + " " + kind + " is offered");
    const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="${sub}"&&i.st=="open"),id=it.bill;G.cap=3;${sub == "mccarry" ? `const m=who(it.cands[0]);m.chr="${kind}";m.cat=m.cat==null?0:m.cat;` : ""}
      const t=${sub == "mccarry" ? "mcAct" : sub == "mhear" ? "mhAct" : "mfAct"}(it,"${act}");const see=()=>JSON.stringify([G.ob||[],G.dl||[],G.bills.map(b=>[b.id,b.st,b.mc,b.mcc,b.hfv,b.mhc,b.cred,b.cos])]);
      const a=see(),s=saveText();const other=G.seed;newGame({st:"CA",pt:"R",sd:99,nm:"Other",start:"office",age:50});const err=loadText(s);return{t,err:err===undefined?null:err,msg:typeof msg=="string"?msg:"",same:see()===a,st:G.home}})()`);
    assert.equal(r.st, "OH", `${sub} ${kind}: the career did not open: ` + JSON.stringify(r)); assert.equal(r.same, true, `${sub} ${kind}: debts and bills survive`);
  }
});
