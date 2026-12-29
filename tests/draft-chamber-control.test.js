"use strict";
// Adapted from #981; counts are live caucus seats, including independent caucusers.
const test=require("node:test"),assert=require("node:assert/strict");
const {runtime,ROOT}=require("./desktop-runtime");
const previewLoader=()=>()=>{const run=runtime(ROOT);run("render=()=>{};startFresh()");return {run}};
const go=(st,pt,opts={})=>{
 const g=previewLoader()();
 g.run(`newGame(${JSON.stringify({st,pt,sd:5,nm:"T",start:"office",age:40,...opts})});MN.on=0;G.intro=0;render=()=>{}`);
 return g;
};
const counts=(g,c)=>JSON.parse(g.run(`JSON.stringify({d:members("${c}").filter(m=>m.p==="D").length,r:members("${c}").filter(m=>m.p==="R").length,total:members("${c}").length,maj:G.ld["${c}"].maj})`));
const countText=(g,c)=>{const n=counts(g,c);return `${n.d} D, ${n.r} R`};
const noShortcut=t=>assert.doesNotMatch(t,/clearest road|first bill|small bill|bill you press|guaranteed passage/i);
test("CA unified control uses both live caucus counts and meaningful committee/floor guidance",()=>{
 const g=go("CA","D"),t=g.run("dfControl()");
 assert.match(t,/Democratic caucus controls the State House/);assert.match(t,/Democratic caucus controls the State Senate/);
 assert.ok(t.includes(countText(g,"SH")));assert.ok(t.includes(countText(g,"SS")));
 assert.match(t,/Your party controls both chambers/);assert.match(t,/committee backing and build floor support/);noShortcut(t);
 const h=g.run("vD()");assert.match(h,/class="m dfctl"/);assert.ok(h.indexOf("dfctl")<h.indexOf('id="tx"'));
});
test("TX split control has exact actual counts and both chambers must pass the bill",()=>{
 const g=go("TX","R"),t=g.run("dfControl()");
 assert.match(t,/Democratic caucus controls the State House \(83 D, 67 R\)/);
 assert.match(t,/Republican caucus controls the State Senate \(12 D, 19 R\)/);
 assert.match(t,/Your party controls only one chamber/);assert.match(t,/A bill must pass both chambers/);assert.match(t,/across caucuses/);noShortcut(t);
});
test("NE single chamber uses real chs(false), modeled caucus label and neutral advice",()=>{
 const g=go("NE","R"),t=g.run("dfControl()");
 assert.equal(g.run('members("SS").length'),0);
 assert.match(t,/Modeled caucus control/);assert.match(t,/Nebraska Legislature/);
 assert.ok(t.includes(countText(g,"SH")));assert.match(t,/Your party controls this chamber/);
 assert.doesNotMatch(t,/both chambers|State Senate|State House/);noShortcut(t);
});
test("actual independent starts treat affiliation separately from caucus seat counts",()=>{
 for(const pt of ["D","R"]){
  const g=go("TX",pt,{aff:"I"}),t=g.run("dfControl()");
  assert.equal(g.run("G.me.aff"),"I");assert.equal(g.run("G.me.ind"),1);assert.equal(g.run("G.me.p"),pt);
  assert.match(t,new RegExp(`You are independent, caucusing with the ${pt==="D"?"Democrats":"Republicans"}`));
  assert.doesNotMatch(t,/your party|the other caucus controls.*so/i);
  assert.ok(t.includes(countText(g,"SH")));assert.ok(t.includes(countText(g,"SS")));assert.match(t,/Build support across caucuses/);noShortcut(t);
 }
});
test("federal House, Senate and Presidency show only federal chamber caucuses; stale ICH cannot mislead",()=>{
 const g=go("CA","D");
 for(const office of [4,5,2]){
  g.run(`G.off=${office};syncSeat();ICH="SH"`);
  const t=g.run("dfControl()");
  assert.match(t,/U\.S\. House/);assert.match(t,/U\.S\. Senate/);assert.doesNotMatch(t,/State House|State Senate|Nebraska Legislature/);
  assert.ok(t.includes(countText(g,"USH")));assert.ok(t.includes(countText(g,"USS")));assert.equal(g.run("ICH"),"SH");
  if(office===2)assert.match(t,/Executive requests still need committee and floor support/);noShortcut(t);
 }
});
test("executive requests are not ordinary player-sponsored small-bill shortcuts; NE governor is single chamber",()=>{
 const g=go("NE","R");g.run('G.off=1;syncSeat();ICH="USS"');
 const t=g.run("dfControl()");assert.match(t,/Nebraska Legislature/);assert.match(t,/Executive requests still need committee and floor support/);
 assert.doesNotMatch(t,/both chambers|U\.S\. Senate|State Senate/);noShortcut(t);
 const ind=go("TX","R",{aff:"I"});ind.run("G.off=1;syncSeat()");
 const it=ind.run("dfControl()");assert.match(it,/You are independent, aligned with the Republicans/);assert.match(it,/Executive requests/);assert.doesNotMatch(it,/your party|caucusing with/i);
});
test("actual private citizen and organizer practice desks omit chamber-control guidance",()=>{
 for(const start of ["citizen","organizer"]){const g=go("CA","D",{start});assert.ok(g.run("G.off<0"));assert.equal(g.run("dfControl()"),"");assert.doesNotMatch(g.run("vD()"),/class="m dfctl"/)}
});
test("partisan opposition and tied modeled caucus seats are reported accurately from current live control",()=>{
 const g=go("CA","R");let t=g.run("dfControl()");assert.match(t,/The other caucus controls both chambers/);
 g.run('members("SH").forEach((m,i)=>{m.p=i<40?"D":"R"});organize("SH")');
 t=g.run("dfControl()");assert.match(t,/\(40 D, 40 R; tied seats\)/);
 assert.ok(t.includes((counts(g,"SH").maj==="D"?"Democratic":"Republican")+" caucus controls the State House"));
 assert.ok(t.includes(countText(g,"SS")));noShortcut(t);
});
test("guidance is read-only on state, save bytes, RNG, draft and selected chamber",()=>{
 const g=go("TX","R");g.run('ICH="USS";TXT="Spend $3 million on schools.";TTL="Example";const chamberSave=saveText(),chamberR=R,chamberDR=DR,chamberIX=IX;');
 const a=g.run("dfControl()"),b=g.run("dfControl()");
 assert.equal(a,b);assert.equal(g.run("saveText()===chamberSave&&R===chamberR&&DR===chamberDR&&IX===chamberIX"),true);
 assert.equal(g.run("ICH"),"USS");assert.equal(g.run("TTL"),"Example");assert.equal(g.run("TXT"),"Spend $3 million on schools.");
 assert.match(a,/State House/);assert.doesNotMatch(a,/U\.S\. Senator/);
});

