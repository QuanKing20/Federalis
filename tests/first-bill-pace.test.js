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
test("the same bill left alone gets no free law", () => { assert.equal(play(false), 0); });
test("the shortcut needs a small first bill, a pressed bill and the sponsor's party in both chambers", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"CA",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0');
  run(`(()=>{const r=parse("Spend $10 million on education.",h0());const b=mkB("Education Funding Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);globalThis.B=b;B.pq=G.n.q})()`);
  assert.equal(run('easyBill(B,"SH")'), true);
  run("B.pq=G.n.q-5"); assert.equal(run('easyBill(B,"SH")'), false, "an unpressed bill");
  run("B.pq=G.n.q;G.ld.SS.maj=G.ld.SS.maj=='D'?'R':'D'"); assert.equal(run('easyBill(B,"SH")'), false, "a split legislature");
  run("G.ld.SS.maj=G.ld.SH.maj;B.p=B.p.concat(B.p,B.p)"); assert.equal(run('easyBill(B,"SH")'), false, "a larger bill");
  run("B.p=B.p.slice(0,1);G.done.push({sp:{id:0},st:'law'})"); assert.equal(run('easyBill(B,"SH")'), false, "a later bill");
});
