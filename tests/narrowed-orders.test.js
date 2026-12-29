"use strict";
// Narrowing an order ends the suit without a ruling and halves what the order does (docs/research/narrowed-orders.md).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const start = off => { const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};for(let i=0;i<3;i++){G.en=null;tick(1)}G.inbox=[];G.mm=[];G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me)`); return g; };
const suit = (k, a) => `const lv=exLv(),O=ORD.${k},h=G.S[G.home],o=mkOrder(lv,{nm:O.nm(${a}),doc:O.doc,key:O.key(${a}),P:s=>O.P(s,${a}),dir:O.dir(),g:O.g(${a}),proc:0});G.ct.pend=[];G.inbox=[];G.cap=2;const c=ctOpen({src:"order",ord:o.id,lv,t:o.nm,P:ordP(o),doc:O.doc,au:.4,par:"D"},o),card=()=>G.inbox.find(i=>i.sub=="ctarg"&&i.st=="open")`;
for (const [k, a, off] of [["permit", "null", 1], ["stand", "null", 2], ["tariff", "null", 2], ["wage", "null", 1], ["surge", '"edu"', 1]]) test(`narrowing ${k} ends the suit and leaves half the order, which a later repeal takes back in full`, () => {
  const g = start(off), r = J(g, `(()=>{const f=()=>{const s=G.S[G.home];return[s.reg,...Object.values(s.sp),G.n.tf||0,JSON.stringify(s.fx&&s.fx.cmw||0)]},b0=f();${suit(k, a)};const d0=ordP(o).map(p=>p.d),opt=card().opts.some(x=>x.id=="narrow"),gi=o.g[0],r0=G.grp[gi[0]].rel;ctSet(c,c.provs.map(p=>p.i),"enj");exAct(card(),"narrow");const d1=ordP(o).map(p=>p.d),L=G.S[G.home].laws.find(x=>x.id==o.refs.find(z=>z[0]==G.home)[1]);const out={opt,d0,d1,st:c.st,res:c.res,ost:o.st,cap:G.cap,dg:G.grp[gi[0]].rel-r0,g:gi[1],open:!!card(),items:L.items.map(i=>i.st),again:!!ctNarrowOrd(c)};for(const[s,l]of o.refs)repealLaw(G.S[s],l);out.b0=b0;out.b1=f();return out})()`);
  assert.ok(r.opt); r.d0.forEach((d, i) => assert.ok(Math.abs(r.d1[i] - d / 2) <= .51 && Math.sign(r.d1[i]) === Math.sign(d), JSON.stringify(r)));
  assert.deepEqual([r.st, r.res, r.ost, r.cap, r.open, r.again], ["closed", "moot", "active", 1, false, false]); assert.ok(r.items.every(s => s === "active" || s === "pending"));
  assert.equal(r.dg, -Math.round(r.g / 2)); r.b0.forEach((v, i) => typeof v === "number" ? assert.ok(Math.abs(v - r.b1[i]) < 1e-6, `${i}: ${v} ${r.b1[i]}`) : assert.equal(v, r.b1[i]));
});
test("no offer for a predecessor's order, a law or a full schedule, and no precedent or court loss from narrowing", () => {
  const g = start(1), r = J(g, `(()=>{${suit("permit", "null")};const p0=JSON.stringify(G.ct.prec||0);o.by=99;const pred=!!ctNarrowOrd(c);o.by=0;const law=!!ctNarrowOrd({...c,src:"law"});G.cap=0;exAct(card(),"narrow");const full=c.st;G.cap=1;G.pub=[];exAct(card(),"narrow");return{pred,law,full,st:c.st,prec:p0===JSON.stringify(G.ct.prec||0),pub:G.pub.filter(p=>p.k=="court").length}})()`);
  assert.deepEqual(r, { pred: false, law: false, full: "inj", st: "closed", prec: true, pub: 0 });
});
test("the source is recorded", () => { const t = fs.readFileSync("docs/research/narrowed-orders.md", "utf8"); assert.match(t, /supremecourt\/text\/18-280/); assert.match(t, /Opened 2026-12-28/); });
