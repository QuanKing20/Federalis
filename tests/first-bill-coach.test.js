// The drafting desk's first-bill coach: three small starter bills scored by the desk's own rules, shown only to a legislator who has filed nothing.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const start = (st, pt, sd) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"T",start:"office",age:40});MN.on=0;G.intro=0`); return run; };
test("a newcomer is offered three different starter bills the desk can parse, each with a real chair outlook and Yea count", () => {
  for (const [st, pt, sd] of [["OH", "D", 5], ["AL", "R", 5], ["CA", "D", 5], ["PA", "R", 6]]) {
    const run = start(st, pt, sd), v = JSON.parse(run("JSON.stringify(starterIdeas())"));
    assert.equal(v.length, 3, st + pt);
    assert.equal(new Set(v.map(x => x.area)).size, 3, "three different areas");
    for (const x of v) { assert.ok(x.tot > 50 && x.yy > 0 && x.yy <= x.tot); assert.ok(x.c && x.c.nm, "names the committee chair"); assert.ok(x.p >= 0 && x.p <= 1); assert.equal(run(`parse(${JSON.stringify(x.text)},G.S[G.home],false).bad.length`), 0, "no rejected provision"); }
  }
});
test("the top starter for a minority-party newcomer is a bill the other party's chair would hear, not the old default text", () => {
  const run = start("OH", "D", 5), v = JSON.parse(run("JSON.stringify(starterIdeas())"));
  assert.equal(run('G.ld.SH.maj'), "R"); assert.ok(v[0].p >= .75, "chair outlook " + v[0].p); assert.ok(v[0].yy * 2 > v[0].tot, "a floor majority is projected");
  assert.notEqual(v[0].text, run("DFTXT"));
});
test("a starter bill reaches law for a minority-party sponsor who works it: asks co-sponsors, meets the chair (OH Democrat, 24 careers)", () => {
  // It worked in 9 of 24 careers (seeds 20 to 43, 2026-12-30), before and after the majority leaders began to bring bills of their own.
  // Every career is counted, so a rate that falls by half shows.
  let laws = 0, n = 0;
  for (let sd = 20; sd < 44; sd++) { n++;
    const run = start("OH", "D", sd), text = JSON.parse(run("JSON.stringify(starterIdeas()[0].text)"));
    run(`CHV="SH";(()=>{const r=parse(${JSON.stringify(text)},h0());const b=mkB("Test Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false);globalThis.B=b})()`);
    for (let q = 1; q <= 16; q++) {
      run(`(()=>{const b=G.bills.find(x=>x.id==B.id);if(!b)return;const rk=members(b.ch).filter(m=>!m.P&&m.id!=0).map(m=>({m,v:V(m,bv(b,b.ver[b.ch]||b.p))})).sort((a,c)=>c.v-a.v);
        for(const r of rk){if(G.cap<1||(b.cos||[]).length>=COSMAX||r.v<-.2)break;cosAsk(b.id,r.m.id)}
        const C=cmte(b.ch,b.cm),ch=C&&C.chair&&who(C.chair);if(ch&&G.cap>0)talk(ch.id,b.id);
        for(const r of rk){if(G.cap<1)break;if(r.v>-.5)talk(r.m.id,b.id)}})();G.mm=[];tick(1);G.mm=[];G.cv=null;if(G.en)enClose()`);
      if (run("(G.S[G.home].laws||[]).some(l=>l.title=='Test Act')")) { laws++; break; }
    }
  }
  assert.ok(laws >= 6, "laws " + laws + " of " + n);
});
test("the coach disappears once a bill is filed, for a citizen and for a federal seat, and never changes game state or draws random numbers", () => {
  const run = start("OH", "D", 5);
  const before = run("JSON.stringify([G.bid,G.n,G.bills.length,rnd.toString().length])"), snap = run("JSON.stringify(G.me)");
  run("starterIdeas()"); assert.equal(run("JSON.stringify([G.bid,G.n,G.bills.length,rnd.toString().length])"), before); assert.equal(run("JSON.stringify(G.me)"), snap);
  const r1 = run("rnd()"), run2 = start("OH", "D", 5); run2("starterIdeas();starterH()"); assert.equal(run2("rnd()"), r1, "rnd stream untouched");
  assert.match(run("starterH()"), /Where to start/);
  assert.equal(run("starterH().includes('<script')"), false);
  run(`(()=>{const r=parse("Spend $10 million on education.",h0());const b=mkB("X Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false)})()`);
  assert.equal(run("starterIdeas().length"), 0); assert.equal(run("starterH()"), "");
  const c = runtime(ROOT); c('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"T",start:"citizen",age:30});MN.on=0;G.intro=0'); assert.equal(c("starterIdeas().length"), 0);
});
test("a member newly seated in the U.S. House (controlled scenario) gets federal starter bills even after filing state bills, and they parse as federal law", () => {
  const run = start("OH", "D", 5);
  run(`(()=>{const r=parse("Spend $10 million on education.",h0());const b=mkB("X Act",r.P,G.me,h0(),G.bid++);fileBill(b,"SH",false)})()`);
  assert.equal(run("starterIdeas().length"), 0, "state coach is off after a state bill");
  run("G.off=4;syncSeat();CHV='USH'");
  assert.equal(run("introOpts()[0]"), "USH");
  const v = JSON.parse(run("JSON.stringify(starterIdeas())"));
  assert.equal(v.length, 3); assert.equal(new Set(v.map(x => x.area)).size, 3);
  for (const x of v) { assert.equal(x.tot, 435); assert.ok(x.c && x.c.nm); assert.equal(run(`(()=>{const r=parse(${JSON.stringify(x.text)},G.S[G.home],true);return r.bad.length+"/"+r.P.length})()`), "0/1"); }
  assert.match(run("starterH()"), /Where to start/);
});
