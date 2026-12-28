"use strict";
// A desk card about a bill can open that bill without deciding anything.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
test("a group card links to its bill and opening it leaves the card open", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0;G.inbox=[]`);
  const bid = J(g, `(()=>{const b=G.bills.find(x=>x.st=="committee"||x.st=="calendar");return b?b.id:null})()`);
  assert.ok(bid, "the new game has a bill in the chamber");
  g.run(`post("grp",{key:"gx",g:"lab",side:1,bill:${bid},t:"A group’s position",body:"b",dl:2,opts:[{id:"hear",l:"Hear them out, no promise"},{id:"ign",l:"Ignore"}]})`);
  const id = J(g, `G.inbox.find(i=>i.key=="gx").id`);
  assert.match(g.run(`itemH(G.inbox.find(i=>i.key=="gx"))`), /Read the bill/);
  g.run(`tab="Office";inboxAct(${id},"bill")`);
  assert.equal(g.run("tab"), "Legislature"); assert.equal(g.run("G.foc"), bid);
  assert.equal(g.run(`G.inbox.find(i=>i.key=="gx").st`), "open", "looking at the bill decides nothing");
  g.run(`post("sto",{key:"nb",t:"No bill",body:"b",dl:2,opts:[{id:"ok",l:"Noted"}]})`);
  assert.doesNotMatch(g.run(`itemH(G.inbox.find(i=>i.key=="nb"))`), /Read the bill/);
});
test("casework titles vary with the case, and the role line does not repeat the job named in the text", () => {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:40});G.intro=0;MN.on=0`);
  const t = J(g, `(()=>{const a=G.ex.ag.S.edu?G.ex.ag.S.edu:Object.values(G.ex.ag.S)[0];const s=STY.con.mk("S",a);const out=[];for(let i=0;i<4;i++){s.id=i;out.push(STY.con.title(s))}return out})()`);
  assert.equal(new Set(t).size, 4, JSON.stringify(t));
  g.run(`G.inbox=[];const m=members(pch())[1];m.job="hospital administrator";post("ask",{key:"jj",mid:m.id,sub:"x",t:"T",body:"A hospital administrator is preparing to run.",dl:2,opts:[{id:"no",l:"Decline"}]})`);
  const h = g.run(`itemH(G.inbox.find(i=>i.key=="jj"))`);
  assert.equal((h.match(/hospital administrator/g) || []).length, 1);
});
