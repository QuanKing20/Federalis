"use strict";
// A player's committee bill that is stalling gets a last-chance inbox notice with three quarters left, whatever stalls it.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
function run(extra) {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Stall QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  for (let i = 0; i < 2; i++) g.run("tick()");
  return JSON.parse(g.run(`JSON.stringify((()=>{const ch=pch();const C=G.cm[ch][0];const chair=who(C.chair);if(chair.P)return {skip:1};
   const b={id:7771,t:"Stall Act",sp:{id:0,p:G.me.p},ch,org:ch,st:"committee",cm:C.id,age:6,pass:{},ver:{},p:[],att:0};${extra}
   const n0=G.inbox.length;dyingNote(b,chair,C);const it=G.inbox.slice(n0).find(i=>i.bill==7771);return {txt:it&&it.body,t:it&&it.t,n:G.inbox.length-n0,dn:b.dn===G.n.q,again:(dyingNote(b,chair,C),G.inbox.filter(i=>i.bill==7771&&/will die/.test(i.t)).length)}})())`));
}
test("no hearing: names the chair, the countdown and the way out", () => {
  const r = run("b.hs=2;");
  assert.equal(r.n, 1);
  assert.equal(r.dn, true, "the bill records that it was warned");
  assert.match(r.t, /will die in committee/);
  assert.match(r.txt, /declined to schedule a hearing/);
  assert.match(r.txt, /dies in 3 quarters when the legislative session ends/);
});
test("hearing held but no markup says so", () => {
  const r = run("b.hn=1;");
  assert.match(r.txt, /held its hearing, but Chair .* has not called a markup/);
});
test("the notice is not posted twice", () => {
  const r = run("b.hs=1;");
  assert.equal(r.again, 1);
});

// Session clock: bills die when the Congress or session ends, not a fixed number of quarters after filing.
const SC = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
test("federal bills die at the end of the two-year Congress; the quarters left count down to it", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Session QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  const r = SC(g, `(()=>{const b={lvl:"F",qn:1,age:0,st:"committee"};const out=[];for(const q of [1,6,7,8]){G.n.q=q;out.push([sessLeft(b),sessEnded(b)])}return out})()`);
  assert.deepEqual(r, [[7, false], [2, false], [1, false], [8, true]]);
});
test("a state that does not carry bills over loses them each year; one that does keeps them two years", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Session QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  const run = (qn, qs) => SC(g, `(()=>{const out={};for(const st of ["OH","AZ","NJ","TX"]){G.home=st;const b={lvl:"S",qn:${qn}};out[st]=${JSON.stringify(qs)}.map(q=>{G.n.q=q;return sessEnded(b)?1:0})}return out})()`);
  const a = run(1, [3, 4, 7, 8]), b = run(5, [7, 8, 11, 12]);
  assert.deepEqual(a.OH, [0, 0, 0, 1], "Ohio carries bills over: filed in January 2027 it lives to the end of the two-year session");
  assert.deepEqual(a.AZ, [0, 1, 1, 1], "Arizona does not: they die at the end of the year");
  assert.deepEqual(a.NJ, [0, 1, 1, 1], "New Jersey's two-year session starts in an even year, so a bill filed in 2027 dies in January 2028");
  assert.deepEqual(a.TX, [0, 0, 0, 1], "Texas meets in odd years only");
  assert.deepEqual(b.NJ, [0, 0, 0, 1], "filed in 2028, a New Jersey bill lives to January 2030");
  assert.deepEqual(b.OH, [0, 1, 1, 1], "filed in 2028, an Ohio bill dies with the Congress in January 2029");
});

test("a bill with no filing quarter (older save) keeps the nine-quarter rule", () => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Session QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  const r = SC(g, `(()=>{const b={lvl:"F",age:6};return [sessEnded(b),sessLeft(b)]})()`);
  assert.deepEqual(r, [false, 3]);
});

