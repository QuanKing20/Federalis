"use strict";
// The comeback card says how many signatures a schedule slot brings in; it must be the number the player then gets, whatever changed after the card was written.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
const said = run => run(`(()=>{const i=G.inbox.find(i=>i.k=="run"&&i.st=="open"&&/brings in about/.test(i.body));return i?JSON.stringify([i.id,+i.body.match(/brings in about (\\d+)/)[1]]):""})()`);
test("the comeback card's number is the number of signatures the player gets", () => {
  let seen = 0;
  for (let sd = 26; sd < 40; sd++) {
    const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:${sd},nm:"Nora",start:"office",age:44,se:"comp"});G.intro=0;MN.on=0;G.off=-1;G.run="none";syncSeat()`);
    for (let q = 0; q < 14; q++) { run("tick(1);G.en=null;G.mm=[]"); const c = said(run); if (!c) continue; seen++; const [id, n] = JSON.parse(c);
      assert.equal(+run(`(()=>{const a=structuredClone(G),h=petHave("seat");inboxAct(${id},"pet");const n=petHave("seat")-h;G=a;return n})()`), n, `seed ${sd}, quarter ${q}`); } }
  assert.ok(seen >= 10, "cards seen: " + seen);
});
test("work that makes the player better known brings an open comeback card up to date", () => {
  let done = 0;
  for (let sd = 26; sd < 60 && done < 3; sd++) {
    const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:${sd},nm:"Nora",start:"office",age:44,se:"comp"});G.intro=0;MN.on=0;G.off=-1;G.run="none";syncSeat()`);
    for (let q = 0; q < 12 && done < 3; q++) { run("tick(1);G.en=null;G.mm=[]"); if (!said(run)) continue;
      const r = run(`(()=>{const s=sxOpen().find(x=>x.k=="out");if(!s)return 0;const a=sxAskOf(s),o=a&&a.opts.find(o=>o.id=="paper"&&!o.lock)||a&&a.opts.find(o=>o.id=="door"&&!o.lock);if(!o||!s.pend)return 0;const n=G.me.nid;sxDo(s.id,o.id);return G.me.nid>n+1?1:0})()`); if (!r) continue;
      const c = said(run); if (!c) continue; done++; const [id, n] = JSON.parse(c);
      assert.equal(+run(`(()=>{G.cap=2;const h=petHave("seat");inboxAct(${id},"pet");return petHave("seat")-h})()`), n, `seed ${sd}`); } }
  assert.ok(done >= 1, "a card was open while the player worked: " + done);
});
