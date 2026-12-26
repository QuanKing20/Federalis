// The bottom bar names the next general election; when it is not the player's own, it also says when theirs is, and never promises one that cannot happen.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const start = () => { const run = runtime(ROOT); run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;G.off=1;syncSeat();setExec("gov",G.me)'); return run; };
test("a governor sees their own election year beside the next general election", () => {
  const run = start();
  assert.equal(run('calendar()[0].k'), "elect");
  assert.equal(run("ownElecLab(calendar()[0])"), "Q4 2030", "Ohio elects its governor in 2030, the general election shown is 2028");
});
test("nothing extra when the next election is the player's own, when it is not an election, or when the law bars another term", () => {
  const run = start();
  assert.equal(run('ownElecLab({k:"hear"})'), "", "only beside an election entry");
  run('(()=>{const f=legal;window.__legal=f;legal=k=>({ok:0,perm:1})})()');
  assert.equal(run("ownElecLab(calendar()[0])"), "", "a governor the law bars from another term is not told they are up");
  run("legal=window.__legal;G.off=0;syncSeat()");
  assert.equal(run("ownElecLab(calendar()[0])"), "", "a state legislator is up at the election already shown");
});

test("a consecutive-term cap suppresses Ohio governor reelection even without a lifetime ban",()=>{
  const run=start();
  run("G.me.tm=2");
  assert.equal(run("ownElecLab(calendar()[0])"),"");
});
test("U.S. senators see their own six-year cycle, independent of the other seat",()=>{
  const run=start();
  run("G.off=5;syncSeat()");
  for(const [cls,expected] of [[0,""],[1,"Q4 2030"],[2,"Q4 2032"]]){
    run("G.USS.find(m=>m.P).cls="+cls);
    run("window.__barBefore=saveText()");
    assert.equal(run("ownElecLab(calendar()[0])"),expected);
    assert.equal(run("saveText()===window.__barBefore"),true);
  }
  run("G.USS.find(m=>m.P).cls=0;G.n.q=8");
  assert.equal(run("ownElecLab({k:'elect'})"),"Q4 2034");
});
test("state senators follow the occupied district",()=>{
  for(const st of ["OH","TX"]){
    const run=runtime(ROOT);
    run('render=()=>{};startFresh();newGame({st:"'+st+'",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;G.off=3;syncSeat()');
    const y=run("Array.from({length:12},(_,i)=>NEXTY()+i).find(y=>seatUp(3,y))");
    assert.equal(run("ownElecLab(calendar()[0])"),y===run("NEXTY()")?"":"Q4 "+y);
  }
});

test("the Elections road chart marks a state senator, U.S. House member and U.S. senator as holding their office", () => {
  for (const [off, key] of [[3, "ss"], [4, "ush"], [5, "uss"]]) {
    const run = runtime(ROOT);
    run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;G.off=${off};syncSeat()`);
    assert.equal(run("cpHeld()"), key, "office " + off + " holds " + key);
    assert.match(run("cpRoadH()"), /You hold this office/, "the road chart has a 'you hold it' row for office " + off);
  }
});
