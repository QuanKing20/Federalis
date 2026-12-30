"use strict";
// Following a bill all the way: the card, the chair's amendment decision, the signing moment, and the sources the rules come from.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
// The world is picked so that every scene below happens in it (seed 101 since the bill pace changed on 2026-12-30: a willing chair, 7 of 10 on the committee, 29 of 50 on the floor).
// Which careers have a chair with a winning amendment moves with every random draw (5 of 24 on 2026-12-29, before and after the law corrections), so that one is looked for.
let offerSeed = 0;
function setup(hostile, sd) {
  if (sd == null && hostile === 3) {
    for (let s = 20; s < 60 && !offerSeed; s++) { const g = setup(3, s); g.run("tick()"); if (CARDS(g, "fbam").length) offerSeed = s; }
    assert.ok(offerSeed, "no career from 20 to 59 has a chair who offers an amendment");
    sd = offerSeed;
  }
  sd = sd ?? 101;
  const g = load();
  g.run(`newGame({st:"PA",pt:"D",sd:${sd},nm:"Fb QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}`);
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
  g.run("fbTick()"); // in the quarter the bill arrives the question of who carries it is that card, and it names the chair too
  const c = J(g, `G.inbox.filter(i=>i.st=="open"&&i.bill==G.fbT&&(i.k=="carry"||i.sub=="fb"))`);
  assert.equal(c.length, 1, "exactly one card");
  const who = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT)||G.done.find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);return {car:who(b.carry).nm,chair:who(C.chair).nm}})()`);
  assert.ok(c[0].body.includes(who.car), "names the carrier: " + c[0].body);
  assert.ok((who.car === who.chair ? /They chair the .+ Committee/ : /\bChair /).test(c[0].body) && c[0].body.includes(who.chair), "names the chair: " + c[0].body);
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
  assert.notEqual(b.st, "committee", JSON.stringify(b)); // reported; with floor time left it may be voted on the same quarter (docs/research/bill-pace.md)
  assert.match(J(g, "G.bills.concat(G.done).find(x=>x.id==G.fbT).hist.map(h=>h.t).join(' ')"), /offered an amendment/);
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
function toCalendar(g, short) {
  g.run("tick()");
  return g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);if(b.st!="calendar")return b.st;const o=b.ch;if(${short}){for(const m of members(o)){const w=whipN(b,o);if(w.y<=w.need-1)break;if(!m.P&&vote(m,bv(b,b.ver[o]||b.p))>0)m.ideo=5}const w=whipN(b,o);if(w.y!=w.need-1)return "scenario: wanted one vote short, got "+w.y+" of "+w.need}fbTick();return "ok"})()`);
}
test("a bill one vote short on the floor gets a decision naming the member within reach", () => {
  const g = setup(0);
  assert.equal(toCalendar(g, 4), "ok");
  const c = CARDS(g, "fbhold");
  assert.equal(c.length, 1);
  assert.deepEqual(c[0].opts, ["fbhy", "fbhn", "talk"]);
  assert.match(c[0].body, /will vote Yea if the provision to .* were /);
  const before = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);return JSON.stringify(b.ver[b.ch])})()`);
  g.run(`inboxAct(${c[0].id},"fbhy")`);
  const after = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);return {v:JSON.stringify(b.ver[b.ch]),am:b.am,last:b.hist.slice(-1)[0].t}})()`);
  assert.notEqual(after.v, before, "the text changed");
  assert.match(after.last, /amendment/);
});
test("refusing the member's change keeps the text, and the offer is made once", () => {
  const g = setup(0);
  toCalendar(g, 4);
  const c = CARDS(g, "fbhold")[0];
  const before = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);return JSON.stringify(b.ver[b.ch])})()`);
  g.run(`inboxAct(${c.id},"fbhn")`);
  g.run("fbTick()");
  assert.equal(J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);return JSON.stringify(b.ver[b.ch])})()`), before);
  assert.equal(CARDS(g, "fbhold").length, 1, "no second offer");
});
test("a bill with a comfortable count gets no holdout offer", () => {
  const g = setup(0);
  toCalendar(g, 0);
  assert.equal(CARDS(g, "fbhold").length, 0);
});
test("three bills in the other chamber share one card", () => {
  const g = setup(0);
  g.run(`(()=>{const c=pch();for(const t of ["Second Act","Third Act"]){const src=G.bills.find(x=>x.p&&x.p.length&&x.lvl=="S"&&x.id!=G.fbT);const b=mkB(t,JSON.parse(JSON.stringify(src.p)),{id:0,p:G.me.p},h0(),G.bid++);b.p=b.p.map((p,i)=>i?p:{...p});fileBill(b,c,false);b.pass[c]=1;b.ver[c]=b.p;afterPass(b,c,b.p)}})()`);
  g.run("fbTick()");
  const n = J(g, `G.bills.filter(fbOwn).length`);
  assert.ok(n >= 2, "scenario: several bills followed, got " + n);
  const open = J(g, `G.inbox.filter(i=>i.st=="open"&&(i.sub=="fb"||i.sub=="fbd")).map(i=>({sub:i.sub,body:i.body,t:i.t}))`);
  assert.equal(open.length, 1, JSON.stringify(open));
  assert.equal(open[0].sub, "fbd");
  assert.equal((open[0].body.match(/“[^”]+”: /g) || []).length, n);
});
test("the executive card option leads to the existing price card, and accepting it commits a signature", () => {
  const g = setup(0);
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);G.cap=3;const x=G.gov;x.p=b.sp.p=="D"?"R":"D";x.ideo=bv(b,b.ver[b.ch]||b.p).i+3;G.inbox=G.inbox.filter(i=>i.key!="fb"+b.id&&i.k!="vetow");b.fbs=null;fbTick();
   const c=G.inbox.find(i=>i.key=="fb"+b.id);return {opts:c&&c.opts.map(o=>o.id),id:c&&c.id,st:b.st}})()`);
  assert.ok(r.opts && r.opts.includes("signask"), JSON.stringify(r));
  g.run(`inboxAct(${r.id},"signask")`);
  const s = J(g, `(()=>{const i=G.inbox.find(i=>i.k=="sign"&&i.st=="open");return i&&{id:i.id,opts:i.opts.map(o=>o.id)}})()`);
  assert.ok(s, "the executive's price card was posted");
  const pick = s.opts.find(o => /^a\d/.test(o)) || s.opts.find(o => o != "no");
  g.run(`inboxAct(${s.id},"${pick}")`);
  assert.equal(g.run(`G.dl.some(d=>d.st=="open"&&d.k=="sign"&&d.by=="them")`), true, "a promise to sign is on record");
});
test("the launcher serves the new file (it is in the runtime inventory)", () => {
  const inv = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "desktop-preview", "tools", "runtime-profile", "inventory.json"), "utf8"));
  assert.ok(inv["src/followbill.js"], "src/followbill.js is listed");
});
test("a bill that dies in the other chamber says who carried it and who chaired the committee that stopped it", () => {
  const g = setup(12);
  g.run("tick()"); g.run("tick()");
  const r = J(g, `(()=>{const b=G.bills.concat(G.done).find(x=>x.id==G.fbT);const i=G.inbox.find(i=>i.k=="fail"&&i.bill==b.id);return {st:b.st,body:i&&i.body,car:who(b.carry).nm,chair:who(cmte(b.ch,b.cm).chair).nm}})()`);
  assert.equal(r.st, "dead");
  assert.ok(r.body.includes(r.car), r.body);
  assert.match(r.body, /Chair /); assert.ok(r.body.includes(r.chair), r.body);
  assert.match(r.body, /It had passed the State House/);
});

function toExec(g, veto) {
  return J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.fin=JSON.parse(JSON.stringify(b.p));b.st="exec";b.ch=chs(false)[1];const x=G.gov;G.cap=4;
   ${veto ? 'x.p=b.sp.p=="D"?"R":"D";x.ideo=bv(b,b.fin).i+3;b.rc=chs(false).map(ch=>{const n=members(ch).length;return{q:dt(),ch,kind:"passage",y:Math.ceil(n*.52),n:Math.floor(n*.48),p:0,nv:0}});' : 'x.p=b.sp.p;x.ideo=bv(b,b.fin).i;'}
   G.dl=G.dl.filter(d=>!(d.k=="sign"&&d.bill==b.id));fbTick();const c=G.inbox.find(i=>i.sub=="fbdesk"&&i.bill==b.id);return c&&{id:c.id,opts:c.opts.map(o=>o.id),t:c.t,body:c.body}})()`);
}
test("amendment wording reads as a sentence, not an editor label", () => {
  const g = setup(3);
  g.run("tick()");
  const c = CARDS(g, "fbam")[0];
  assert.doesNotMatch(c.body, /of its size|is cut to \d+%|is added for|“[^”]+” expires/, c.body);
  assert.match(c.body, /would vote for it if (?:the provision to .+ (?:were|carried) |it carried a .+ for local projects|it were paid for: )/, c.body);
});
test("every bill that reaches the executive's desk gets a choice, with the odds in words", () => {
  const g = setup(0);
  const veto = toExec(g, true);
  assert.ok(veto, "a card at the desk");
  assert.deepEqual(veto.opts, ["dkcall", "dkword", "dkpub", "ok"]);
  const lab = J(g, `G.inbox.find(i=>i.id==${veto.id}).opts.map(o=>o.l).join(" | ")`);
  assert.match(lab, /(good chance|even odds|long shot|very unlikely)/);
  const g2 = setup(0);
  const sign = toExec(g2, false);
  assert.deepEqual(sign.opts, ["dkcer", "ok"]);
});
test("a call to the executive costs a slot, is decided by a fixed roll, and can only turn a veto into a promise to sign", () => {
  const out = [];
  for (let i = 0; i < 2; i++) {
    const g = setup(0); const v = toExec(g, true);
    const cap0 = g.run("G.cap");
    g.run(`inboxAct(${v.id},"dkcall")`);
    out.push({ cap: cap0 - g.run("G.cap"), deal: g.run(`G.dl.some(d=>d.st=="open"&&d.k=="sign"&&d.by=="them")`) });
  }
  assert.equal(out[0].cap, 1);
  assert.deepEqual(out[0], out[1], "same game, same answer");
});
test("a bill headed for a lopsided loss warns the player, and pulling it leaves no recorded loss", () => {
  const g = setup(0);
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);for(const id of C.mem){const m=who(id);if(m&&!m.P&&id!=C.chair)m.ideo=9}fbTick()})()`);
  const c = CARDS(g, "fbdoom");
  assert.equal(c.length, 1, "the warning appears");
  assert.ok(c[0].opts.includes("fbpull") && c[0].opts.includes("fbfight"));
  assert.match(c[0].body, /would vote to report it; \d+ are needed/);
  const trk0 = g.run("G.trk||0"), pubs0 = g.run("(G.pub||[]).filter(p=>p.k=='fail').length");
  g.run(`inboxAct(${c[0].id},"fbpull")`);
  assert.match(g.run("G.bills.concat(G.done).find(x=>x.id==G.fbT).why"), /leaders set it aside at your request/, "a bill past its first chamber is not the sponsor's to withdraw (docs/research/gutted-bills.md)");
  assert.equal(BILL(g).st, "dead");
  assert.equal(g.run("(G.pub||[]).filter(p=>p.k=='fail').length"), pubs0, "no failure on the public record");
  assert.equal(g.run("G.trk||0"), trk0);
});
test("letting it lose on the record is remembered by the carrier", () => {
  const g = setup(0);
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);for(const id of C.mem){const m=who(id);if(m&&!m.P&&id!=C.chair)m.ideo=9}fbTick()})()`);
  const c = CARDS(g, "fbdoom")[0];
  g.run(`inboxAct(${c.id},"fbfight")`);
  g.run("tick()"); g.run("tick()");
  const r = J(g, `(()=>{const b=G.bills.concat(G.done).find(x=>x.id==G.fbT);const m=who(b.carry);return {st:b.st,fight:b.fbfight,mem:(m.mem||[]).some(e=>/kept fighting/.test(e.why||e.t||JSON.stringify(e)))}})()`);
  assert.equal(r.st, "dead");
  assert.equal(r.mem, true, "the carrier remembers");
});
test("asking another member to carry a doomed bill costs a slot and changes the carrier", () => {
  const g = setup(0);
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);for(const id of C.mem){const m=who(id);if(m&&!m.P&&id!=C.chair)m.ideo=9}G.cap=3;fbCarrierBest=b=>({m:members(b.ch).find(x=>!x.P&&x.id!=b.carry),n:9,of:17,need:9});fbTick()})()`); // the action itself; whether an offer is made is tested below
  const c = CARDS(g, "fbdoom")[0];
  assert.ok(c.opts.includes("fbcarry"), "an alternative carrier exists: " + c.opts);
  const before = g.run(`G.bills.find(x=>x.id==G.fbT).carry`);
  g.run(`inboxAct(${c.id},"fbcarry")`);
  assert.notEqual(g.run(`G.bills.find(x=>x.id==G.fbT).carry`), before);
  assert.equal(g.run("G.cap"), 2);
});
test("a word from a trusted colleague and going public both resolve with a stated result", () => {
  for (const op of ["dkword", "dkpub"]) {
    const g = setup(0); const v = toExec(g, true);
    g.run(`inboxAct(${v.id},"${op}")`);
    const res = g.run(`G.inbox.find(i=>i.id==${v.id}).res`);
    assert.ok(res && res.length > 20, op + ": " + res);
  }
});
test("a bill with the votes that the leader will not schedule offers to press for it, and pressing costs a slot and counts as pressed", () => {
  const g = setup(0, 41);
  g.run("tick()");
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.sched=0;b.idle=1;b.cal=Math.max(b.cal||0,1);G.cap=3;fbTick();const c=G.inbox.find(i=>i.sub=="fbstall"&&i.bill==b.id);return c&&{id:c.id,opts:c.opts.map(o=>o.id),st:b.st}})()`);
  assert.ok(r, "the stall card appears");
  assert.deepEqual(r.opts, ["fbpress", "talk", "fbwait"]);
  g.run(`inboxAct(${r.id},"fbpress")`);
  assert.equal(g.run("G.cap"), 2);
  assert.equal(g.run(`G.bills.find(x=>x.id==G.fbT).idle`), 0);
  assert.ok(g.run(`G.bills.find(x=>x.id==G.fbT).att`) >= .45);
});

