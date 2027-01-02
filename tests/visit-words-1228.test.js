"use strict";
// A visit, a round of calls and a talk with a mentor used to say nothing: 106 of them in one ten-year career. Now the person says something the game has on record (docs/research/npc-character.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const start = (sd = 14) => { const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame({st:"PA",pt:"D",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.inbox=[]`); return run };

test("a visit says the weightiest story first, then their bill, what they want and their cause, and never the same thing twice in four years", () => {
  const r = J(start(), `(()=>{const m=members("SH").find(x=>!x.P&&x.id!=G.ld.SH.lead);m.mem=[];m.tl=[];m.obj={k:"chair",com:"edu",t:""};m.cat="hou";
    remember(m,"help",3,"you backed their school bill",0);remember(m,"help",9,"you campaigned at their side",0);remember(m,"ally",9.5,"you called to stay in touch",0);
    const b=mkB("Bridge Repair Act",[{t:"sp",k:"inf",d:3}],{id:m.id,p:m.p},h0(),G.bid++);b.st="committee";b.ch=b.org="SH";G.bills=[b];const out=[];for(let i=0;i<11;i++){out.push(vxVisit(m));G.n.q++}return out})()`);
  assert.match(r[0], /you campaigned at my side/i); assert.match(r[1], /school bill/); assert.match(r[2], /Bridge Repair Act/); assert.match(r[2], /in committee/); assert.match(r[3], /Education/); assert.ok(r.slice(4, 6).some(t => /housing/i.test(t)), r.join("\n"));
  assert.equal(r[r.length - 1], "", "nothing left to say: nothing is made up"); const said = r.filter(Boolean); assert.equal(new Set(said).size, said.length); assert.ok(!r.some(t => /stay in touch|%/.test(t)), r.join("\n"));
});
test("visits, calls and mentor talks quote the person, and change nothing but the words", () => {
  const go = quiet => { const run = start(); if (quiet) run(`vxVisit=()=>""`); return J(run, `(()=>{const M=members("SH").filter(m=>!m.P&&m.p==G.me.p).slice(0,5),out=[];M.forEach(m=>remember(m,"help",12,"you helped them in a hard week",0));
    G.cap=9;wrReach(M[0].id);out.push([M[0].nm,msg]);wrRound();out.push(["",msg]);const A=wrS();A.mt={id:M[4].id,q:0,n:0,mq:-9,in:[]};for(let i=0;i<14;i++){G.n.q++;G.cap=9;mtMeet();out.push([M[4].nm,msg])}
    return{out,cap:G.cap,rel:members("SH").map(m=>[m.id,m.P?0:relOf(m),(m.mem||[]).length])}})()`) };
  const a = go(false), b = go(true);
  assert.match(a.out[0][1], /^You spent an hour with .+“.+”$/); assert.equal((a.out[1][1].match(/“/g) || []).length, 3, a.out[1][1]);
  const mentor = a.out.slice(2).map(x => /“(.+?)”/.exec(x[1])?.[1]); assert.ok(mentor.filter(Boolean).length >= 10, "most meetings have something to say"); assert.equal(new Set(mentor.filter(Boolean)).size, mentor.filter(Boolean).length, "and never the same thing");
  assert.deepEqual([a.cap, a.rel], [b.cap, b.rel]);
});
test("every line can be said by everyone it is written for, and people who weigh their words do not clip them", () => {
  const r = J(start(), `(()=>{const m=members("SH").find(x=>!x.P),bad=[],clip=[];for(const T of Object.keys(CHT)){for(const k of ["bill","cause","higher","chair","policy","safe"])if(!(VXVISIT[T][k]||[]).length>0)bad.push(T+k);if(VXMENTOR[T].length<4||VXTIP2[T].length<2)bad.push(T);if(T=="keeper")for(const L of [...Object.values(VXVISIT[T]),VXMENTOR[T],VXTIP2[T]])for(const t of L)if(/n’t|I’|’ll|’re/.test(t))clip.push(t)}
    m.chr="climber";m.tip=0;const long=toastH("x".repeat(600)).length;return{bad,clip,long}})()`);
  assert.deepEqual(r.bad, []); assert.deepEqual(r.clip, []); assert.ok(r.long > 600, "three people on the phone fit on the note");
});
test("a sentence about somebody's own life is said by one person in a career", () => {
  const r = J(start(), `(()=>{const L=new Map(),two=[],V=new Map(),soon=[],frames=Object.values(VXVIEW).flat();let n=0,quiet=0;const own=new Set(Object.values(VXVISIT).flatMap(B=>Object.entries(B).filter(([k])=>k!=="bill").flatMap(([,v])=>v))),shape=t=>[...own].find(o=>{const p=o.split(/%[cCm]/);return p.length>1?p.every(x=>t.includes(x)):t===o});
    const M=members("SH").filter(m=>!m.P).slice(0,20);/* ten years at the pace of the replayed career: four people a quarter, twenty people in turn */for(let k=0;k<40;k++){for(let v=0;v<4;v++){const m=M[(k*4+v)%M.length],t=vxVisit(m);n++;if(!t){quiet++;continue}const f=frames.find(o=>o.split(/%[ap]/).every(x=>t.includes(x)));if(f){if(V.has(f)&&G.n.q-V.get(f)<=8)soon.push(f);V.set(f,G.n.q)}const s=shape(t);if(s){if(L.has(s)&&L.get(s)!==m.id)two.push(s);L.set(s,m.id)}}G.n.q++}return{two,n,quiet,own:L.size,soon}})()`);
  assert.deepEqual(r.two, []); assert.deepEqual(r.soon, [], "the same way of stating a view within two years"); assert.ok(r.own > 30, "own sentences used: " + r.own); assert.ok(r.quiet < r.n * .2, `quiet visits: ${r.quiet} of ${r.n}`);
});

// "My price on public spending starts at expand programs that work." (found in review, 2026-12-28): the screen label was dropped into a spoken sentence.
test("a view is said as a sentence, on every subject and at every strength, in visits and about a bill", () => {
  const r = J(start(), `(()=>{const said=[],bad=[],before=JSON.stringify(G);for(let a=0;a<POLN;a++)for(let v=-2;v<=2;v++){const p=stSay(a,v);if(!/^we should [a-z]/.test(p)||/[.;:]$/.test(p))bad.push(p);said.push(p)}
    for(const T of Object.keys(VXVIEW))for(const f of VXVIEW[T]){if(!/(: |\\b(?:say|think|told them|tell them|agree that|On %a,) )%p/.test(f)||(f.match(/%p/g)||[]).length!==1||!f.includes("%a"))bad.push(f)}
    const M=members("SH").filter(m=>!m.P),kinds={};for(const m of M)for(let a=0;a<POLN;a++){const p=posOf(m)[a];if(Math.abs(p)<.8)continue;for(const mine of [true,false]){const t=chStand(m,stArea(a),stSay(a,p),mine,a);kinds[chType(m)]=1;if(!/(: |think )we should [a-z]/.test(t)||/(is|in|expect|at|for this:) we should/.test(t))bad.push(t)}}
    return{bad:[...new Set(bad)].slice(0,8),kinds:Object.keys(kinds).length,all:new Set(said).size,n:POLN*5,pure:before===JSON.stringify(G)}})()`);
  assert.deepEqual(r.bad, []); assert.equal(r.kinds, 7); assert.equal(r.all, r.n, "every stance has words of its own"); assert.equal(r.pure, true);
});
