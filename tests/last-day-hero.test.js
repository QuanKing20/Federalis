"use strict";
// A calm last day in office (retired, term-limited): the top of the Office page must agree with the "last day" card, and must not name a race lost years before.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("a player who lost, came back and later retires is not told about the old loss on the last day or after it", () => {
  let seen = 0;
  for (let sd = 7; sd < 60; sd++) { // the first Vermont career that loses its seat and wins it back
    const run = runtime(ROOT);
    const back = run(`render=()=>{};startFresh();newGame({st:"VT",pt:"D",sd:${sd},nm:"Nora Whitlock",start:"office",age:44,se:"comp",bg:"teacher",pri:["edu","hlt"]});G.intro=0;MN.on=0;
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
const start = (st, sd) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:${sd},nm:"Nora Whitlock",start:"office",age:44,se:"comp"});G.intro=0;MN.on=0`); return run; };
test("a career saved before exits were dated forgets an old loss once a later win is on record, and keeps a loss that still explains things", () => {
  const run = start("PA", 10); run('G.off=-1;G.run="none";syncSeat();G.me.held=1;G.me.lt=undefined;G.me.loss={yr:2030,ok:"seat",w:"Beth Hart",wp:"R",prim:false,ws:52.5,sh:47.5,of:"state legislative"};G.ms=[{k:"lostseat2030",q:"Q4 2030",t:"x"}];G.n.q=50');
  assert.match(run("officeSituation()"), /^You lost the state legislative race to Beth Hart/, "no later win: the loss is why the player is out");
  run('G.ms.push({k:"wonseat2032",q:"Q4 2032",t:"x"})'); assert.doesNotMatch(run("officeSituation()"), /Beth Hart/); assert.equal(run("dkLost()"), null);
  run('G.ms.pop();G.ms.push({k:"spe18",q:"Q3 2031",t:"x"})'); assert.doesNotMatch(run("officeSituation()"), /Beth Hart/, "a special election won after it counts too");
  run('G.ms.pop();G.ms.push({k:"wonseat2028",q:"Q4 2028",t:"x"})'); assert.match(run("officeSituation()"), /Beth Hart/, "an earlier win does not hide it");
});
test("a term-limited seat won back after the break is not barred on election night", () => {
  // Ohio: eight years in a row, then four years out. Last quarter served Q4 2034, seat won back in November 2038.
  const run = start("OH", 26), at = (q, off) => run(`G.n.q=${q};G.off=${off};G.me.tlg=undefined;G.me.tls={0:{y:8,l:31}};JSON.stringify(tlState("SH",2040))`);
  const night = JSON.parse(at(47, 0)); assert.equal(night.bar, false, JSON.stringify(night)); assert.equal(night.now, 0); assert.equal(night.yrs, 2, "the term about to begin, up to the 2040 election");
  assert.equal(run('eligP("seat")'), "");
  run("G.n.q=48;tlServe()"); const next = JSON.parse(run('JSON.stringify(tlState("SH",2040))')); assert.equal(next.bar, false); assert.equal(Math.round(next.yrs), 2, "the quarter after agrees with election night");
  assert.equal(JSON.parse(at(31, 0)).bar, true, "eight unbroken years still bar"); assert.equal(JSON.parse(at(39, 0)).bar, true, "a seat won back after two years carries the earlier eight");
});
test("the road ahead names a race within reach, not the Presidency, to somebody hardly known", () => {
  const head = run => /<h2 id="cp-road-t">([^<]*)</.exec(run("cpRoadH()"))[1];
  for (const [st, sd] of [["PA", 10], ["OH", 26], ["TX", 3], ["GA", 12]]) {
    const run = start(st, sd); run('G.off=-1;G.run="none";syncSeat();G.n.q=16;G.cash=0;G.me.nid=10;G.camp=null'); // early 2031: President and the state seat are both on the 2032 ballot
    assert.equal(run('legal("pres").ok'), true, "the Presidency is open by law"); assert.doesNotMatch(head(run), /President/, st + ": " + head(run)); assert.match(head(run), /^Your next chance: (State legislative seat|U\.S\. House), 203\d/, st + ": " + head(run));
  }
});
