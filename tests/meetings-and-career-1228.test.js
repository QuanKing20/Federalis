"use strict";
// Review of PR 1097 (2026-12-28): somebody met three times was still "has not dealt with you", and one obstruction filled a career with the same line.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
const game = () => { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:21,nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;G.inbox=[];`); return g; };
test("a person the player has met is never called a stranger, on any screen that says where they stand", () => {
  const r = J(game(), `(()=>{const b=mkB("Big Care Act",[{t:"sp",k:"hlt",d:3}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);const M=members(pch()).filter(m=>!m.P&&!(m.mem||[]).length&&Math.abs(m.rel)<5&&V(m,bv(b,b.p))<-.1),m=M[0],S=()=>[relLbl(m),relSent(m)],out=[S()];
    for(let i=0;i<3;i++){b.st="committee";b.age=0;G.cap=5;G.met={};G.cv=null;talk(m.id,b.id);G.cv=null;out.push(S());G.n.q++}
    const pro=proH(m).replace(/<[^>]*>/g," ");const same=relLbl(M[1]);m.out={q:G.n.q,how:"retired"};const gone=proStandH(m,[]);return{out,pro,same,gone,mem:(m.mem||[]).length}})()`);
  assert.equal(r.mem, 0, "the case the reviewer saw: three talks that settled nothing leave no memory");
  assert.deepEqual(r.out, [["has not dealt with you", "has not dealt with you"], ["has met you once", "has met you once"], ["has met you twice", "has met you twice"], ["has met you 3 times", "has met you 3 times"]]);
  assert.match(r.pro, /has met you 3 times/); assert.doesNotMatch(r.pro, /not dealt with/); assert.match(r.gone, / met you 3 times</); assert.doesNotMatch(r.gone, /<h3>[^<]*has met/);
  assert.equal(r.same, "has not dealt with you", "somebody never met is still a stranger");
});
test("a chair who refuses the same bill every quarter leaves one line in a career, and careers saved with six show one", () => {
  const r = J(game(), `(()=>{const M=members("SH"),sp=M.find(m=>!m.P);M.forEach(m=>{if(!m.P){m.p="D";m.ideo=-.6;m.loy=.9;m.mem=[];m.car=[]}});
    const b=mkB("Family Assistance Act",[{t:"sp",k:"wel",d:60},{t:"tax",k:"inc",d:.6}],{id:sp.id,p:"D"},h0(),G.bid++);fileBill(b,"SH",false);const chair=who(cmte("SH",b.cm).chair);chair.p="D";chair.ideo=1;chair.loy=1;chair.rel=-20;G.ld.SH.maj="D";G.ld.SH.lead=chair.id;b.hs=1;
    let n=0;for(let i=0;i<6;i++){b.st="committee";b.age=1;b.hd=0;b.lref=0;const h=b.hs;stepCommittee(b);if(b.hs>h)n++;G.n.q++}
    const c=M.map(m=>(m.car||[]).filter(e=>/held up “/.test(e.t)).length),m=M.find(x=>!x.P);m.car=Array.from({length:6},(_,i)=>({q:i,t:"Chair Jordan Murphy held up “Rail Act”, which most of our side supported"})).concat([{q:7,t:"Lost the race for governor"},{q:8,t:"Lost the race for governor"}]);
    const L=careerOf(m).map(x=>x[1]);return{n,max:Math.max(...c),any:c.filter(x=>x).length,shown:L.filter(t=>/Jordan Murphy/.test(t)).length,lost:L.filter(t=>/Lost the race/.test(t)).length}})()`);
  assert.ok(r.n >= 3, "the chair refused again and again: " + r.n); assert.ok(r.any > 0); assert.equal(r.max, 1);
  assert.equal(r.shown, 1); assert.equal(r.lost, 2, "two real events with the same words both stay");
});
test("the line under a letter is a sentence with a name, and a first meeting has none", () => {
  const { runtime, ROOT } = require("./lib/desktop-runtime.js"), run = runtime(ROOT, require("../tools/casting/flags.js"));
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:4,nm:"Dana Whitfield",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0`);
  const r = JSON.parse(run(`JSON.stringify((()=>{const m=members("SH").find(x=>!x.P&&!(x.mem||[]).length&&!(G.metn||{})[x.id]&&Math.abs(x.rel)<4);m.nm="Beth O<b>";const t=(rel,rv)=>{m.rel=rel;m.rv=rv;return relLine(m,"")};
    const it={id:"z",key:"z",kind:"ask",mid:m.id,st:"open",q:G.n.q,body:"Good morning.",t:"Beth stops by",opts:[]};return{first:t(0,0),role:relLine(m,"labor organizer"),friend:t(20,0),rival:t(0,1),foe:t(-60,1)}})())`));
  assert.deepEqual(r, { first: "", role: '<small class="m">Beth O&lt;b&gt;: labor organizer</small>', friend: '<small class="m">Beth O&lt;b&gt; is friendly toward you.</small>', rival: '<small class="m">Beth O&lt;b&gt; is your rival.</small>', foe: '<small class="m">Beth O&lt;b&gt; is hostile to you and is your rival.</small>' });
  const fs = require("node:fs"), path = require("node:path"); for (const f of ["screens.js", "exgov.js"]) assert.ok(fs.readFileSync(path.join(ROOT, "src", f), "utf8").match(/relLine\(m, ?/), f + " uses it on the desk");
});
