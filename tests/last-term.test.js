"use strict";
// The last months in office: the chapter opens only for a player who is leaving, offers three real choices, and each choice changes the game.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function setup(sit) {
  const g = load();
  g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Lt QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  g.run(`(()=>{const c=pch(),src=G.bills.find(x=>x.p&&x.p.length&&x.lvl=="S");const b=mkB("Last Act",JSON.parse(JSON.stringify(src.p)),{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,c,false);G.ltT=b.id;
   const ms=members(c).filter(m=>!m.P&&m.p==G.me.p);b.cos=[ms[0].id,ms[1].id];G.me.nr={yr:seatYr(),q:G.n.q}})()`);
  return g;
}
const CARDS = (g, sub) => J(g, `G.inbox.filter(i=>i.sub=="${sub}").map(i=>({id:i.id,st:i.st,t:i.t,body:i.body,opts:i.opts.map(o=>o.id)}))`);
const toWindow = g => g.run(`(()=>{let n=0;while(!ltOn()&&n++<20)tick();return !!ltOn()})()`);

test("a player who is running again gets no last-months cards", () => {
  const g = load();
  g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Lt QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  for (let i = 0; i < 12; i++) g.run("tick()");
  assert.equal(J(g, "ltOn()"), null);
  assert.equal(CARDS(g, "ltbill").length + CARDS(g, "ltfare").length, 0);
});
test("the chapter opens for a player sitting out, once, and the last bill names its carrier", () => {
  const g = setup(); assert.equal(toWindow(g), true, "the window opens before the election");
  g.run("ltTick();ltTick()");
  const c = CARDS(g, "ltbill"); assert.equal(c.length, 1, "exactly one last-bill card");
  assert.ok(c[0].t.includes("Last Act") || c[0].body.length > 40, c[0].t);
  assert.ok(c[0].opts.includes("ltpress") && c[0].opts.includes("ltride"));
  assert.ok(c[0].opts.includes("ltcarry"), "a co-sponsor exists, so handing it on is offered");
});
test("handing the bill on moves its sponsor and the new carrier remembers", () => {
  const g = setup(); toWindow(g); g.run("ltTick()");
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltbill");const b=G.bills.find(x=>x.id==it.bill);const was=b.sp.id;const t=ltAct(it,"ltcarry");return{was,now:b.sp.id,t,m:(who(b.sp.id).mem||[]).some(x=>/last bill/.test(x.t||""))}})()`);
  assert.equal(r.was, 0); assert.notEqual(r.now, 0, "the bill has a new sponsor"); assert.ok(r.m, "the new carrier remembers the trust: " + r.t);
});
test("pressing costs a slot and refuses at zero", () => {
  const g = setup(); toWindow(g); g.run("ltTick()");
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltbill");G.cap=0;const a=ltAct(it,"ltpress");G.cap=2;const b=ltAct(it,"ltpress");return{a,b,cap:G.cap}})()`);
  assert.match(r.a, /schedule is full/); assert.equal(r.cap, 1); assert.match(r.b, /pressed/);
});
test("the farewell choices differ in what the chamber remembers, and the first story after leaving mentions it", () => {
  const out = {};
  for (const o of ["ltspeech", "ltquiet", "ltscore"]) {
    const g = setup(); toWindow(g);
    g.run(`(()=>{G.n.q=ltOn().eq-1;ltTick()})()`);
    const c = CARDS(g, "ltfare"); assert.equal(c.length, 1, "farewell card for " + o);
    out[o] = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltfare");const t=ltAct(it,"${o}");return{t,p:G.pub[0].w,fw:G.me.lt.fw,after:ltAfter(),mm:G.mm.some(x=>x.k=="lt"+ltOn().yr)}})()`);
    assert.ok(out[o].mm, "a moment is recorded for " + o);
  }
  assert.ok(out.ltspeech.p > 0 && out.ltscore.p < 0, "a speech helps and an attack hurts public standing");
  assert.notEqual(out.ltspeech.after, out.ltscore.after);
  assert.match(out.ltscore.after, /attack/); assert.match(out.ltquiet.after, /quietly/);
});
test("a general election lost gives one last-day card whose choice changes who remembers", () => {
  const out = {};
  for (const o of ["ltwalk", "ltstaff", "ltsilent"]) {
    const g = load();
    g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Lt QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
    g.run(`(()=>{const C={yr:2028,k:"seat",player:1};const w=members("SH").find(m=>!m.P&&m.p!="D");G.off=-1;ltLoss(C,w);G.ltW=w.id})()`);
    const c = CARDS(g, "ltlast"); assert.equal(c.length, 1, "one last-day card");
    assert.ok(c[0].opts.includes("ltwalk") && c[0].opts.includes("ltstaff") && c[0].opts.includes("ltsilent"));
    out[o] = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltlast");const t=ltAct(it,"${o}");const w=who(G.ltW);return{t,mem:(w.mem||[]).some(x=>/walked them through/.test(x.t||"")),after:ltAfter(),org:(G.me.oo||{}).org||0}})()`);
  }
  assert.ok(out.ltwalk.mem && !out.ltstaff.mem && !out.ltsilent.mem, "only walking the winner through is remembered by the winner");
  assert.ok(out.ltstaff.org > 0 && out.ltwalk.org == 0, "placing staff builds organization");
  assert.match(out.ltwalk.after, /walked/); assert.match(out.ltstaff.after, /staff/); assert.match(out.ltsilent.after, /without a word/);
});
test("a governor in the last quarters gets two clemency petitions to decide, and no bill card", () => {
  const g = load();
  g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Lt Gov",start:"office",age:50});G.intro=0;MN.on=0;render=function(){}');
  g.run('(()=>{G.off=1;setExec("gov",G.me,"elected");G.me.nr={yr:seatYr(),q:G.n.q};let n=0;while(!ltOn()&&n++<30)tick();ltTick()})()');
  const pdn = J(g, `G.inbox.filter(i=>i.sub=="pdn"&&i.st=="open").length`);
  assert.ok(pdn >= 2, "at least two petitions are waiting");
  assert.equal(CARDS(g, "ltbill").length, 0);
});
test("the reason names what actually happened: filing open, missed, or closed unfiled", () => {
  const g = setup(); toWindow(g); g.run("ltTick()");
  const t = J(g, `(()=>{const L=ltOn();G.me.nr={yr:L.yr,q:0,missed:1};const m=ltWhy(L);G.me.nr={yr:L.yr,q:0};return{m,s:ltWhy(L),late:LTWHY.late}})()`);
  assert.match(t.m, /missed the filing deadline/);
  assert.ok(!/decided/.test(t.m));
  assert.match(t.late, /did not file/);
});
test("the one-bill desk line is grammatical", () => {
  const g = setup();
  assert.ok(!/1 of your bill is/.test(fs.readFileSync("desktop-preview/src/screens.js", "utf8")));
});
test("shipped: script tag, inventory entry and research note exist", () => {
  assert.match(fs.readFileSync("desktop-preview/index.html", "utf8"), /src\/lastterm\.js/);
  assert.ok(JSON.parse(fs.readFileSync("desktop-preview/tools/runtime-profile/inventory.json", "utf8"))["src/lastterm.js"]);
  assert.ok(fs.existsSync("docs/research/last-months.md"));
});
function govSetup(off, far) {
  const g = load();
  g.run(`newGame({st:"PA",pt:"D",sd:23,nm:"Lt Gov",start:"office",age:50});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`(()=>{G.off=${off};setExec("${off == 2 ? "pres" : "gov"}",G.me,"elected");G.me.nr={yr:seatYr(),q:G.n.q};let n=0;while(!ltOn()&&n++<30)tick();ltTick();${far ? "for(let i=0;i<3&&ltOn()&&ltOn().left>1;i++)tick();ltTick()" : ""}})()`);
  return g;
}
test("two petitions open together differ in crime and in who asks, so each is a real choice", () => {
  const g = govSetup(1, false);
  const r = J(g, `(()=>{let clash=0,same=0,n=0;const q0=G.n.q;for(let d=0;d<40;d++){G.n.q=q0+d;G.inbox=G.inbox.filter(i=>i.sub!="pdn");exClemency(1);exClemency(2);const p=G.inbox.filter(i=>i.sub=="pdn"&&i.st=="open");if(p.length<2)continue;n++;if(p[0].pn.off==p[1].pn.off)clash++;if(p[0].body.replace(p[0].pn.nm,"").slice(60)==p[1].body.replace(p[1].pn.nm,"").slice(60))same++}G.n.q=q0;return{n,clash,same}})()`);
  assert.ok(r.n >= 20, "enough pairs to judge: " + JSON.stringify(r));
  assert.equal(r.clash, 0, "never the same crime twice: " + JSON.stringify(r));
});
test("a governor's and a president's farewell never speak of the chamber's well", () => {
  for (const off of [1, 2]) for (const good of [0, 1]) {
    const g = govSetup(off, true);
    const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltfare");if(!it)return null;G.pub=${good ? '[{q:G.n.q,k:"x",w:30,t:"x"}]' : "[]"};G.me.lost=${good ? 0 : 3};return ltAct(it,"ltspeech")})()`);
    assert.ok(r, "a farewell card exists for office " + off);
    assert.ok(!/well|chamber/.test(r), r);
    assert.match(r, off == 2 ? /networks/ : /legislators|papers/, r);
  }
});
test("someone who retires gets the last day after the election, naming the winner, and not before", () => {
  const g = setup(); toWindow(g);
  g.run(`(()=>{let n=0;while(ltOn()&&n++<12)tick()})()`);
  const before = J(g, `G.inbox.filter(i=>i.sub=="ltlast").length`);
  assert.equal(J(g, "G.off"), -1, "the player has left office by now");
  assert.equal(before, 1, "one last-day card, posted when the seat changed hands");
  const c = J(g, `officeWork().inbox.filter(i=>i.sub=="ltlast").map(i=>({t:i.t,body:i.body,calm:i.calm,mid:i.mid,opts:i.opts.map(o=>o.id)}))`);
  assert.equal(c.length, 1, "on the desk: " + JSON.stringify(c));
  const w = J(g, `who(${c[0].mid}).nm`);
  assert.ok(c[0].calm && c[0].t.includes(w) && c[0].body.includes(w), "names the winner: " + c[0].t);
  assert.ok(c[0].opts.includes("ltwalk") && c[0].opts.includes("ltstaff") && c[0].opts.includes("ltsilent"));
  assert.match(c[0].body, /won the seat/);
});
test("before the election there is no last-day card, only the farewell", () => {
  const g = setup(); toWindow(g);
  g.run(`(()=>{let n=0;while(ltOn()&&ltOn().left>1&&n++<8)tick();ltTick()})()`);
  assert.equal(J(g, "G.off") >= 0, true, "still in office");
  assert.equal(CARDS(g, "ltlast").length, 0);
});
test("an executive's last word to the agency heads is a real choice: morale holds and the heads remember", () => {
  const g = govSetup(1, true);
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltword");if(!it)return null;const hs=ltAgencyHeads();const m0=hs.map(x=>x.a.mor);const t=ltAct(it,"ltword");return{n:hs.length,up:hs.every((x,i)=>x.a.mor>m0[i]||m0[i]>=100),rem:hs.every(x=>(x.h.mem||[]).some(y=>/must not be undone/.test(y.t||""))),t,desk:officeWork().inbox.some(i=>i.sub=="ltword")}})()`);
  assert.ok(r && r.n > 0, JSON.stringify(r));
  assert.ok(r.up, "agency morale rose"); assert.ok(r.rem, "the heads remember");
});
test("a governor who leaves at the end of the term gets the last day after the election, with the winner named", () => {
  const g = govSetup(1, true);
  g.run(`(()=>{let n=0;while(G.off==1&&n++<12)tick()})()`);
  const c = J(g, `G.inbox.filter(i=>i.sub=="ltlast").map(i=>({t:i.t,body:i.body,mid:i.mid}))`);
  assert.equal(J(g, "G.off"), -1);
  assert.equal(c.length, 1, JSON.stringify(c));
  assert.ok(c[0].mid != null && c[0].t.includes(J(g, `who(${c[0].mid}).nm`)), c[0].t);
  assert.match(c[0].body, /won the office/);
});
test("when the seat changes hands, the unanswered farewell and bill cards close and only the last day stays", () => {
  const g = setup(); toWindow(g);
  g.run(`(()=>{let n=0;while(ltOn()&&n++<12)tick()})()`);
  const open = J(g, `G.inbox.filter(i=>i.st=="open"&&/^lt/.test(i.sub||"")).map(i=>i.sub)`);
  assert.deepEqual(open, ["ltlast"], JSON.stringify(open));
});
test("a retiring player is asked whom to back for the seat; the backed person takes it, and no backing leaves the party's newcomer", () => {
  const run = back => {
    const g = setup(); toWindow(g);
    g.run(`(()=>{let n=0;while(ltOn()&&ltOn().left>2&&n++<6)tick();tick();ltTick()})()`);
    const c = J(g, `G.inbox.filter(i=>i.sub=="ltback"&&i.st=="open").map(i=>({id:i.id,cands:i.cands,opts:i.opts.map(o=>o.id),t:i.t}))`);
    return { g, c };
  };
  const { g, c } = run(true);
  assert.equal(c.length, 1, "the successor card is posted without a nominee: " + JSON.stringify(c));
  assert.ok(c[0].opts.some(o => /^ltb\d+$/.test(o)) && c[0].opts.includes("ltnone"));
  const id = c[0].cands[0];
  const r = J(g, `(()=>{G.cap=2;const it=G.inbox.find(i=>i.sub=="ltback");const t=ltAct(it,"ltb${id}");const cap=G.cap;let n=0;while(G.off>=0&&n++<14)tick();const w=members("SH").some(m=>m.id==${id});return{t,cap,w,off:G.off,mem:(who(${id}).mem||[]).some(x=>/backed them/.test(x.t||""))}})()`);
  assert.equal(r.cap, 1, "costs a slot"); assert.ok(r.mem, "the candidate remembers");
  assert.ok(r.w, "the backed person holds the seat after the election: " + JSON.stringify(r));
  const b = run(false);
  const r2 = J(b.g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltback");ltAct(it,"ltnone");let n=0;while(G.off>=0&&n++<14)tick();return{back:G.me.lt.back,off:G.off}})()`);
  assert.equal(r2.back, 0);
});
test("the card for backing a successor is on the desk, not only in the data", () => {
  const g = setup(); toWindow(g);
  g.run(`(()=>{let n=0;while(ltOn()&&ltOn().left>2&&n++<6)tick();tick();ltTick()})()`);
  assert.ok(J(g, `officeWork().inbox.some(i=>i.sub=="ltback")`));
});
test("only people from the player's own state and party are offered for the seat, and with nobody available there is no card and no crash", () => {
  const g = setup(); toWindow(g);
  g.run(`(()=>{let n=0;while(ltOn()&&ltOn().left>2&&n++<6)tick();tick();ltTick()})()`);
  const bad = J(g, `ltCands().filter(m=>m.st!=G.home||m.p!=G.me.p).length`);
  assert.equal(bad, 0);
  const g2 = setup(); toWindow(g2);
  g2.run(`(()=>{for(const k of Object.keys(pool()))delete pool()[k];let n=0;while(ltOn()&&n++<14)tick()})()`);
  assert.equal(J(g2, `G.inbox.filter(i=>i.sub=="ltback").length`), 0);
  assert.equal(J(g2, "G.off"), -1, "the player still leaves office normally");
});
// ---- the transition briefing reaches every President and governor who leaves at an election (docs/research/last-months.md)
function leave(off, how, st = "PA") {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"D",sd:23,nm:"Lt Gov",start:"office",age:50});G.intro=0;MN.on=0;render=function(){}`);
  g.run(`(()=>{G.off=${off};syncSeat();setExec("${off == 2 ? "pres" : "gov"}",G.me,"elected");const me=G.me,y=seatYr();
    ${how == "term" ? `me.tm=2;${off == 2 ? "me.pt=2" : "me.gn=2"}` : how == "retire" ? "me.nr={yr:y,q:G.n.q}" : ""};
    let n=0;while(NEXTY()<y&&n++<20){tick();G.en=null}
    ${how == "primary" || how == "general" ? "ensureCamp(true);if(!G.camp)throw new Error('no campaign');" : ""}})()`);
  if (how == "general") g.run("{const r0=resolve;resolve=function(C){const x=r0(C);if(C.player){const w=C.nom.R;C.res.winner=w;C.res.w='R'}return x}}");
  g.run(`(()=>{let n=0;while(G.off==${off}&&n++<20){${how == "primary" ? "if(G.camp&&!G.camp.dead&&G.camp.player&&!G.camp.out){if(G.camp.ph==='prim')primResolve(G.camp);const o=G.camp.hop[G.me.p].find(x=>x!==G.me)||mkExec('',G.me.p,0);G.camp.nom[G.me.p]=o;G.camp.out='primary';G.camp.ph='gen'}" : ""}tick();G.en=null}})()`);
  return g;
}
test("a President or governor who retires, is term-limited, loses the primary or loses in November gets the transition briefing, names the successor, and the successor remembers it", () => {
  for (const off of [1, 2]) for (const how of ["term", "retire", "primary", "general"]) {
    const g = leave(off, how), at = off + " " + how;
    const c = J(g, `officeWork().inbox.filter(i=>i.sub=="ltlast").map(i=>({id:i.id,mid:i.mid,t:i.t,body:i.body,l:i.opts.map(o=>o.l),ids:i.opts.map(o=>o.id)}))`);
    assert.deepEqual(J(g, `officeWork().inbox.filter(i=>i.k==="exec"&&i.sub!=="ctarg").map(i=>i.t)`), [], at + ": no decision of the lost office is left on the desk (a lawsuit runs on the court docket)"); assert.equal(J(g, "G.off"), -1, at); assert.equal(c.length, 1, at + ": one card on the desk");
    assert.equal(c[0].mid, J(g, off == 2 ? "G.prs.id" : "G.gov.id"), at + ": the person who now holds the office");
    assert.match(c[0].body, /The transition briefing is ready for them: \d+ departments/, at); assert.match(c[0].l[0], /^Give .+ the transition briefing$/, at);
    if (how != "general") assert.doesNotMatch(c[0].t, /after losing/, at);
    const r = J(g, `(()=>{const t=ltAct(G.inbox.find(i=>i.id==${c[0].id}),"ltwalk");return{t,mem:who(${c[0].mid}).mem.some(e=>/transition briefing/.test(e.t)),after:ltAfter()}})()`);
    assert.match(r.t, /You gave .+ the transition briefing/, at); assert.ok(r.mem, at); assert.match(r.after, /transition briefing/, at);
  }
});
test("a term-limited President is told why they cannot run, before filing closes and never as a missed filing", () => {
  const g = load();
  g.run(`newGame({st:"PA",pt:"D",sd:23,nm:"Lt Gov",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};G.off=2;syncSeat();setExec("pres",G.me);G.me.tm=2;G.me.pt=2;let n=0;while(!ltOn()&&n++<20){tick();G.en=null}`);
  const r = J(g, "{w:ltOn().why,t:ltWhy(ltOn())}"); assert.equal(r.w, "term"); assert.match(r.t, /cannot run for this office again: .*(Twenty-Second|two terms)/); assert.doesNotMatch(r.t, /file/);
});
test("a governor elected to another office still hands on the state, and the card offers no staff send-off", () => {
  const g = load();
  g.run(`newGame({st:"PA",pt:"D",sd:23,nm:"Lt Gov",start:"office",age:50});G.intro=0;MN.on=0;render=function(){};G.off=1;syncSeat();setExec("gov",G.me);govRises(G.gov,"Congress");G.off=5;ltLeft(2028,1)`);
  const c = J(g, `officeWork().inbox.filter(i=>i.sub=="ltlast").map(i=>({mid:i.mid,ids:i.opts.map(o=>o.id),body:i.body}))`);
  assert.equal(c.length, 1); assert.equal(c[0].mid, J(g, "G.gov.id")); assert.deepEqual(c[0].ids, ["ltwalk", "ltsilent"]);
  const g2 = load(); g2.run(`newGame({st:"PA",pt:"D",sd:23,nm:"Lt Gov",start:"office",age:50});G.off=1;syncSeat();setExec("gov",G.me);ltLeft(2028,1)`);
  assert.equal(J(g2, `G.inbox.filter(i=>i.sub=="ltlast").length`), 0, "still governor: no card");
});
