"use strict";
// Adapted from #981; counts are live caucus seats, including independent caucusers.
const test=require("node:test"),assert=require("node:assert/strict");
const {previewLoader}=require("../tools/qa/play/preview-load");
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
test("Nebraska drafting uses the single legislature from selection through filing review",()=>{
 const g=go("NE","R",{aff:"I"});
 const initial=g.run("vD()");
 assert.match(initial,/selected>Nebraska Legislature/);
 assert.doesNotMatch(initial,/State House|other chamber/);
 const review=g.run("an();dfReview();vD()");
 assert.match(review,/Final check before filing/);
 assert.match(review,/introduced in the Nebraska Legislature/);
 assert.doesNotMatch(review,/State House|Your party’s|other chamber/);
});
test("Nebraska practice follows the selected jurisdiction and preserves federal steps",()=>{
 const g=go("NE","D",{start:"citizen"});
 assert.doesNotMatch(g.run("vD()"),/State House|other chamber/);
 const state=g.run("an();vD()");
 assert.match(state,/current Nebraska Legislature would vote/);
 assert.doesNotMatch(state,/State House|Only a member/);
 assert.match(g.run('DR=null;ICH="USH";vD()'),/other chamber/);
 assert.match(g.run("an();vD()"),/current U\.S\. House would vote/);
});
test("ordinary bicameral drafts keep both steps and distinguish floor support from committee votes",()=>{
 const g=go("TX","R");
 assert.match(g.run("vD()"),/other chamber/);
 const analysis=g.run("an();vD()");
 assert.match(analysis,/State House/);
 assert.doesNotMatch(analysis,/Your party’s .* members decide whether it clears committee/);
});
test("practice desk shows the actual chamber when reopening Senate drafts",()=>{
 const g=go("TX","D",{start:"citizen"});
 for(const ch of ["USS","SS"]){
  g.run(`G.drafts=[{id:1,t:"Example",x:DFTXT,ch:"${ch}"}];dfOpen(1)`);
  assert.ok(g.run("vD()").includes(`value="${ch}" selected>`));
  assert.equal(g.run("an();DR.ch"),ch);
  assert.equal(g.run("dfReady()"),false);
 }
});
test("Nebraska practice cannot load a nonexistent state Senate",()=>{
 const g=go("NE","D",{start:"organizer"});
 g.run('G.drafts=[{id:1,t:"Example",x:DFTXT,ch:"SS"}];dfOpen(1)');
 const h=g.run("vD()");
 assert.doesNotMatch(h,/value="SS"/);
 assert.equal(g.run("an();DR.ch"),"SH");
});
