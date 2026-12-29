"use strict";
// A bill's history says who vetoed it and how it became law in plain words: new lines are written that way, and lines saved by older careers are shown that way without changing the save.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function setup() { const g = load(); g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Word QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}'); g.run("tick()"); return g; }
// one bill put on the governor's desk by the test and decided by the shipped step; the override vote is fixed to one result
const decide = (mine, ovr) => `(()=>{const c=pch(),src=G.bills.find(x=>x.p&&x.p.length&&x.lvl=="S"),b=mkB("Word Act",JSON.parse(JSON.stringify(src.p)),{id:members(c).find(m=>!m.P&&m.id).id,p:"D"},h0(),G.bid++);fileBill(b,c,false);
  b.fin=JSON.parse(JSON.stringify(b.p));b.st="exec";b.ver[c]=b.fin;G.bills.push(b);b.rc=chs(false).map(ch=>{const n=members(ch).length;return{q:dt(),ch,kind:"passage",y:Math.ceil(n*.55),n:Math.floor(n*.45),p:0,nv:0}});
  chamberVote=(b,ch)=>{const M=members(ch),y=${ovr}?M.length:0;return{y,n:M.length-y,p:0,nv:0,M}};if(${mine}){G.off=1;G.act["x"+b.id]=0}else{G.gov.p="R";G.gov.ideo=bv(b,b.fin).i+3;G.dl=[]}execStep(b);return{h:b.hist.map(e=>[e.ev,e.t]),shown:histH(b),gov:G.gov.nm,p:G.gov.p,st:b.st}})()`;
test("your own veto reads “You vetoed the bill.”, and a bill passed over it was not signed", () => {
  const g = setup(); const r = J(g, decide(true, true)); assert.equal(r.st, "law");
  assert.deepEqual(r.h.filter(e => e[0] === "veto").map(e => e[1]), ["You vetoed the bill."]);
  assert.deepEqual(r.h.filter(e => e[0] === "law").map(e => e[1]), ["Became law over the Governor’s veto."]);
  assert.doesNotMatch(r.shown, /ideology gap|Governor you|Signed into law/);
});
test("another executive's veto names them, with no figure from inside the model", () => {
  const g = setup(), r = J(g, decide(false, false)); assert.equal(r.st, "dead");
  assert.deepEqual(r.h.filter(e => e[0] === "veto").map(e => e[1]), [`Governor ${r.gov} (${r.p}) vetoed the bill.`]);
});
test("lines saved by an older career are shown in the new words and stay as saved", () => {
  const g = setup();
  const old = ["President you (D) vetoed the bill (ideology gap 0.65).", "Governor Maya Ramirez (R) vetoed the bill (ideology gap 1.36).", "Signed into law by the President (veto overridden).", "Signed into law by the Governor."];
  const now = ["You vetoed the bill.", "Governor Maya Ramirez (R) vetoed the bill.", "Became law over the President’s veto.", "Signed into law by the Governor."];
  assert.deepEqual(J(g, `${JSON.stringify(old)}.map(histT)`), now); assert.deepEqual(J(g, `${JSON.stringify(now)}.map(histT)`), now, "new lines pass through unchanged");
  const r = J(g, `(()=>{const b={...G.bills[0],hist:${JSON.stringify(old)}.map(t=>({q:"Q1 2027",ch:"SH",ev:"x",t}))},was=JSON.stringify(b);return{h:histH(b),same:was===JSON.stringify(b)}})()`);
  assert.ok(r.same); for (const t of now) assert.ok(r.h.includes(t), t); assert.doesNotMatch(r.h, /ideology gap|President you|veto overridden/);
  assert.equal(g.run(`histT("My Act: President you (R) vetoed the bill (ideology gap 0.65).")`), "My Act: You vetoed the bill.", "a line that starts with the bill's title");
});
