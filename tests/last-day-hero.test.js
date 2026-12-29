"use strict";
// A calm last day in office (retired, term-limited): the top of the Office page must agree with the "last day" card, and must not name a race lost years before.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("a player who lost, came back and later retires is not told about the old loss on the last day or after it", () => {
  let seen = 0;
  for (const sd of [10, 9, 24, 23, 11, 12, 13, 14, 15, 16]) {
    const run = runtime(ROOT);
    const back = run(`render=()=>{};startFresh();newGame({st:"PA",pt:"D",sd:${sd},nm:"Nora Whitlock",start:"office",age:44,se:"comp",bg:"teacher",pri:["edu","hlt"]});G.intro=0;MN.on=0;
      (()=>{let lost=0;for(let i=0;i<32;i++){if(G.off<0){for(const it of G.inbox.filter(x=>x.st=="open"&&x.k=="run"))for(let k=0;k<3;k++)inboxAct(it.id,"pet");if(G.run!="seat"&&legal("seat").ok&&avail("seat",NEXTY()).ok)setRun("seat")}
      if(G.camp)for(let k=0;k<3;k++)fund();tick(1);G.en=null;G.mm=[];if(!lost&&G.off<0){lost=1;globalThis.S1=officeSituation()}if(lost&&G.off>=0)return 1}return 0})()`);
    if (!back) continue;
    seen++;
    assert.match(run("S1"), /^You lost the state legislative race to .*Your term ends at the oath in January/, "the night of a real loss still names it");
    run('setRun("none");for(let n=0;G.off>=0&&n<12;n++){tick(1);G.en=null;G.mm=[]}');
    assert.equal(run("G.off"), -1); assert.ok(run('G.inbox.some(i=>i.sub=="ltlast"&&i.st=="open")'), "the last-day card is on the desk");
    assert.ok(run("G.me.loss.yr<ltOutYr()"), "the loss is from before this term");
    const now = run("officeSituation()"); assert.doesNotMatch(now, /You lost|You hold no office/); assert.match(now, /^The \d{4} election chose your successor\. Your term ends at the oath in January/);
    assert.equal(run("dkLost()"), null);
    run("tick(1);G.en=null;G.mm=[]"); const next = run("officeSituation()"); assert.doesNotMatch(next, /You lost/); assert.match(next, /^You left office after the \d{4} election\. You hold no office/);
    break;
  }
  assert.ok(seen, "a career that lost, came back and retired");
});
