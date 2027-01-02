"use strict";
// Ported from main (b96101e8). This line already names the objector, quotes them and counts votes; the notice was still headed
// "Objections" when nobody objected, and its closing line talked about the sponsor objecting to their own bill.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const hearing = agree => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:42,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;
   G.bills=[];lbills=()=>{};TXT="Raise sales tax by 0.2 points";an();intro();globalThis.bill=G.bills[0];
   for(const c of CHALL)members(c).forEach((m,i)=>{if(!m.P){m.p="D";m.ideo=${agree}?bi(bill.p):(i%2?.9:-.9);m.loy=1;m.rel=0}});IX=null;CHALL.forEach(organize);
   const C=cmte(bill.ch,bill.cm);holdHearing(bill,bill.p,C,C.mem.map(who).filter(Boolean),who(C.chair),false);
   globalThis.note=G.inbox.find(i=>i.k==="obj"&&i.bill===bill.id)`);
  return run;
};
test("a hearing without objections says so, in its title, its text and its closing line", () => {
  const run = hearing(true);
  assert.equal(run("bill.obj.length"), 0);
  assert.match(run("note.t"), /^No objections to your /);
  assert.match(run("note.body"), /No member recorded an objection\. On the committee, \d+ of \d+ members lean Yea/);
  assert.doesNotMatch(run("note.why"), /Members who object/);
  // with every member leaning Yea there is nothing to answer: it is filed as news and does not wait on the desk
  assert.equal(run("note.st"), "done"); assert.match(run("note.res"), /No member recorded an objection/);
});
test("a hearing with objections names and quotes a member and gives the count", () => {
  const run = hearing(false);
  assert.ok(run("bill.obj.length") > 0);
  assert.match(run("note.t"), /^Objections to your /);
  assert.ok(run("note.body.includes(who(bill.obj[0].mid).nm)&&note.body.includes(bill.obj[0].txt)"));
  assert.match(run("note.body"), /On the committee, \d+ of \d+ members lean Yea/);
  assert.equal(run("note.st"), "open"); run("G.n.q=note.due+1;expireInbox()"); assert.match(run("note.res"), /went into the markup of/);
});