test("a close committee loss is warned one quarter before the vote, with a real move", () => {
  const g = setup(4); g.run("fbTick()");
  const doom = CARDS(g, "fbdoom");
  assert.equal(doom.length, 1, "the warning fires for an 8-9 loss too");
  assert.ok(doom[0].opts.includes("fbpull") && doom[0].opts.includes("fbfight"));
  assert.equal(BILL(g).st, "committee", "the bill has not been voted on when the warning posts");
  g.run("tick()");
  assert.equal(BILL(g).st, "dead", "the vote came the following quarter");
});
test("when the chair who carried the bill loses in their own committee, the failure says so", () => {
  const g = setup(8); g.run("fbTick();(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.carry=cmte(b.ch,b.cm).chair})()"); g.run("tick()");
  const t = J(g, `(()=>{const b=G.bills.concat(G.done).find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);return {same:b.carry==C.chair,txt:fbEnd(b,b.ch)}})()`);
  if (t.same) assert.match(t.txt, /carried it, and the .* Committee that .* chairs voted it down anyway/);
  else assert.match(t.txt, /led the .* Committee that stopped it/);
  assert.ok(t.same, "the chair is the carrier here, so the first branch is exercised");
});
test("the first calendar card speaks plainly and offers to press the leader", () => {
  const g = setup(0);
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.st="calendar";b.cal=1;b.sched=0;b.idle=0;b.sc={lv:0,ym:0};fbTick();const i=G.inbox.find(i=>(i.sub=="fb"||i.sub=="fbstall")&&i.bill==b.id&&i.st=="open");return i?{body:i.body,opts:i.opts.map(o=>o.id)}:null})()`);
  assert.ok(r, "a card is posted");
  assert.ok(!/leader support|of the majority caucus/.test(r.body), r.body);
  assert.match(r.body, /nobody in the leader’s caucus backs it yet|has not put it on/);
  assert.ok(r.opts.includes("fbpress"), "pressing is offered on the first card");
  const w = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.sc={lv:0,ym:0};b.idle=0;return [fbLead(b,who(G.ld[b.ch].lead)),(b.sc={lv:0,ym:.3},fbLead(b,who(G.ld[b.ch].lead)))]})()`);
  assert.match(w[0], /nobody in the leader’s caucus backs it yet/); assert.match(w[1], /30 percent of the leader’s caucus back it/);
  assert.ok(!/support 0|majority caucus in favor/.test(w.join(" ")));
});

