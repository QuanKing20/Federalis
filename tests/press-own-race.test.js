"use strict";
// A race the player lost: no paper cuts the report off or says "you", the winner is named, and both candidates are in the drawing.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
const start = (st, pt, sd) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt, sd, nm: "Dana Whitfield", start: "office", age: 45, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`); return run; };
const read = run => JSON.parse(run(`(()=>{const x=G.news.find(x=>/^You (win|lose) the/.test(x.h));if(!x)return "null";PDD.clear();return JSON.stringify({h:x.h,b:x.b,p:PDO.map(o=>framed(x,o)),g:(pdShareG(x)||[""])[0]})})()`));
const check = r => { const o = r.b.match(/([A-Z][\w’'-]+ [A-Z][\w’'-]+) \(/)[1]; assert.match(r.g, /Dana Whitfield [\d.]+%/); assert.ok(r.g.includes(o), o); for (const f of r.p) { assert.ok(f.b.includes(o), f.b); assert.doesNotMatch(f.h + " " + f.b, /undefined|NaN|\b[Yy]ou\b|[Tt]he opponent|U\.S\.$/); } };
test("a real loss and a real win from played careers", () => {
  const seen = new Set(); for (const [st, pt, sd] of [["PA", "R", 7], ["GA", "D", 13], ["GA", "D", 14], ["GA", "D", 15], ["GA", "D", 16], ["GA", "R", 17], ["PA", "D", 18], ["OH", "R", 14], ["MI", "D", 11], ["GA", "D", 17], ["GA", "D", 9]]) { if (seen.size === 2) break; /* who wins depends on the career */ const run = start(st, pt, sd); let r = null; for (let i = 0; i < 12 && !r; i++) { run(`if(!G.camp||G.camp.dead)setRun("seat");G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)`); r = read(run); } assert.ok(r, st); check(r); seen.add(r.h.split(" ")[1]); }
  assert.deepEqual([...seen].sort(), ["lose", "win"]);
});
test("a lost U.S. Senate race is told in full, and a ranked-choice winner is not given the rival's share", () => {
  const run = start("OH", "D", 5); const put = (h, b) => { run(`news(${JSON.stringify(h)},${JSON.stringify(b)})`); const r = read(run); check(r); return r; };
  put("You lose the U.S. Senate race", "Bob Roe (R) won the U.S. Senate race with 52.0% of the vote, ahead of you at 48.0%. National tide cost you the race, even with incumbency on your side.");
  assert.doesNotMatch(put("You win the U.S. Senate race", "You won the U.S. Senate race on ranked-choice transfers. Bob Roe (R) led the first count with 44.0% but fell short of a majority, and once the last-place candidate's ballots were redistributed, you finished ahead. First-round results: Bob Roe (R) 44.0%, you 41.0% and Cy Poe (independent) 15.0%.").p[0].h, /44/);
});
