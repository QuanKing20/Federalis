"use strict";
// Signing and vetoing are moments: the card says what the executive did, what the bill does, how it passed, and whether a veto
// held. Real engine, a player who really won the governorship (campaign fixture), and a real bill awaiting the decision.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const { runtime, ROOT } = require("./desktop-runtime.js");
function earn(g) {
  g.run(`(()=>{const me=G.me;me.acc=[1,2,3,4,5].map(i=>({q:0,t:"Law "+i,iss:["edu"],ch:"SH"}));G.yrs=12;me.hi=2;me.nid=60;
    CHALL.flatMap(members).filter(m=>!m.P&&m.p==me.p).slice(0,20).forEach(m=>remember(m,"help",90,"t",0));
    CHALL.forEach(c=>{const l=G.ld[c];if(!l)return;[l.lead,l.min].forEach(id=>{const m=who(id);if(m&&!m.P)remember(m,"help",90,"t",0)})})})()`);
}

function pending() {
  // Start with an experienced legislator and win through the campaign engine.
  const g = require("./career-loader").load();
  const {run} = g;
  run('startFresh();newGame({st:"VT",pt:"D",sd:1,nm:"Gov QA",start:"office",age:45});G.intro=0;MN.on=0');
  earn(g);
  run('G.run="gov";G.camp=null;ensureCamp()');
  assert.equal(run("G.camp.k"),"gov");
  for(let i=0;i<10 && !run("!!G.en");i++){
    g.run(`G.cap=4;fund();if(G.cash>=hqQuote("mgr",G.camp)?.hire+15)hqHire("mgr",true);if(G.cash>=hqQuote("pol",G.camp)?.hire+15)hqHire("pol",true);`);

      g.run(`if(G.cap>0&&G.cash>=adAmt(G.camp,1,"nat")+10)adBuy("rec",1);if(G.cap>0&&G.cash>=adAmt(G.camp,1,"nat")+10)fieldBuy(1);if(G.cap>0)appear("s");if(G.cap>0)outreach();`);

    run("G.inbox=[];tick(1);G.inbox=[]");
  }
  assert.ok(run("G.en && G.en.mine && G.en.w===G.me.nm"),"won the gubernatorial election");
  run("enClose()");
  assert.equal(run("G.off"), 1, "the player really holds the governorship");
  let id = null;
  for (let i = 0; i < 20 && id == null; i++) { run("tick(1);if(G.en)enClose()"); id = run("(G.bills.find(b=>b.st=='exec'&&b.wait&&b.sp.id!=0)||{}).id"); }
  assert.ok(id != null, "a bill awaits the Governor");
  return { run, id, save: run("saveText()") };
}
const decide = (p, act) => { const run = runtime(ROOT); run("render=()=>{};startFresh();MN.on=0"); run(`loadText(${JSON.stringify(p.save)});G.act["x${p.id}"]=${act};G.mm=[];if(G.en)enClose();tick(1)`); return run; };
test("signing someone else's bill gives a 'You signed it into law' moment with real content", () => {
  const p = pending(), run = decide(p, 1);
  const m = JSON.parse(run(`JSON.stringify((G.mm||[]).find(x=>x.k=="law${p.id}"))`));
  assert.ok(m, "moment recorded");
  assert.equal(m.kicker, "You signed it into law");
  const t = JSON.stringify(m.lines);
  assert.match(t, /you signed .* as Governor/); assert.match(t, /What it does/); assert.match(t, /State House \d+–\d+/);
  assert.equal(run(`G.laws.some(l=>l.t==${JSON.stringify(m.title)})`), true, "the bill really became law");
  assert.match(run("momentH()"), /data-mood="law"/);
});
test("a veto gives a 'You vetoed it' moment whose override line agrees with what happened", () => {
  const p = pending(), run = decide(p, 0);
  const m = JSON.parse(run(`JSON.stringify((G.mm||[]).find(x=>x.k=="veto${p.id}"))`));
  assert.ok(m, "moment recorded");
  assert.equal(m.kicker, "You vetoed it");
  const t = JSON.stringify(m.lines), isLaw = run(`G.laws.some(l=>l.t==${JSON.stringify(m.title)})`);
  if (isLaw) { assert.match(t, /overridden and the bill became law/); assert.doesNotMatch(t, /bill is dead/); }
  else { assert.match(t, /veto stands and the bill is dead/); assert.doesNotMatch(t, /became law anyway/); }
  assert.match(run("momentH()"), /data-mood="veto"/);
});
test("moment text is escaped", () => {
  const run = runtime(ROOT); run("render=()=>{};startFresh()");
  run(`newGame({st:"OH",pt:"D",sd:5,nm:"X",start:"office",age:36});G.mm=[];moment("veto9","You vetoed it","<img src=x onerror=1>",[["a","<b>b</b>"]])`);
  const h = run("momentH()"); assert.doesNotMatch(h, /<img src=x|<b>b<\/b>/); assert.match(h, /&lt;img/);
});
test("the moment's motion lives inside the motion-allowed block", () => {
  const css = fs.readFileSync(path.join(ROOT, "src", "ui4.css"), "utf8"), i = css.indexOf("Moments: signing and vetoing"), blk = css.slice(i), mq = blk.indexOf("@media (prefers-reduced-motion:no-preference)");
  assert.ok(i > 0 && mq > 0); assert.ok(!/animation\s*:/.test(blk.slice(0, mq)));
});
