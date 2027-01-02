"use strict";
// Bills that lose their main point in the legislature (docs/research/gutted-bills.md).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), E = (g, c) => g.run(c), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const NOTE = fs.readFileSync(path.join(__dirname, "../docs/research/gutted-bills.md"), "utf8");
const HOMES = '[{t:"sp",k:"hou",d:80},{t:"reg",d:-1}]', HEALTH = '[{t:"sp",k:"hlt",d:160},{t:"tax",k:"inc",d:.2}]';
// own: the player (a state representative) is the sponsor. Every other member votes as VOTE(bill view) says.
function bill(own, P, title = "Affordable Homes Act") {
  const g = load();
  E(g, `newGame({st:"OH",pt:"D",sd:5,nm:"Test Player",start:"office",age:45});G.intro=0;MN.on=0;render=function(){};G.inbox=[];G.mm=[];G.bills=[];G.off=0;
   globalThis.SPN=${own ? "{id:0,p:G.me.p}" : '(m=>({id:m.id,p:m.p}))(members("SH").find(m=>!m.P))'};
   globalThis.B=mkB(${JSON.stringify(title)},${P},SPN,h0(),G.bid++);fileBill(B,"SH");B.ch="SS";B.pass={SH:1,SS:1};B.st="calendar";B.ver={SH:B.p.map(p=>({...p})),SS:B.p.slice(1).map(p=>({...p}))};
   G.ld.SH.maj=SPN.p;globalThis.YES=true;V=()=>YES?1:-1;`);
  return g;
}
const gut = g => E(g, "gutStep(B,B.p.slice(1).map(p=>({...p})),1)");

