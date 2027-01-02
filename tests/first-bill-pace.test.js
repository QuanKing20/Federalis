// A small first bill the sponsor presses, in a chamber their party runs and most members back, becomes law sooner; an unpressed bill gets no shortcut.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
function play(press) {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"CA",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0');
  run(`(()=>{G.me.dl=30;if(G.me.dst)G.me.dst.dl=30;const r=parse("Spend $10 million on education.",h0());const b=mkB("Education Funding Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);globalThis.B=b})()`);
  for (let q = 1; q <= 7; q++) {
    run(`G.me.dl=30;if(G.me.dst)G.me.dst.dl=30;${press ? "for(const b of G.bills)if(b.id==B.id){b.pq=G.n.q;b.att=Math.max(b.att||0,.6)}" : ""};G.mm=[];tick(1);G.mm=[];if(G.en)enClose()`);
    if (run("(G.S[G.home].laws||[]).some(l=>l.title=='Education Funding Act')")) return q;
  }
  return 0;
}
test("a pressed, widely backed first bill becomes law by quarter 7 in a friendly state", () => {
  const q = play(true); assert.ok(q > 0 && q <= 7, "law at quarter " + q);
});
// Every bill moves faster since 2026-12-30 (docs/research/bill-pace.md), so a popular bill left alone may still pass in the end, but never as soon.
test("the same bill left alone takes at least two quarters longer, if it passes at all", () => { const q = play(false), p = play(true); assert.ok(q === 0 || q >= p + 2, `alone ${q}, pressed ${p}`); });
test("the shortcut needs a small first bill, a pressed bill and the sponsor's party in both chambers", () => {
  // a career where almost nobody opposes the bill, which the split-legislature check below needs
  let run; for (let sd = 5; sd < 30; sd++) { run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"CA",pt:"D",sd:${sd},nm:"T",start:"office",age:40});MN.on=0;G.intro=0`);
  run(`(()=>{const r=parse("Spend $10 million on education.",h0());const b=mkB("Education Funding Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);globalThis.B=b;B.pq=G.n.q})()`); if (run('consentOK(B,"SH")')) break; }
  assert.equal(run('easyBill(B,"SH")'), true);
  run("B.pq=G.n.q-5"); assert.equal(run('easyBill(B,"SH")'), false, "an unpressed bill");
  run("B.pq=G.n.q;G.ld.SS.maj=G.ld.SS.maj=='D'?'R':'D'"); assert.equal(run('easyBill(B,"SH")'), true, "a near-unopposed small bill still qualifies for the consent route in a split legislature");
  run(`(()=>{const r=parse("Raise the income tax by 2 points.",h0());const b=mkB("Tax Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);b.pq=G.n.q;globalThis.C=b})()`);
  assert.equal(run('easyBill(C,"SH")'), false, "a contested bill in a split legislature");
  run("G.ld.SS.maj=G.ld.SH.maj;B.p=B.p.concat(B.p,B.p)"); assert.equal(run('easyBill(B,"SH")'), false, "a larger bill");
  run("B.p=B.p.slice(0,1);G.done.push({sp:{id:0},st:'law'})"); assert.equal(run('easyBill(B,"SH")'), false, "a later bill");
});

test("consent route: a minority-party sponsor's small, nearly unopposed first bill gets the shortcut; a contested one does not", () => {
  let run, n0; for (let sd = 5; sd < 40; sd++) { run = runtime(ROOT); // a career that starts just outside the tenth
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:${sd},nm:"T",start:"office",age:40});MN.on=0;G.intro=0`);
  if (run("G.ld.SH.maj") !== "R") continue;
  run(`(()=>{const r=parse("Spend $10 million on infrastructure.",h0());const b=mkB("Roads Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);b.pq=G.n.q;globalThis.B=b;
    const t=parse("Raise the income tax by 2 points.",h0());const c=mkB("Tax Act",t.P,G.me,h0(),G.bid++);fileBill(c,"SH",false);c.pq=G.n.q;globalThis.C=c})()`); n0 = run('whipN(B,"SH").n'); if (!(n0 > 9 && n0 < 16)) continue;
  assert.equal(run('easyBill(B,"SH")'), false, n0 + " of 99 lean Nay at filing: more than a tenth object");
  run(`(()=>{const b=B,rk=members("SH").filter(m=>!m.P&&m.id!=0).map(m=>({m,v:V(m,bv(b,b.p))})).sort((a,c)=>c.v-a.v);for(const r of rk){if(G.cap<1||(b.cos||[]).length>=COSMAX||r.v<-.2)break;cosAsk(b.id,r.m.id)}const C=cmte(b.ch,b.cm),ch=C&&C.chair&&who(C.chair);if(ch&&G.cap>0)talk(ch.id,b.id);for(const r of rk){if(G.cap<1)break;if(r.v>-.5)talk(r.m.id,b.id)}B.pq=G.n.q;C.pq=G.n.q})()`); if (run('whipN(B,"SH").n') < n0) break; }
  assert.ok(run('whipN(B,"SH").n')<n0, "co-sponsoring and meetings moved the count"); assert.equal(run('easyBill(B,"SH")'), run('whipN(B,"SH").n<=9'));
  assert.equal(run('easyBill(C,"SH")'), false);
  run("B.pq=G.n.q-5"); assert.equal(run('easyBill(B,"SH")'), false, "unpressed");
});
test("a player's first bill passing a chamber is recorded once as a milestone and a moment", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"CA",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0');
  run(`(()=>{G.me.dl=30;if(G.me.dst)G.me.dst.dl=30;const r=parse("Spend $10 million on education.",h0());const b=mkB("Education Funding Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);globalThis.B=b})()`);
  for (let q = 1; q <= 7; q++) { run(`for(const b of G.bills)if(b.id==B.id){b.pq=G.n.q;b.att=Math.max(b.att||0,.6)};G.me.dl=30;G.mm=[];tick(1);{const m=G.mm.find(m=>m.k=="pass"+B.id);if(m)globalThis.PM=m};G.mm=[]`); if (run("typeof PM!='undefined'")) break; }
  assert.equal(run("typeof PM"), "object"); assert.equal(run("PM.kicker"), "Your bill passed");
  assert.equal(run("G.ms.filter(x=>x.k=='firstpass').length"), 1);
});
test("the first-passage moment names only the chambers that exist (Nebraska has one)", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"NE",pt:"R",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0');
  run(`(()=>{const r=parse("Spend $10 million on infrastructure.",h0());const b=mkB("Education Funding Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);globalThis.B=b})()`);
  for (let q = 1; q <= 9; q++) { run(`for(const b of G.bills)if(b.id==B.id){b.pq=G.n.q;b.att=Math.max(b.att||0,.6)};G.mm=[];tick(1);{const m=G.mm.find(m=>m.k=="pass"+B.id);if(m)globalThis.PM=m};G.mm=[]`); if (run("typeof PM!='undefined'")) break; }
  assert.equal(run("typeof PM"), "object");
  const t = run("PM.lines.map(l=>l.join(' ')).join(' ')");
  assert.match(t, /not law until the Governor acts/); assert.doesNotMatch(t, /other chamber/);
});
