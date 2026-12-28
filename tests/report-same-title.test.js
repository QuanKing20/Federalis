"use strict";
// A bill that is pulled and filed again under the same name: the quarter report tells each piece of news once, under the bill it happened to.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
const game = () => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"office",age:45,se:"comp"});G.intro=0;MN.on=0;
  globalThis.put=()=>{const b=mkB("Better Schools Act",parse("Grant $10 million to schools over 3 years.",h0()).P,G.me,h0(),G.bid++);fileBill(b,"SH");return b};globalThis.own=s0=>qrOwn(s0,qrSnap()).L`); return run; };
const J = (run, s) => JSON.parse(run(`JSON.stringify((()=>{${s}})())`));
test("news of the new bill is not told again under the pulled one", () => {
  const r = J(game(), `const a=put();withdraw(a.id);const s0=qrSnap(),b=put();log(b,"SH","hearing","The committee heard the bill.");const L=own(s0);return{L,a:a.id,b:b.id,done:G.done.some(x=>x.id===a.id)}`);
  assert.ok(r.done, "the pulled bill is kept"); assert.notEqual(r.a, r.b); assert.equal(r.L.length, 1, JSON.stringify(r.L)); assert.equal(r.L[0].bid, r.b); assert.match(r.L[0].x, /heard the bill/);
});
test("pulled and filed again in one quarter: two lines, each with its own news", () => {
  const r = J(game(), `const s0=qrSnap(),a=put();withdraw(a.id);const b=put();log(b,"SH","hearing","The committee heard the bill.");return{L:own(s0),b:b.id}`);
  assert.equal(r.L.length, 2); const now = r.L.find(x => x.bid === r.b), old = r.L.find(x => x !== now); assert.equal(now.x, "The committee heard the bill."); assert.equal(old.k, "dead"); assert.match(old.x, /withdrew/); assert.doesNotMatch(old.x, /heard/);
});
test("a career saved before lines carried the bill's id still tells the news once", () => {
  const r = J(game(), `const a=put();withdraw(a.id);const s0=qrSnap(),b=put();log(b,"SH","hearing","The committee heard the bill.");for(const e of G.dig)delete e.bid;return{L:own(s0),b:b.id}`);
  assert.equal(r.L.length, 1); assert.equal(r.L[0].bid, r.b);
});