test("a chair's hearing condition survives a counteroffer on the Ohio education bill",()=>{
 const g=go("OH","D",{sd:45123,ix:-40,se:"comp"});
 const result=JSON.parse(g.run(`JSON.stringify((()=>{
  const text="Raise the minimum wage by $1. Spend $40 million on education.";
  const bill=mkB("Minimum Wage Increase Act",parse(text,h0()).P,G.me,h0(),G.bid++);
  fileBill(bill,"SH",false);
  const chair=cmte(bill.ch,bill.cm).chair;
  talk(chair,bill.id);
  const offer=G.cv.fx.find(item=>item.l==="Strike #2");
  const before=JSON.stringify(bill.ver);
  cvAct("counter");
  cvAct("offer",offer.id);
  return {predicted:offer.ok,committed:!!bill.cmt?.[chair],same:before===JSON.stringify(bill.ver)};
 })())`));
 assert.deepEqual(result,{predicted:false,committed:false,same:true});
});
test("the Nevada citizen sees the local ballot path before and after qualifying",()=>{
 const g=go("NV","D",{start:"citizen",sd:721,age:35});
 assert.equal(g.run("cpElectionPlan().first.r.k"),"seat");
 assert.equal(g.run("cpElectionPlan().first.r.st"),"fix");
 g.run("for(let i=0;i<4;i++)balDrive('seat');tick(1);balDrive('seat')");
 assert.equal(g.run("cpElectionPlan().first.r.st"),"open");
});

test("an active campaign takes precedence within the same year without changing the save",()=>{
 const g=go("NV","D",{start:"citizen",sd:721,age:35});
 g.run('G.camp={k:"pres",yr:NEXTY(),ph:"gen",nom:{[G.me.p]:G.me}}');
 const before=g.run("saveText()");
 assert.equal(g.run("cpElectionPlan().first.r.active"),true);
 assert.equal(g.run("cpElectionPlan().first.r.k"),"pres");
 assert.equal(g.run("saveText()"),before);
});
