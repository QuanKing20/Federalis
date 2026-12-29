"use strict";
// Nobody greets the player in words somebody else has used, a job story is told once in a career, and a fighter does not win every fight the same way (docs/research/npc-character.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const start = (sd = 14) => { const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame({st:"PA",pt:"D",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.inbox=[]`); return run };

test("forty first meetings begin forty ways, and looking at a person uses nothing up", () => {
  const r = J(start(), `(()=>{const M=members("SH").filter(m=>!m.P&&!m.mt&&!chDeals(m)&&Math.abs(m.rel)<3),n={},P=M.filter(m=>(n[chType(m)]=(n[chType(m)]||0)+1)<=8).slice(0,40);P.forEach(m=>{m.rel=0});const b=mkB("Clinic Act",[{t:"sp",k:"hlt",d:3}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,"SH",false);
    P.forEach(m=>{m.rel=0;m.mem=[]});const g=JSON.stringify(G);P.forEach(m=>{chOpen(m);proH(m)});const pure=g===JSON.stringify(G);const out=[];for(const m of P){G.cap=9;G.met={};G.cv=null;const want=chOpen(m);talk(m.id,b.id);out.push([want,G.cv.lines[0]])}G.cv=null;return{n:P.length,pure,out,json:JSON.stringify(G.vx).length}})()`);
  assert.equal(r.n, 40); assert.ok(r.pure); for (const [w, l] of r.out) assert.ok(l.includes(w), l); assert.equal(new Set(r.out.map(x => x[0])).size, 40);
});
test("when a kind has said everything, the next person gives their own name and cause", () => {
  const r = J(start(), `(()=>{const m=members("SH").find(x=>!x.P);const T=chType(m);for(let i=0;i<vxPool(m,"new").length;i++)vxSpent("new",T+i);return{t:vxNew(m).t,nm:m.nm,c:CATS[m.cat]}})()`);
  assert.ok(r.t.includes(r.nm) && r.t.includes(r.c), r.t);
});
test("the visitors of the first two years each arrive, speak and tell their job in their own way", () => {
  for (const sd of [14, 21]) {
    const r = J(start(sd), `(()=>{const out=[];members("SH").forEach(m=>{if(!m.P)m.job=m.id%2?"attorney":"pharmacist"});for(let i=0;i<9;i++){const was=G.inbox.length;dlHello();for(const it of G.inbox)if(it.sub=="hello"&&it.st=="open"){const[a,b]=[it.mid,it.m2].map(i=>it.body.indexOf(who(i).nm+" ("));out.push([it.body.slice(a,b),it.mid],[it.body.slice(b),it.m2]);it.st="done"}G.n.q++}return out.map(([b,id])=>{const m=who(id);return b.replace(m.nm,"X")})})()`);
    assert.ok(r.length >= 5, "visitors: " + r.length); const arrive = r.map(b => /\) (.+?) “/.exec(b)[1]), said = r.map(b => /“(.+?)”/.exec(b)[1]);
    assert.equal(new Set(arrive).size, r.length, arrive.join("|")); assert.equal(new Set(said).size, r.length); assert.equal(r.filter(b => /before politics/.test(b)).length, 2, "two jobs in the chamber: two stories");
  }
});
test("a fighter wins the player an open mind in a different way each time", () => {
  const r = J(start(), `(()=>{const M=members("SH").filter(m=>!m.P),f=M[0];f.chr="fighter";const out=[];for(let i=0;i<6;i++){const b=mkB("Act "+i,[{t:"sp",k:"hlt",d:3}],{id:0,p:G.me.p},h0(),G.bid++);G.bills=[];fileBill(b,"SH",false);b.st="committee";b.cmt={[M[i+1].id]:-1};G.inbox=[];if(!dlAlly(f))return i;const it=G.inbox.find(x=>x.key&&x.key.startsWith("al"));out.push([it.t,it.body.split(" "+f.nm+": “")[0].split(M[i+1].nm).join("X").replace(b.t,"B"),b.cmt[M[i+1].id]==null]);G.n.q++}return out})()`);
  assert.equal(r.length, 6); assert.equal(new Set(r.map(x => x[1])).size, 6, JSON.stringify(r)); assert.ok(new Set(r.map(x => x[0])).size >= 3); assert.ok(r.every(x => x[2]), "the promise to oppose is gone each time"); assert.ok(!r.flat().some(t => /%/.test(t)));
});
test("a visitor at the player's door does not talk like the host, and an old friend does not reminisce about a courtesy call", () => {
  const r = J(start(), `(()=>{const L=Object.values(VXHI).flat(),m=members("SH").find(x=>!x.P);m.mem=[];remember(m,"ally",4,"you called to stay in touch",0);remember(m,"mentor",6,"agreed to mentor you",0);const both=gbLines(m);m.mem=m.mem.filter(e=>/stay in touch/.test(e.t));return{L,dup:L.filter(t=>Object.keys(CHT).some(k=>k!=="climber"&&[...CHV_[k].new,...VXNEW[k]].includes(t))),both,only:gbLines(m)}})()`);
  assert.equal(new Set(r.L).size, 14); assert.deepEqual(r.dup, []); assert.ok(!r.L.some(t => /come in|sit|chair|door’s open|my door/i.test(t)), "said by the visitor");
  assert.match(r.both, /mentor/); assert.doesNotMatch(r.both, /stay in touch/); assert.match(r.only, /stay in touch/);
});