test("the note names the sources, the date and the simplifications", () => {
  for (const s of ["reports/98-696.html", "reports/96-708.html", "HMAN-117-pg720.htm", "RS22477", "2026-12-28", "## Simplifications"]) assert.ok(NOTE.includes(s), s);
});
test("what counts as the main point", () => {
  const g = bill(false, HOMES), q = (p, f) => E(g, `gutted({p:${p}},${f})`);
  assert.equal(q(HOMES, '[{t:"reg",d:-1}]'), true);
  assert.equal(q(HOMES, '[{t:"sp",k:"hou",d:10}]'), false, "a smaller amount is a weaker bill, not a different one");
  assert.equal(q(HEALTH, '[{t:"tax",k:"inc",d:.2}]'), true);
  assert.equal(q(HEALTH, '[{t:"sp",k:"hlt",d:160}]'), false, "losing the tax does not lose the point");
  assert.equal(q('[{t:"defense",d:5},{t:"immig",d:-10}]', '[{t:"immig",d:-10}]'), false);
  assert.equal(q('[{t:"tax",k:"inc",d:-.5}]', '[{t:"tax",k:"inc",d:.5}]'), true, "a cut turned into an increase");
});
test("conferees keep half of a disputed amount before they drop it", () => {
  const g = bill(false, HOMES); E(g, `var full=B.p[0].d;V=(m,b)=>{const p=(b.p||[]).find(p=>p.t==="sp");return p&&p.d>50?-1:1};conference(B)`);
  assert.equal(E(g, "B.st"), "exec"); assert.equal(E(g, 'B.fin.find(p=>p.t==="sp").d'), 40); assert.equal(E(g, "B.t"), "Affordable Homes Act");
  assert.match(J(g, "B.hist.map(h=>h.t)").join(" "), /kept half/);
});
test("conferees left with only the tax make no report", () => {
  const g = bill(false, HEALTH, "Health Access Act"); E(g, `V=(m,b)=>(b.p||[]).some(p=>p.t==="sp")?-1:1;conference(B)`);
  assert.equal(E(g, "B.st"), "dead"); assert.match(E(g, "B.why"), /could not agree/);
});
test("chambers that agree on nothing get no compromise: the conference fails and the record says why", () => {
  const g = bill(false, HOMES); E(g, `B.ver.SH=[{t:"sp",k:"hou",d:80}];B.ver.SS=[{t:"reg",d:-1}];YES=false;conference(B)`);
  assert.equal(E(g, "B.st"), "dead");
  assert.match(E(g, "B.why"), /^The conference failed\. The State House and the State Senate .*no provision in common.*There was no conference report/);
  assert.doesNotMatch(J(g, "B.hist.map(h=>h.t)").join(" "), /agreed on a compromise|empty bill/);
});
test("no amendment leaves only the tax, and none raises the tax the bill cuts", () => {
  const g = bill(false, HEALTH);
  assert.ok(J(g, `amendOpts({...B,p:${HOMES}},${HOMES}).map(a=>a.kind)`).includes("strike"), "a strike is still offered when something is left");
  assert.equal(J(g, "amendOpts(B,B.p).filter(a=>a.kind==='strike').flatMap(a=>a.fn(B.p).map(p=>p.t))").every(t => t !== "tax"), true);
  const cut = k => J(g, `(P=>amendOpts({...B,p:P},P).filter(a=>a.kind==="offset").map(a=>a.id))([{t:"tax",k:"${k}",d:-.5}])`);
  assert.deepEqual(cut("inc"), ["ofsal"]); assert.deepEqual(cut("sal"), ["ofinc"]);
});
test("a named sponsor with the votes gets the main point back", () => {
  const g = bill(false, HOMES); gut(g);
  assert.equal(E(g, "B.st"), "exec"); assert.equal(E(g, "B.t"), "Affordable Homes Act"); assert.ok(J(g, "B.fin.map(p=>p.t)").includes("sp"));
  assert.match(J(g, "B.hist.map(h=>h.t)").join(" "), /The motion carried/);
});
test("the player sponsor is asked, and each answer does what it says", () => {
  const ask = () => { const g = bill(true, HOMES); gut(g); return g; };
  const it = 'G.inbox.find(i=>i.sub==="gut")';
  let g = ask(); assert.equal(E(g, "B.st"), "conference"); assert.deepEqual(J(g, `${it}.opts.map(o=>o.id)`), ["gutobj", "gutdrop", "gutok"]);
  assert.equal(E(g, `officeInboxItem(${it})`), true, "it must be on the desk, although the bill sits in the other chamber");
  assert.match(E(g, `${it}.body`), /Loosen business regulation|loosen business regulation/); assert.match(E(g, `${it}.body`), /Business Regulation Relief Act/);
  E(g, `inboxAct(${it}.id,"gutobj");conference(B)`); assert.equal(E(g, "B.st"), "exec"); assert.ok(J(g, "B.fin.map(p=>p.t)").includes("sp")); assert.equal(E(g, "B.t0"), undefined);
  g = ask(); E(g, `inboxAct(${it}.id,"gutdrop");globalThis.K=G.trk||0;conference(B)`); assert.equal(E(g, "B.st"), "dead"); assert.equal(E(g, "(G.trk||0)===K"), true, "no loss on the record");
  g = ask(); E(g, `G.ld.SH.maj=SPN.p==="D"?"R":"D";inboxAct(${it}.id,"gutdrop");conference(B)`); assert.equal(E(g, "B.st"), "exec", "the other party's leaders refuse"); assert.equal(E(g, "B.t"), "Business Regulation Relief Act");
  g = ask(); E(g, `inboxAct(${it}.id,"gutok");conference(B)`); assert.equal(E(g, "B.t"), "Business Regulation Relief Act"); assert.equal(E(g, "B.t0"), "Affordable Homes Act");
  g = ask(); E(g, "conference(B)"); assert.equal(E(g, "B.st"), "exec", "no answer lets it go on"); assert.equal(E(g, `G.inbox.some(i=>i.sub==="gut"&&i.st==="open")`), false);
});
test("a failed objection sends the changed bill on and leaves the passage vote on the record", () => {
  const g = bill(true, HOMES); gut(g);
  E(g, `B.rc=[{ch:"SH",kind:"passage",y:60,n:30,p:0,nv:0}];inboxAct(G.inbox.find(i=>i.sub==="gut").id,"gutobj");
   globalThis.V0=chamberVote;chamberVote=(b,c,P,k)=>{YES=k!=="restore";return V0(b,c,P,k)};conference(B)`);
  assert.equal(E(g, "B.t0"), "Affordable Homes Act"); assert.equal(E(g, 'B.rc.some(r=>r.kind==="restore")'), false);
  assert.match(J(g, "B.hist.map(h=>h.t)").join(" "), /The motion failed/);
});
test("the desk says what the bill was and what was taken out, and escapes a player's title", () => {
  const g = bill(true, HOMES, "<b>Homes</b> Act"); gut(g); E(g, `inboxAct(G.inbox.find(i=>i.sub==="gut").id,"gutok");conference(B)`);
  assert.match(E(g, "finDiff(B)"), /main point is gone.*Homes.*housing/);
  const row = E(g, "officeSignatureRow(B)"); assert.match(row, /Business Regulation Relief Act/); assert.match(row, /&lt;b&gt;Homes/); assert.ok(!row.includes("<b>Homes"));
});
test("no bill in play goes to the desk with only its tax, or raising and cutting one tax, over eight years", () => {
  let desks = 0;
  for (const [st, pt, sd] of [["TX", "R", 7], ["NY", "D", 21]]) {
    const g = load(); E(g, `newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:45});G.intro=0;MN.on=0;render=function(){};globalThis.RECS=[];
     {const e0=execStep;execStep=function(b){RECS.push([onlyPay(b,b.fin),b.fin.some((p,i)=>b.fin.some((q,j)=>j>i&&p.t==="tax"&&q.t==="tax"&&p.k===q.k&&p.d*q.d<0)),gutted(b,b.fin)&&!b.t0]);e0(b)}}`);
    for (let i = 0; i < 32; i++) E(g, "G.en=null;tick(1);G.mm=[]");
    const R = J(g, "RECS"); desks += R.length; assert.equal(R.filter(r => r.some(Boolean)).length, 0);
  }
  assert.ok(desks > 30, "enough bills reached a desk to mean something: " + desks);
});
