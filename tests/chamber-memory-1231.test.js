"use strict";
// Three faults the independent reviewer found (2026-12-30): a roll call vanished from Chamber once the other chamber voted on the same bill,
// chairs wanted the chair they hold, and a person's file denied dealings the People page counted.
const test = require("node:test"), assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness.js");
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const start = (st, pt, seed) => { const g = newGame(st, pt, seed); g.run("render=()=>{};MN.on=0;G.intro=0"); return g; };
test("a House roll call keeps its names after the Senate votes on the same bill, and each chamber shows its own", () => {
  let both = 0; for (const [st, pt, seed] of [["PA", "D", 3], ["OH", "D", 5], ["TX", "R", 34]]) {
    const g = start(st, pt, seed); for (let q = 0; q < 8; q++) g.run("if(G.en)enClose();G.mm=[];tick(1)");
    const rows = J(g, `[...G.bills,...G.done].filter(b=>new Set((b.rc||[]).map(r=>r.ch)).size>1&&b.rcl).map(b=>[...new Set(b.rc.map(r=>r.ch))].map(ch=>{const v=rclView(b,ch),r=b.rc.filter(r=>r.ch===ch).pop();return v&&{ok:v.rcl.ch===ch&&v.rcl.y.length===r.y&&v.rcl.n.length===r.n&&v.rc[v.rc.length-1].q===r.q}}))`);
    for (const b of rows) { both++; assert.ok(b.every(x => x && x.ok), st + JSON.stringify(b)); }
  }
  assert.ok(both >= 5, "bills both chambers voted on: " + both);
});
test("the Chamber page lists the player's own votes after the bill has moved on", () => {
  const g = start("PA", "D", 3); g.run(`CHV="SH";(()=>{const src=G.bills.find(b=>b.lvl==="S"&&b.p&&b.p.length),b=mkB("Two Chambers Act",JSON.parse(JSON.stringify(src.p)),members("SH").find(m=>!m.P),h0(),G.bid++);fileBill(b,"SH",false);chamberVote(b,"SH",b.p,"passage");chamberVote(b,"SS",b.p,"passage");globalThis.B=b})()`);
  assert.equal(g.run("rclView(B,'SH').rcl.ch"), "SH"); assert.equal(g.run("rclView(B,'SS').rcl.ch"), "SS"); assert.equal(g.run("rclView(B,'USH')"), null);
  assert.ok(g.run("[...rclView(B,'SH').rcl.y,...rclView(B,'SH').rcl.n,...rclView(B,'SH').rcl.p,...rclView(B,'SH').rcl.nv].includes(0)"), "the player is among the names"); assert.equal(g.run("B.rcl.ch"), "SS", "looking changes nothing");
});
test("no chair still wants the chair they hold, on the first day or later", () => {
  for (const [st, pt, seed] of [["OH", "D", 1], ["PA", "D", 3], ["TX", "R", 34], ["GA", "R", 12], ["CA", "D", 5], ["MI", "D", 15]]) { const g = start(st, pt, seed);
    for (let q = 0; q < 4; q++) { assert.deepEqual(J(g, `CHALL.flatMap(c=>((G.cm&&G.cm[c])||[]).filter(x=>x.chair&&who(x.chair)&&who(x.chair).obj&&who(x.chair).obj.k==="chair"&&who(x.chair).obj.com===x.id).map(x=>c+" "+x.nm))`), [], `${st} quarter ${q}`); g.run("G.mm=[];tick(1)"); } }
});
test("after a shared roll call the file does not deny it", () => {
  const g = start("PA", "D", 3), h = g.run(`(()=>{const m=members("SH").find(m=>!m.P);m.mem=[];m.chk=0;m.tip=0;remember(m,"vote",1,"you voted for their bill",0);return chDealH(m)})()`);
  assert.doesNotMatch(h, /have not dealt/); assert.match(h, /A roll call does not show it/);
});
test("the last roll call says passed or failed by the rule of its own vote: an override short of its share failed", () => {
  const g = start("PA", "D", 3), r = J(g, `(()=>{const M=members("SH"),ids=M.map(m=>m.id),set=(y,kind)=>({id:1,t:"X",rc:[{ch:"SH",q:"Q4 2027"}],pass:{SH:1},rcl:{ch:"SH",kind,y:ids.slice(0,y),n:ids.slice(y),p:[],nv:[]}});return [M.length,rclStamp(set(126,"override"),"SH"),rclStamp(set(136,"override"),"SH"),rclStamp({...set(136,"override"),st:"law"},"SH"),rclStamp(set(126,"passage"),"SH"),rclStamp(set(101,"passage"),"SH"),rclRule(set(126,"override"),"SH")]})()`);
  assert.deepEqual(r.slice(0, 6), [203, "Override failed", "Voted to override", "Veto overridden", "Passed", "Failed"]); assert.match(r[6], /needed/); /* one chamber alone overrides nothing: the veto falls only when the bill became law */ // Pennsylvania: two-thirds of the members elected to each house, Constitution art. IV, sec. 15, as in OVR
  const all = J(g, `(()=>{for(let q=0;q<8;q++){if(G.en)enClose();G.mm=[];tick(1)}return [...G.bills,...G.done].flatMap(b=>["SH","SS","USH","USS"].filter(c=>rclView(b,c)&&rclView(b,c).rcl.kind==="passage"&&b.pass&&b.pass[c]).map(c=>rclWon(b,c)))})()`);
  assert.ok(all.length > 3 && all.every(Boolean), "a bill that passed a chamber shows as passed: " + JSON.stringify(all));
});
