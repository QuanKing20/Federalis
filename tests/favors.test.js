"use strict";
// Favors ledger (src/favors.js): it reads the game's own books, states the quarter the game really ends an entry, and changes nothing.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
function game(sd = 11) {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;tick(1);G.inbox=[];G.mm=[];G.dl=[];G.ob=[];
   globalThis.CH=pch();globalThis.P=members(CH).filter(m=>!m.P);globalThis.MY=mkB("School Aid Act",[{t:"sp",k:"edu",d:1}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(MY,CH,false)`);
  return g;
}
test("both sides are listed: who, what and when, with nothing left out", () => {
  const r = J(game(), `(()=>{const [a,b,c,d]=P;obMake(a,G.me,MY,"vote");mkDeal({k:"trade",by:"me",mid:b.id,bill:MY.id,t:"vote for Clean Water Act",side:1});mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"hou",t:"act on housing",due:G.n.q+6});
    mkDeal({k:"favor",by:"them",mid:c.id,t:"return the favor for your Yea on Rail Safety Act"});mkDeal({k:"vote",by:"them",mid:d.id,bill:MY.id,t:MY.t});mkDeal({k:"favor",by:"them",mid:a.id,t:"x"});G.dl[G.dl.length-1].st="kept";
    const B=fvBook();return{me:B.me.map(x=>[x.nm,x.what,x.note]),them:B.them.map(x=>[x.nm,x.what,x.note]),n:P.slice(0,4).map(m=>m.nm),con:G.con[0].nm,h:fvLedgerH()}})()`);
  assert.equal(r.me.length, 3); assert.equal(r.them.length, 2, "a kept promise is no longer owed");
  const me = Object.fromEntries(r.me.map(x => [x[0], x])), them = Object.fromEntries(r.them.map(x => [x[0], x]));
  assert.match(me[r.n[0]][1], /vote they gave you on credit/); assert.match(me[r.n[0]][2], /^Repaid with your Yea on a bill they back; they will tell you which\. Lapses Q\d 20\d\d\.$/); assert.equal(me[r.n[1]][1], "Vote for Clean Water Act"); assert.equal(me[r.con][1], "Act on housing"); assert.match(me[r.con][2], /^Due Q\d 20\d\d\.$/);
  assert.equal(them[r.n[2]][1], "A favor, for your Yea on Rail Safety Act"); assert.match(them[r.n[2]][2], /^Lapses Q\d 20\d\d\.$/); assert.equal(them[r.n[3]][1], "Their vote on School Aid Act"); assert.match(them[r.n[3]][2], /^Comes due at the vote\. The bill is in committee now\.$/);
  assert.match(r.h, /Draft a bill/);
  assert.match(r.h, /You owe 3 · 2 owed to you/); for (const n of r.n) assert.ok(r.h.includes(n));
});
test("the stated quarter is the quarter the game ends the entry", () => {
  for (const [name, make, still] of [
    ["favor owed to you", `mkDeal({k:"favor",by:"them",mid:P[2].id,t:"return the favor for x"})`, `voidDeals()`],
    ["vote on their cause", `mkDeal({k:"cause",by:"me",mid:P[3].id,iss:P[3].cat,t:"vote Yea on the next bill"})`, `chTick()`],
    ["favor you owe", `obMake(P[4],G.me,MY,"vote")`, `G.bills=[],obTick()`],
    ["pledge to a resident", `mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"hou",t:"act on housing",due:G.n.q+6})`, `G.bills=[],pledgesDue()`]]) {
    const r = J(game(), `(()=>{${make};const B=fvBook(),x=B.me.concat(B.them)[0],open=()=>{const B=fvBook();return B.me.length+B.them.length};G.n.q=x.q-1;${still};const before=open();G.n.q=x.q;${still};return{q:x.q,before,after:open()}})()`);
    assert.ok(Number.isInteger(r.q), name); assert.equal(r.before, 1, name + ": still open the quarter before"); assert.equal(r.after, 0, name + ": gone in the stated quarter");
  }
});
test("what presses comes first and opens the section; an empty ledger is not drawn", () => {
  const r = J(game(), `(()=>{const none=fvLedgerH();mkDeal({k:"favor",by:"them",mid:P[1].id,t:"x"});const calm=fvLedgerH();mkDeal({k:"favor",by:"them",mid:P[2].id,t:"y"});G.dl[1].q=G.n.q-14;const L=fvBook().them;
    const o=obMake(P[3],G.me,MY,"vote");obMake(P[5],G.me,MY,"vote");post("ask",{key:"z",mid:P[3].id,bill:MY.id,sub:"trade",ob:o.id,t:"t",body:"b",dl:2,opts:[{id:"yes",l:"y"}]});const M=fvBook().me;
    return{none,calm,open:fvLedgerH(),first:L[0].m.id===P[2].id,ask:M[0].m.id===P[3].id&&M[0].ask&&!M[1].ask}})()`);
  assert.equal(r.none, ""); assert.doesNotMatch(r.calm, /<details[^>]* open/); assert.match(r.open, /<details[^>]* open/); assert.equal(r.first, true); assert.equal(r.ask, true); assert.match(r.open, /Answer on your desk/);
});
test("a favor can be called in from the ledger, and the buttons lead to real places", () => {
  const r = J(game(), `(()=>{const m=P[2];mkDeal({k:"favor",by:"them",mid:m.id,t:"return the favor for your Yea on X"});const h=fvLedgerH(),id=fvMeet(m);G.met={};G.cap=4;const V0=V;V=(x,b,o)=>x===m?-.2:V0(x,b,o);talk(m.id,id);const opt=G.cv.opts.some(o=>o.id=="callfav");cvAct("callfav");
    return{btn:h.includes("talk("+m.id+","+MY.id+")"),opt,settled:fvBook(m.id).them.map(x=>x.k),vote:MY.cmt[m.id]}})()`);
  assert.equal(r.btn, true); assert.equal(r.opt, true); assert.deepEqual(r.settled, ["vote"], "the favor became a promised vote"); assert.equal(r.vote, 1);
});
test("drawing it changes nothing, and names are escaped", () => {
  const r = J(game(), `(()=>{const m=P[2];m.nm="A <b>B</b>";mkDeal({k:"favor",by:"them",mid:m.id,t:"return the favor for <img src=x>"});obMake(m,G.me,MY,"vote");const a=JSON.stringify(G),R0=R,h=fvLedgerH()+fvPersonH(m)+chBoxH(m);return{same:a===JSON.stringify(G)&&R0===R,h,box:chBoxH(m)}})()`);
  assert.equal(r.same, true); assert.ok(!/<img src=x|<b>B<\/b>/.test(r.h)); assert.match(r.box, /They owe you/); assert.match(r.box, /You owe them/);
});
