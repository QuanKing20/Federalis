"use strict";
// Review notes on the voices (2026-12-28): a refusal keeps its reason in new words, a broken promise comes back when it matters, and a visit about a dead bill says so.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
function game(sd = 21) {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;G.inbox=[];
   globalThis.mb=(t="Big Care Act",P0=[{t:"sp",k:"hlt",d:3}])=>{const b=mkB(t,P0,{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);return b};globalThis.M0=members(pch()).filter(m=>!m.P);
   globalThis.meet=(m,b)=>{b.st="committee";b.age=0;G.cap=9;G.met={};G.cv=null;msg="";talk(m.id,b.id);return G.cv?G.cv.lines.slice(1).join(" "):msg};`); return g;
}
test("eight visits about one bill: every refusal is worded differently from the last, gives the same reason, and shows that they were asked before", () => {
  const r = J(game(), `(()=>{const b=mb(),out=[],seen={};for(const m of M0){const k=chType(m),o=objOf(m,b,b.p);if(V(m,bv(b,b.p))>-.1||seen[k+o.key]||out.length>=16)continue;seen[k+o.key]=1;out.push({m,k,key:o.key,cat:CATS[m.cat],L:[]})}for(let q=0;q<8;q++){for(const x of out)x.L.push(meet(x.m,b));G.n.q++}return out.map(x=>({k:x.k,key:x.key,cat:x.cat,L:x.L}))})()`);
  assert.ok(r.length >= 8, r.length); assert.ok(new Set(r.map(x => x.k)).size >= 5);
  const strip = t => t.replace(/^[^“]*“/, ""), RE = { fiscal: /paid for|money|has to pay/, sponsor: /holding together|one piece|being run|steering/, issue: null, ideo: /further than|too much|more in it|too little|too small|wanted more|stops well short/, beliefs: /further than|too much|more in it|too little|too small|wanted more|stops well short/ };
  for (const x of r) {
    const L = x.L.map(strip); assert.equal(new Set(L).size, 8, `${x.k} ${x.key}: ${L.join("\n")}`);
    const re = x.key === "issue" ? new RegExp(x.cat) : RE[x.key]; if (re) L.slice(1).forEach((t, i) => assert.match(t.replace(/ is not /g, " isn’t "), re, `${x.k} ${x.key} visit ${i + 2}`));
    const AGAIN = /ask|again|before|last time|times|back|since|still|same|then|had this|talked|told|said|persistent|hope|patient|new|stubborn|good company|had changed|what I’m going to say|meetings about one bill|already|different answer|different bill/i; L.slice(1).forEach(t => assert.match(t, AGAIN));
  }
});
test("whatever the reason is, no kind says the same thing twice in twenty visits, whether they lean against or toward it", () => {
  const r = J(game(), `(()=>{const b=mb(),m=M0[0],out=[];for(const k of Object.keys(CHT))for(const key of ["fiscal","split","sponsor","issue","ideo","beliefs","faction","caucus","word","other"]){m.chr=k;out.push([k,key,Array.from({length:20},(_,i)=>vxStill(m,b,{key},false,i+1,false)),Array.from({length:4},(_,i)=>vxStill(m,b,{key},true,i+1,true))])}return out})()`);
  assert.equal(r.length, 70); for (const [k, key, no, back] of r) { assert.equal(new Set(no).size, 20, `${k} ${key}`); assert.ok(new Set(back).size === 4, `${k} ${key} leaning`); [...no, ...back].forEach(t => assert.doesNotMatch(t, /%|undefined|—/)); if (k === "keeper") no.forEach(t => assert.doesNotMatch(t, /[a-z]’(s|t|re|ll|ve|d|m)\b/)); }
});
test("every kind has its own words for being asked again, and a bill they now lean toward is not answered with a no", () => {
  const r = J(game(), `Object.keys(CHT).map(k=>[k,VXSTILL[k].no,VXSTILL[k].back,VXBROKE.ask[k],VXBROKE.give[k]])`), all = r.flatMap(x => x.slice(1).flat());
  assert.equal(r.length, 7); assert.equal(new Set(all).size, all.length); r.forEach(x => { assert.equal(x[1].length, 3); assert.equal(x[2].length, 2); });
  all.forEach(t => assert.doesNotMatch(t, /—|undefined/)); r.find(x => x[0] === "keeper").slice(1).flat().forEach(t => assert.doesNotMatch(t, /[a-z]’(s|t|re|ll|ve|d|m)\b/));
  const y = J(game(), `(()=>{const m=M0[0],b=mb();m.mem=[{q:0,k:"help",w:30,t:"you signed their School Act",h:200}];relOf(m);let n=0;const L=[];for(let q=0;q<3;q++){G.n.q++;const t=meet(m,b);if(V(m,bv(b,b.p))>.05){n++;L.push(t)}}return{n,L}})()`);
  assert.equal(y.n, 3); y.L.slice(1).forEach(t => assert.doesNotMatch(t, /still no|same answer|answer’s the same/i));
});
test("a broken promise comes back when the player asks for their word, and when the player offers one, once each, and not to someone who never heard", () => {
  const r = J(game(), `(()=>{const b=mb(),m=M0[0],s=M0[1],o={};for(const x of[m,s]){x.mem=[{q:0,k:"help",w:40,t:"you signed their School Act",h:200}];relOf(x)}const d=mkDeal({k:"vote",by:"me",mid:m.id,bill:0,t:"vote for Clean Water Act"});d.st="broken";d.end=G.n.q;m.tl=[["w"+d.id,G.n.q]];G.n.q+=2;
   const ask=x=>{meet(x,b);G.cv.opts=[{id:"ask",l:"Ask"}];const n=G.cv.lines.length;cvAct("ask");return G.cv.lines.slice(n).join(" ")};o.plain=vxObj(m,"word")!==null;o.first=ask(m);delete b.cmt;o.second=ask(m);o.give=vxMoment(m,"give");o.give2=vxMoment(m,"give");o.stranger=ask(s);o.pure=JSON.stringify(G)===(vxBroken(m),JSON.stringify(G));G.n.q+=40;o.old=vxMoment(M0[0],"ask");return o})()`);
  assert.match(r.first, /vote for Clean Water Act/); assert.doesNotMatch(r.second, /Clean Water/); assert.match(r.give, /vote for Clean Water Act/); assert.equal(r.give2, ""); assert.doesNotMatch(r.stranger, /Clean Water/); assert.equal(r.old, "");
});
test("a visit about a bill that has ended says what became of it and costs nothing", () => {
  const r = J(game(), `(()=>{const m=M0[0],o={};const go=(st,why)=>{const b=mb("Night Bus Act");G.bills=G.bills.filter(x=>x!==b);b.st=st;b.why=why;G.done=[b,...(G.done||[])];G.cap=3;G.cv=null;msg="";talk(m.id,b.id);return[msg,G.cap,!!G.cv]};o.dead=go("dead","Died in committee");o.end=go("dead","Session expired");o.law=go("law","Became law");o.gone=(G.cap=3,msg="",talk(m.id,99999),msg);o.nm=m.nm;return o})()`);
  assert.match(r.dead[0], /“Night Bus Act” failed, so there is no vote left to ask for\. You can file it again from Drafting\./); assert.ok(r.dead[0].includes(r.nm)); assert.match(r.end[0], /died when the session ended/); assert.match(r.law[0], /is already law/); assert.doesNotMatch(r.law[0], /file it again/); assert.match(r.gone, /no longer before the chamber/);
  for (const k of ["dead", "end", "law"]) assert.deepEqual(r[k].slice(1), [3, false]);
});
test("nobody starts a sentence with a small letter, in any objection or answer, over two years of meetings", () => {
  let groups = 0, lines = 0;
  for (const sd of [21, 7]) {
    const L = J(game(sd), `(()=>{const P=[[{t:"tax",k:"inc",d:1.5}],[{t:"sp",k:"edu",d:14}],[{t:"sp",k:"hlt",d:3}]],out=[];for(let i=0;i<P.length;i++){const b=mb("Care Act "+i,P[i]);for(let q=0;q<2;q++){for(const m of M0){const key=objOf(m,b,b.p).key,t=meet(m,b);out.push([key,t]);if(G.cv){const o=G.cv.opts.find(o=>!["leave","counter"].includes(o.id));if(o){cvAct(o.id);if(G.cv)out.push(["",G.cv.lines.slice(1).join(" ")])}}}G.n.q++}}return out})()`);
    for (const [key, t] of L) { lines++; if (/^group/.test(key)) groups++; assert.doesNotMatch(t, /(^|: )“[a-z]|[.?!] [a-z]/, key + ": " + t); }
  }
  assert.ok(lines > 500 && groups > 20, `${lines} answers, ${groups} about a group`);
});
test("somebody who likes half of a mixed bill names the same half each time they are asked again", () => {
  const r = J(game(), `(()=>{const b=mb("Mixed Act",[{t:"tax",k:"inc",d:-1.5},{t:"tax",k:"sal",d:1.5},{t:"sp",k:"hlt",d:8}]),m=M0.find(x=>V(x,bv(b,b.p))<-.1&&objOf(x,b,b.p).key=="split");if(!m)return null;const want=D(splitWorst(m,b.p),h0()).replace(/[.]+$/,"");return{want,L:Array.from({length:5},()=>{const t=meet(m,b);G.n.q++;return t})}})()`);
  assert.ok(r, "scenario: a member pulled both ways"); assert.equal(new Set(r.L).size, 5); for (const t of r.L) assert.ok(t.includes(r.want), t);
});
