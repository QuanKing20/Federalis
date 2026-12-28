"use strict";
// Ported in part from main (0deb9a08): a close vote on a colleague's bill that was announced to the player, with a ballot to fill in,
// was sometimes dropped the next quarter without a word. The player's own bill keeps its rule: the leader pulls a vote nobody presses for.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const setup = mine => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;
   G.n.q=2;G.bills=[];lbills=()=>{};TXT="Raise sales tax by 0.2 points";an();intro();globalThis.bill=G.bills[0];
   if(!${mine})bill.sp=members("SH").find(m=>!m.P);
   Object.assign(bill,{st:"calendar",ch:"SH",org:"SH",fv:G.n.q,att:0,pq:-9,pressed:0,sched:0});
   globalThis.lead=who(G.ld.SH.lead);lead.rel=0;
   for(const m of members("SH"))if(!m.P){m.ideo=-bi(bill.p)||-.9;m.loy=1;m.rel=0}IX=null`);
  return run;
};
test("an announced vote on a colleague's bill is held even when the leader has cooled on it", () => {
  const run = setup(false);
  run("schedule('SH')");
  assert.ok(run("bill.sc.lv<=-.1||bill.sc.ym<.5"), "the leader would not have called it up otherwise");
  assert.equal(run("bill.sched"), 1);
});
test("without an announcement, or when the player leads the chamber and blocks it, the bill stays on the calendar", () => {
  const run = setup(false);
  run("bill.fv=0;schedule('SH')");
  assert.ok(!run("bill.sched"));
  run("bill.fv=G.n.q;G.ld.SH.lead=0;G.act['f'+bill.id]=0;schedule('SH')");
  assert.ok(!run("bill.sched"));
});
test("the player's own unpressed bill can still be pulled, and the record no longer claims the vote was held", () => {
  const run = setup(true);
  run("schedule('SH')");
  assert.ok(!run("bill.sched"));
  run(`const it=post("floor",{bill:bill.id,t:"Floor vote",body:"",dl:1,opts:[{id:"go",l:"Whip the vote"},{id:"ok",l:"Let it ride"}]});G.n.q=it.due+1;expireInbox();globalThis.res=it.res`);
  assert.doesNotMatch(run("res"), /is held/);
  assert.match(run("res"), /up to the leader/);
});