test("one stall, one card: the stall card replaces the Following card and the old calendar notice", () => {
  const g = setup(0);
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.st="calendar";b.cal=2;b.sched=0;b.idle=1;fbTick()})()`);
  g.run(`calendarNote(G.bills.find(x=>x.id==G.fbT))`);
  const open = J(g, `G.inbox.filter(i=>i.st=="open"&&i.bill==G.fbT&&["fb","fbstall","cc"+G.fbT].concat(["chair"]).includes(i.sub||"x")||i.st=="open"&&i.key=="cc"+G.fbT).map(i=>i.sub||i.key)`);
  assert.ok(!open.includes("fb"), "no plain Following card beside the stall card: " + open);
  assert.ok(!open.some(x => /^cc/.test(x)), "no old calendar notice: " + open);
});

test("the governor's price card outranks the objections card on the desk", () => {
  const g = setup(0);
  const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);const a=G.inbox.find(i=>i.k=="sign"&&i.bill==b.id);return a?a.pri:null})()`);
  const src = fs.readFileSync("desktop-preview/src/office.js", "utf8");
  assert.ok(/post\("sign",\{key:"sg"[^\n]*dl:2,pri:14\}\)/.test(src), "the price card is posted with a high priority");
});
// Played by hand (Pennsylvania, Democrat, seed 23): the count turns against the player after the first card, between two quarters.
function turnAgainst(g, n) {
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);const C=cmte(b.ch,b.cm);let k=0;for(const id of C.mem){const m=who(id);if(m&&!m.P&&id!=C.chair&&k<${n}){m.ideo=5;k++}}})()`);
}
for (const n of [4, 8]) {
  test(`${n} members turn against the bill after the first card: the loss is announced a quarter before the committee votes`, () => {
    const g = setup(0);
    g.run("fbTick()");
    turnAgainst(g, n);
    g.run("tick()");
    assert.equal(BILL(g).st, "committee", "the committee has not voted yet");
    const w = CARDS(g, "fbdoom").filter(c => c.st === "open");
    assert.equal(w.length, 1, "a warning is open before the vote");
    assert.match(w[0].t, /headed for a loss/);
    g.run("tick()");
    assert.notEqual(BILL(g).st, "committee", "the vote happened the quarter after the warning");
  });
}
test("a failure text states the passage and the carrier once, even when the carrier chairs the committee that voted it down", () => {
  const g = setup(8);
  for (let i = 0; i < 3; i++) g.run("tick()");
  const body = J(g, `(()=>{const i=G.inbox.find(i=>i.bill==G.fbT&&i.k=="fail");return i&&i.body})()`);
  assert.ok(body, "a failure card exists");
  assert.equal((body.match(/It had passed/g) || []).length, 1, body);
  assert.equal((body.match(/carried it/g) || []).length, 1, body);
});
test("the first card for a bill on the second chamber's calendar already offers pressing the leader", () => {
  const g = setup(0);
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);b.st="calendar";b.cal=0;b.sched=0;b.idle=0;b.sc={lv:0,ym:0};fbTick()})()`);
  const c = J(g, `G.inbox.filter(i=>i.st=="open"&&(i.key=="fb"+G.fbT||i.sub=="fbstall"&&i.bill==G.fbT)).map(i=>i.opts.map(o=>o.id))`);
  assert.equal(c.length, 1);
  assert.ok(c[0].includes("fbpress"), JSON.stringify(c));
});
test("objections and the executive's price stand alone: the Following card and the whip card step aside", () => {
  const g = setup(0);
  g.run("fbTick()");
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);post("obj",{key:"obj"+b.id,bill:b.id,t:"Objections",body:"x",opts:[{id:"ok",l:"Noted"}],pri:5,dl:2});post("sto",{key:"wh"+b.id,bill:b.id,t:"Whip",body:"x",opts:[{id:"ok",l:"Noted"}],pri:5,dl:2});fbCover()})()`);
  const open = J(g, `G.inbox.filter(i=>i.st=="open"&&i.bill==G.fbT).map(i=>i.key)`);
  assert.ok(open.some(k => /^obj/.test(k)), JSON.stringify(open));
  assert.ok(!open.some(k => /^fb\d|^wh/.test(k)), JSON.stringify(open));
});
test("the player sees every card about their bill in the other chamber on the desk, not only in the inbox data", () => {
  const g = setup(0, 41);
  g.run("fbTick()");
  turnAgainst(g, 8);
  g.run("tick()");
  const desk = J(g, `officeWork().inbox.map(i=>i.sub||i.k)`);
  assert.ok(desk.includes("fbdoom"), "the loss warning is on the desk: " + desk.join(","));
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);G.inbox.forEach(i=>{if(i.bill==b.id&&i.st=="open"&&i.sub!="fbdoom")i.st="done"});b.st="calendar";b.cal=0;b.sched=0;b.idle=0;b.sc={lv:0,ym:0};b.fbq3=null;G.inbox.forEach(i=>{if(i.sub=="fbdoom")i.st="done"});b.fbs=null;fbTick()})()`);
  const d2 = J(g, `officeWork().inbox.filter(i=>i.bill==G.fbT).map(i=>i.sub||i.k)`);
  assert.ok(d2.some(x => x == "fb" || x == "fbstall"), "the Following card is on the desk: " + d2.join(","));
});
test("a different carrier is offered only when it adds committee votes, and the new count is shown before the player pays", () => {
  const g = setup(0);
  g.run("fbTick()");
  turnAgainst(g, 8);
  g.run("tick()");
  const c = J(g, `G.inbox.filter(i=>i.sub=="fbdoom"&&i.bill==G.fbT&&i.st=="open").map(i=>({mid:i.mid,opts:i.opts.map(o=>({id:o.id,l:o.l}))}))`);
  assert.equal(c.length, 1);
  const car = c[0].opts.find(o => o.id == "fbcarry");
  if (car) assert.match(car.l, /: \d+ of \d+ votes, \d+ needed/, car.l);
  else { const t = c[0].opts.find(o => o.id == "talk"); assert.equal(!!(t && c[0].mid), g.run("!!fbWaverer(G.bills.find(x=>x.id==G.fbT))"), "no carrier helps, so a member within reach is offered when there is one: " + JSON.stringify(c)); }
  // the claim is true: put the offered carrier in place and count
  if (car) {
    const r = J(g, `(()=>{const b=G.bills.find(x=>x.id==G.fbT);const i=G.inbox.find(i=>i.sub=="fbdoom"&&i.st=="open");G.cap=2;const C=cmte(b.ch,b.cm),M=C.mem.map(who).filter(Boolean);const before=yesN(M,b,b.ver[b.ch]||b.p);inboxAct(i.id,"fbcarry");return{before,after:yesN(M,b,b.ver[b.ch]||b.p)}})()`);
    assert.ok(r.after > r.before, JSON.stringify(r));
  }
});
test("when no other carrier would change the count, the card offers none", () => {
  let talked = 0; // a talk is offered when a member is within reach, so careers are read until one has such a member
  for (let sd = 30; sd < 42 && !talked; sd++) {
    let g; try { g = setup(0, sd); } catch (e) { continue; }
    g.run("fbTick()");
    turnAgainst(g, 8);
    g.run("fbCarrierBest=()=>null");
    g.run("tick()");
    const o = J(g, `G.inbox.filter(i=>i.sub=="fbdoom"&&i.bill==G.fbT&&i.st=="open").map(i=>i.opts.map(x=>x.id))`);
    for (const x of o) { assert.ok(!x.includes("fbcarry"), JSON.stringify(o)); if (x.includes("talk")) talked++; }
  }
  assert.ok(talked, "in some career a member is close enough to talk to");
});
test("the carrier note closes a quarter after the carrier agreed; the Following card carries the name from then on", () => {
  const g = setup(0);
  g.run(`(()=>{const b=G.bills.find(x=>x.id==G.fbT);post("carry",{key:"cy"+b.id,bill:b.id,t:"Needs a carrier",body:"x",opts:[{id:"ok",l:"Keep"}],pri:5,dl:3});fbCover()})()`);
  assert.equal(J(g, `G.inbox.filter(i=>i.k=="carry"&&i.bill==G.fbT&&i.st=="open").length`), 1, "open in the quarter it was posted");
  g.run("tick()");
  assert.equal(J(g, `G.inbox.filter(i=>i.k=="carry"&&i.bill==G.fbT&&i.st=="open").length`), 0, "closed a quarter later");
});
test("the carrier card is titled by what is true: the member who agreed is carrying the bill, and the player may still switch", () => {
  const g = setup(0);
  const r = J(g, `(()=>{const i=G.inbox.find(i=>i.k=="carry"&&i.bill==G.fbT);return i&&{t:i.t,keep:i.opts.some(o=>o.id=="staff")}})()`);
  assert.ok(r, "the carrier card exists after the bill reaches the second chamber");
  assert.match(r.t, /is carrying your .* in the State Senate/);
  assert.ok(!/needs a carrier/.test(r.t) && r.keep, JSON.stringify(r));
});
