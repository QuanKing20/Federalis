"use strict";
// What the game says about a federal bill: the desk card describes the bill as passed, and its history uses national amounts and plain words.
const test = require("node:test"), assert = require("node:assert/strict"), { runtime, ROOT } = require("./lib/desktop-runtime.js");
const game = () => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:7,nm:"Dana Whitfield",start:"office",age:45,se:"comp"});G.intro=0;MN.on=0;
  globalThis.sp=()=>({t:"sp",k:"edu",d:150,o:1});globalThis.tx=()=>({t:"tax",k:"inc",d:.4,o:1});
  globalThis.hl=()=>({t:"sp",k:"hlt",d:90,o:1});globalThis.fed=()=>{const b=mkB("Schools Investment Act",[sp(),tx()],members("USH").find(m=>m.p==="D"),h0(),G.bid++);b.lvl="F";b.org=b.ch="USH";b.cm="edu";b.hist=b.hist||[];b.rc=[];b.pass={USH:1,USS:1};b.ver={USH:[sp(),tx()],USS:[tx()]};return b}`); return run; };
const J = (run, s) => JSON.parse(run(`JSON.stringify((()=>{${s}})())`));
test("the desk card describes the bill as passed, not as introduced", () => {
  const r = J(game(), `const b=fed();b.st="exec";b.fin=[tx()];const after=officeSignatureRow(b);delete b.fin;return{after,before:officeSignatureRow(b)}`);
  const does = h => h.match(/<\/b><p>(.*?)<\/p>/)[1]; // what signing it does; the line under it says what was lost on the way
  assert.match(does(r.before), /for education/); assert.equal(does(r.after), "Raise federal income tax by 0.4 points."); assert.match(r.after, /Changed on the way here\. As first filed: [^<]*for education/);
});
test("an amendment to a federal bill quotes the national amount", () => {
  const r = J(game(), `const b=fed(),f=x=>D(x,h0(),true);b.p.push(hl()) /* so striking the schools money does not leave only the tax */;const o=amendOpts(b,b.p).find(x=>x.kind==="strike"&&x.i===0);return{d:o.d,nat:f(sp()).slice(1),st:D(sp(),h0()).slice(1)}`);
  assert.notEqual(r.nat, r.st); assert.ok(r.d.includes(r.nat), r.d); assert.ok(!r.d.includes(r.st), r.d);
});
test("an amendment to a state bill still quotes the state's amount", () => {
  const r = J(game(), `const b=fed();b.lvl="S";b.p.push(hl());const o=amendOpts(b,b.p).find(x=>x.kind==="strike"&&x.i===0);return{d:o.d,st:D(sp(),h0()).slice(1)}`);
  assert.ok(r.d.includes(r.st), r.d);
});
test("a conference that drops a provision names it in words", () => {
  const r = J(game(), `const b=fed(),v=V;b.ver.USH.push(hl());b.ver.USS.push(hl());V=()=>-1;try{conference(b)}finally{V=v}return{t:b.hist.find(h=>h.ev==="conference").t,nat:D(sp(),h0(),true).slice(1)}`);
  assert.match(r.t, /dropped what only one chamber had passed: “/); assert.ok(r.t.includes(r.nat), r.t); assert.doesNotMatch(r.t, /\(sp\)/);
});
test("the close-vote notice tells the version before that chamber, in national amounts", () => {
  const r = J(game(), `const b=fed();b.ch="USH";b.st="calendar";b.p=[tx()];b.ver={USH:[sp()]};G.bills=[b];G.inbox=[];G.off=4;syncSeat();
    const v=V;V=m=>m.id%2?1:-1;b.lref=1;try{schedule("USH")}finally{V=v}const i=G.inbox.find(x=>x.k==="vote");return{ch:pch(),body:i&&i.body,nat:D(sp(),h0(),true)}`);
  assert.equal(r.ch, "USH"); assert.ok(r.body, "the notice was sent"); assert.ok(r.body.includes(r.nat), r.body); assert.doesNotMatch(r.body, /income tax/);
});
test("a case against a federal law quotes the national amount", () => {
  const r = J(game(), `const c=lv=>ctOpen({src:"law",lv,t:"Test Act",P:[sp()],refs:[],own:1,sp:0},null).provs[0].desc;return{f:c("F"),s:c("S"),nat:D(sp(),h0(),true),st:D(sp(),h0())}`);
  assert.equal(r.f, r.nat); assert.equal(r.s, r.st);
});
