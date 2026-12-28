"use strict";
// Choices that come up every few quarters must cost something, show a follow-up, or stop pretending to be decisions.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime");
function load() { const run=runtime(ROOT); run("render=()=>{};startFresh()"); return {run}; }
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
const fresh = (st = "OH", pt = "D", sd = 7) => { const g = load(); g.run(`newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`); return g; };
const letter = g => { for (let q = 0; q < 12; q++) { const it = J(g, `(G.inbox.find(i=>i.k=="con"&&i.st=="open"&&!i.sub)||null)`); if (it) return it; g.run("tick()"); } return null; };

test("notices are filed on arrival: in the history and digest, never a decision waiting", () => {
  const g = fresh();
  g.run(`post("con",{key:"t1",cid:1,sub:"res",t:"Case closed: Test",body:"Your office finished the case. They were told.",nt:1,opts:[{id:"seen",l:"Noted"}]})`);
  const it = J(g, `G.inbox.find(i=>i.key=="t1")`);
  assert.equal(it.st, "done");
  assert.ok(J(g, `openI().every(i=>i.key!="t1")`));
  assert.match(J(g, "G.dig[0].t"), /Case closed: Test\. Your office finished the case\./);
});
test("an old open item of the same kind (no notice flag) still resolves", () => {
  const g = fresh();
  g.run(`post("con",{key:"t2",cid:1,sub:"res",t:"Case closed: Old",body:"b",opts:[{id:"seen",l:"Noted"}]})`);
  const id = J(g, `G.inbox.find(i=>i.key=="t2").id`);
  assert.equal(J(g, `G.inbox.find(i=>i.key=="t2").st`), "open");
  g.run(`inboxAct(${id},"seen")`);
  assert.equal(J(g, `G.inbox.find(i=>i.key=="t2").st`), "done");
});
test("taking a constituent's case costs a slot without staff, and office budget with staff", () => {
  const g = fresh();
  const it = letter(g); assert.ok(it);
  g.run("G.stf=0;G.cap=2");
  assert.match(g.run(`optL(G.inbox.find(i=>i.id==${it.id}),{id:"help",l:"x"})`), /1 slot/);
  g.run(`inboxAct(${it.id},"help")`);
  assert.equal(J(g, "G.cap"), 1, "one slot spent");
  const g2 = fresh(); const it2 = letter(g2); assert.ok(it2);
  g2.run("G.stf=1;G.bud=10;G.cap=2");
  assert.match(g2.run(`optL(G.inbox.find(i=>i.id==${it2.id}),{id:"help",l:"x"})`), /staff time/);
  g2.run(`inboxAct(${it2.id},"help")`);
  assert.equal(J(g2, "G.cap"), 2, "no slot spent with staff");
  assert.ok(J(g2, "G.bud") < 10, "budget spent");
  const g3 = fresh(); const it3 = letter(g3);
  g3.run("G.stf=0;G.cap=0;msg=''"); g3.run(`inboxAct(${it3.id},"help")`);
  assert.equal(J(g3, `G.inbox.find(i=>i.id==${it3.id}).st`), "open", "refused, not consumed");
  assert.match(g3.run("msg"), /schedule is full/);
});
test("not replying costs standing only when the issue is live in the district", () => {
  const g = fresh(); const it = letter(g); assert.ok(it);
  const iss = J(g, `G.con.find(c=>c.id==${it.cid}).iss`);
  g.run(`G.sal["${iss}"]=0;inboxAct(${it.id},"ign")`);
  assert.match(J(g, `G.inbox.find(i=>i.id==${it.id}).res`), /Nothing rides on this one/);
  const g2 = fresh(); const it2 = letter(g2);
  const iss2 = J(g2, `G.con.find(c=>c.id==${it2.cid}).iss`);
  const n0 = J(g2, "(G.pub||[]).length");
  g2.run(`G.sal["${iss2}"]=3;inboxAct(${it2.id},"ign")`);
  assert.match(J(g2, `G.inbox.find(i=>i.id==${it2.id}).res`), /live concern/);
  assert.ok(J(g2, "(G.pub||[]).length") > n0, "the silence is on the public record");
});
test("a quiet issue does not get a second letter within two quarters", () => {
  const g = fresh();
  g.run("G.sal={}");
  let streak = 0, last = -9, worst = 9;
  for (let q = 0; q < 40; q++) { g.run("G.sal={};tick()"); const n = J(g, `G.inbox.filter(i=>i.k=="con"&&!i.sub&&i.q==G.n.q&&!i.lawId&&!i.sid).length`); if (n) { worst = Math.min(worst, q - last); last = q; } }
  assert.ok(worst >= 2, "letters closer than two quarters apart: " + worst);
});
test("hearing a group out then voting its way is credited; ignoring it then voting against it is punished", () => {
  const g = fresh();
  g.run(`TXT="Title: Roads Act\\nSpend $90 million on roads.";dfSplit&&dfSplit();tab="Draft";an();intro()`);
  const bid = J(g, "G.bills.find(b=>b.sp.id==0).id");
  const run = (ans, vote) => J(g, `(()=>{const b=G.bills.find(x=>x.id==${bid}),M=members(b.ch),me=M.find(m=>m.P);G.gans=[];grpAns({bill:b.id,g:"tea",side:1},"${ans}");const r0=G.grp.tea.rel;me.v=${vote};grpFollow(me,b);return {d:G.grp.tea.rel-r0,dig:G.dig[0].t,left:G.gans.length}})()`);
  const a = run("hear", 1); assert.equal(a.d, 2); assert.match(a.dig, /heard (them )?out|got its hearing|Teachers|Tea/i); assert.equal(a.left, 0);
  const b = run("ign", 0); assert.equal(b.d, -3); assert.match(b.dig, /did not hear from you|never answered|ignored|no answer/); assert.match(b.dig, /against|snub/);
  const c = run("hear", 0); assert.equal(c.d, -1);
});
test("a kept group pledge earns the group's credit", () => {
  const g = fresh();
  const d = J(g, `(()=>{const r0=G.grp.tea.rel;const dl=mkDeal({k:"pledge",by:"me",mid:0,bill:99999,side:1,grp:"tea",t:"support X (pledge to the Teachers)"});const d=G.dl.find(x=>x.bill==99999);closeDeal(d,true);return G.grp.tea.rel-r0})()`);
  assert.equal(d, 4);
});
test("a vote that decides the result is reported, and one that does not is not", () => {
  const g = fresh();
  g.run(`TXT="Title: Roads Act\\nSpend $90 million on roads.";dfSplit&&dfSplit();tab="Draft";an();intro()`);
  const out = (margin) => J(g, `(()=>{const b=G.bills.find(x=>x.sp.id==0),M=members(b.ch),me=M.find(m=>m.P);b.ch=pch();const others=M.filter(m=>!m.P);const need=Math.floor(M.length/2)+1;
    others.forEach((m,i)=>{m.v=i<need-1+${margin}?1:0});me.v=1;G.dig=[];G.news.length=0;decisiveVote(M,b);return {dig:(G.dig[0]||{}).t||"",news:G.news.map(n=>n.h)}})()`);
  const tight = out(0);
  assert.match(tight.dig, /Your Yea decided it/);
  assert.equal(tight.news.length, 1);
  const wide = out(5);
  assert.equal(wide.dig, "");
  assert.equal(wide.news.length, 0);
});
test("a deciding vote helps the record when the district agrees, hurts when it does not, and is neutral when split", () => {
  const g = fresh();
  g.run(`TXT="Title: Roads Act\\nSpend $90 million on roads.";dfSplit&&dfSplit();tab="Draft";an();intro()`);
  const rec = (dl, bi, vote) => J(g, `(()=>{const b=G.bills.find(x=>x.sp.id==0),M=members(b.ch),me=M.find(m=>m.P);b.ch=pch();b.i=${bi};G.me.dl=${dl};const others=M.filter(m=>!m.P);const need=Math.floor(M.length/2)+1;
    others.forEach((m,i)=>{m.v=${vote}==1?(i<need-1?1:0):(i<others.length-need+1?0:1)});me.v=${vote};G.pub=[];decisiveVote(M,b);const e=G.pub.find(x=>x.k=="decisive");return e?e.w:0})()`);
  assert.ok(rec(30, -.7, 1) > 0, "left district, left bill, Yea");
  assert.ok(rec(30, .8, 1) < 0, "left district, right bill, Yea");
  assert.ok(rec(30, .8, 0) > 0, "left district, right bill, Nay");
  assert.equal(rec(0, -0.68, 1), 0, "split district records nothing");
});
test("a swap costs a schedule slot and a plain promise does not", () => {
  const g = fresh();
  g.run(`TXT="Title: Roads Act\\nSpend $90 million on roads.";dfSplit&&dfSplit();tab="Draft";an();intro()`);
  const r = J(g, `(()=>{const mine=G.bills.find(b=>b.sp.id==0),other=Object.assign({},mine);const m=members(mine.ch).find(x=>!x.P);
    const it=post("ask",{key:"trx",mid:m.id,bill:mine.id,ch:mine.ch,sub:"trade",t:"x",body:"y",opts:[{id:"yes",l:"Promise your vote"},{id:"swap",l:"Agree if they back your bill"},{id:"no",l:"Decline"}]});
    return {lab:optL(it,it.opts[1]),id:it.id}})()`);
  assert.match(r.lab, /\(1 slot\)/);
  g.run(`G.cap=0;msg='';inboxAct(${r.id},"swap")`);
  assert.equal(J(g, `G.inbox.find(i=>i.id==${r.id}).st`), "open");
  assert.match(g.run("msg"), /takes a schedule slot/);
});
test("letter and group buttons say what they commit you to before you press them", () => {
  const g = fresh();
  const r = J(g, `(()=>{const c=G.con[0];G.sal={};G.sal[c.iss]=2;const it=post("con",{key:"zz1",cid:c.id,t:"L",body:"b",opts:[{id:"pledge",l:"Pledge to act"},{id:"help",l:"Have your office take their case"},{id:"ign",l:"Don’t reply"}]});
    const live=optL(it,it.opts[2]);G.sal[c.iss]=0;const quiet=optL(it,it.opts[2]);const gi=post("grp",{key:"zz2",g:"tea",t:"G",body:"b",opts:[{id:"pledge",l:"Pledge to support it"}]});
    return {pl:optL(it,it.opts[0]),live,quiet,gp:optL(gi,gi.opts[0])}})()`);
  assert.match(r.pl, /promise due in six quarters/);
  assert.match(r.live, /costs standing/);
  assert.match(r.quiet, /nothing rides on this one/);
  assert.match(r.gp, /judged at the vote/);
});

test("the decisive vote comparison uses the two-thirds rule and Senate tie-breaks", () => {
  const g = fresh();
  const tally = (ch, yes, no, suspension, vp) => g.run(`floorResult("${ch}",{M:Array(${yes+no}),y:${yes},n:${no},p:0},${suspension},()=>${vp})`);
  assert.equal(tally("USH", 6, 4, true, true), false);
  assert.equal(tally("USH", 7, 3, true, true), true);
  assert.equal(tally("USH", 6, 4, false, true), true);
  assert.equal(tally("USH", 5, 5, false, true), false);
  assert.equal(tally("USS", 5, 5, false, true), true);
  assert.equal(tally("USS", 5, 5, false, false), false);
});