const SESS = hn => {
  const g = load();
  g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Session QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  return SC(g, `(()=>{const ch=pch(),src=G.bills.find(x=>x.p&&x.p.length&&x.lvl=="S");const b=mkB("Unheard Act",JSON.parse(JSON.stringify(src.p)),{id:members(ch).find(m=>!m.P&&m.id).id,p:"D"},h0(),G.bid++);fileBill(b,ch,false);
    G.home="OH";b.lvl="S";b.qn=G.n.q;b.hn=${hn};b.hd=0;
    // two Januaries later, with nothing moving since
    for(const x of G.bills)if(x!==b)x.st="dead";G.n.q+=9;b.lm=G.n.q-3;procTick();return {st:b.st,why:b.why||""}})()`);
};
test("the session clock kills a bill that never had a hearing", () => {
  const r = SESS(0);
  assert.equal(r.st, "dead");
  assert.match(r.why, /session ended before the bill became law: it was in the .* Committee of the .* without a hearing/);
});
test("a bill that had its hearing dies with a two-year legislature too", () => {
  const r = SESS(1); assert.equal(r.st, "dead"); assert.match(r.why, /ended before the bill became law/); assert.doesNotMatch(r.why, /without a hearing/);
});
// The notice used to be written before the committee acted, so the quarter a hearing was held it still said none had been scheduled.
test("no 'has not scheduled a hearing' notice while a hearing is set, or in the quarter it is held", () => {
  const start = () => { const g = load(); g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Heard QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}'); return g; };
  const go = extra => SC(start(), `(()=>{const ch=pch(),C=G.cm[ch].find(c=>!who(c.chair).P),chair=who(C.chair),b=mkB("Heard Act",parse("Spend $5 million on police.",h0(),false).P,{id:0,p:G.me.p},h0(),G.bid++);
    fileBill(b,ch,false);b.cm=C.id;b.age=6;b.att=.6;b.hfv=chair.id;${extra};for(const x of G.bills)if(x!==b)x.st="dead";const n=()=>G.inbox.filter(i=>i.key=="cx"+b.id).length;
    G.n.q++;procTick();return{hn:b.hn||0,hd:b.hd||0,q:G.n.q,st:b.st,n:n(),why:(G.inbox.find(i=>i.key=="cx"+b.id)||{}).body||""}})()`);
  const held = go("b.hd=G.n.q+1"), set = go(""), none = go("delete b.hfv;chair.ideo=b.i>0?-9:9;b.hs=3;chairOK(chair,b,0)&&(()=>{throw Error('chair must refuse')})()");
  assert.equal(held.hn, 1, "the hearing was held"); assert.equal(held.n, 0, "no notice that quarter: " + held.why);
  assert.ok(set.hd > set.q, "a hearing was set"); assert.equal(set.n, 0, "no notice when one was just set: " + set.why);
  assert.equal(none.n, 1, "a bill the chair refuses is still warned about"); assert.match(none.why, /declined to schedule a hearing/);
});
// The number of quarters a player is told is the number they get, in two-year and one-year sessions.
test("the quarters left agree with the quarter the clock kills the bill, whenever it was filed and last moved", () => {
  const g = load(); g.run('newGame({st:"OH",pt:"D",sd:21,nm:"Left QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  const r = SC(g, `(()=>{const bad=[];let n=0;for(const st of ["OH","FL","NJ"]){G.home=st;for(let qn=1;qn<=9;qn++)for(let lm=qn;lm<=qn+9;lm++)for(let q=lm;q<=lm+3;q++){const b={lvl:"S",qn,lm};
    G.n.q=q;if(sessEnded(b))continue;const left=sessLeft(b);let d=q;while(!sessEnded(b))G.n.q=++d;n++;if(d-q!==left)bad.push([st,qn,lm,q,left,d-q])}}return{n,bad:bad.slice(0,3)}})()`);
  assert.ok(r.n > 300); assert.deepEqual(r.bad, []);
});
