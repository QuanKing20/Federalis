"use strict";
// Politicians deal with each other, and act on the player's behalf or against them, according to their kind (src/dealings.js).
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
function game(sd = 11) {
  const g = load();
  g.run(`newGame({st:"OH",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;scandal=function(){};tick(1);G.inbox=[];G.mm=[];G.cap=9;
   globalThis.CH=pch();globalThis.others=()=>members(CH).filter(m=>!m.P);
   globalThis.MY=mkB("School Aid Act",[{t:"sp",k:"edu",d:1}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(MY,CH,false);
   globalThis.only=(o,rest)=>{for(const m of others())m.chr=rest||"homebody";for(const [m,k] of o)m.chr=k};
   globalThis.fixV=f=>{const V0=V;V=(m,b,o)=>{const x=f(m,b);return x==null?V0(m,b,o):x+(b.cmt&&b.cmt[m.id]?1.6*Math.sign(b.cmt[m.id]):0)}}`);
  return g;
}
test("loyalists follow a leader who has promised the player a vote, and nobody else does", () => {
  const g = game(), r = J(g, `(()=>{const L=who(G.ld[CH].lead),P=others().filter(m=>m.p==L.p&&m.id!=L.id),[a,b]=P;only([[a,"loyalist"],[b,"keeper"],[L,"keeper"]]);fixV(()=>-.1);MY.cmt={[L.id]:1};dlFollow();
   return{a:MY.cmt[a.id]||0,b:MY.cmt[b.id]||0,deal:G.dl.some(d=>d.mid==a.id&&d.by=="them"&&d.bill==MY.id),dig:G.dig[0].t.includes(a.nm)&&G.dig[0].t.includes(L.nm),again:(dlFollow(),Object.keys(MY.cmt).length)}})()`);
  assert.deepEqual(r, { a: 1, b: 0, deal: true, dig: true, again: 2 });
});
test("a climber leaves a colleague's losing bill, a keeper stays, and the sponsor remembers and comes to the player", () => {
  const g = game(), r = J(g, `(()=>{G.bills=G.bills.filter(b=>b===MY);const [sp,c,k]=others();only([[c,"climber"],[k,"keeper"]]);sp.rel=0;const b=mkB("Bridge Act",[{t:"sp",k:"inf",d:1}],{id:sp.id,p:sp.p},h0(),G.bid++);fileBill(b,CH,false);b.st="calendar";b.cmt={[c.id]:1,[k.id]:1};fixV((m,x)=>x.id==b.id?-2:m===sp?.1:null);
   dlBail();const it=G.inbox.find(i=>i.sub=="gap");inboxAct(it.id,"yes");return{c:b.cmt[c.id]||0,k:b.cmt[k.id],gr:mdLedger(sp,c.id)<0,mine:MY.cmt&&MY.cmt[sp.id],owe:G.dl.some(d=>d.by=="me"&&d.mid==sp.id&&d.bill==b.id&&d.st=="open")}})()`);
  assert.deepEqual(r, { c: 0, k: 1, gr: true, mine: 1, owe: true });
});
test("with nothing of the player's to trade for, the sponsor owes a favor instead", () => {
  const g = game(), r = J(g, `(()=>{G.bills=[];const [sp,c]=others();only([[c,"climber"]]);const b=mkB("Bridge Act",[{t:"sp",k:"inf",d:1}],{id:sp.id,p:sp.p},h0(),G.bid++);fileBill(b,CH,false);b.st="calendar";b.cmt={[c.id]:1};fixV(()=>-2);dlBail();inboxAct(G.inbox.find(i=>i.sub=="gap").id,"yes");return!!favorOf(sp)})()`);
  assert.equal(r, true);
});
test("in a leadership fight loyalists hold the line, climbers join whoever is ahead, and a dealer protects a debtor", () => {
  const g = game(), r = J(g, `(()=>{const M=others().filter(m=>m.p==G.ld[CH].maj),L=M[0],X=M[1],R=M.slice(2);const y=(k,n,base)=>{for(const m of R)m.chr="homebody";R[0].chr=k;const t=dlTally([L,X,...R.slice(0,n)],L,X,m=>m===R[0]?.1:base);return t.sup.includes(R[0])};
   const loy=y("loyalist",5,.5),home=y("homebody",5,-.5),climbUp=y("climber",5,.5),climbDown=y("climber",5,-.5);G.fav=[{c:L.id,d:R[0].id,q:G.n.q}];const dealer=y("dealer",5,.5);const t=dlTally([L,X,...R],L,X,()=>.5);return{loy,home,climbUp,climbDown,dealer,all:t.y+t.n==R.length+2}})()`);
  assert.deepEqual(r, { loy: false, home: true, climbUp: true, climbDown: false, dealer: false, all: true });
});
test("the player can count the caucus before choosing, for a slot, and the choice stays open", () => {
  const g = game(), r = J(g, `(()=>{const M=others().filter(m=>m.p==G.ld[CH].maj),L=who(G.ld[CH].lead),X=M.find(m=>m!==L);const s=storyOpen({id:G.iid++,k:"lead",mid:X.id,lid:L.id,ch:CH,q:G.n.q,st:"open",lines:[]});
   const it=post("sto",{key:"ld"+s.id,sid:s.id,mid:X.id,ch:CH,t:"Fight",body:"B.",why:"",opts:[{id:"inc",l:"a"},{id:"chal",l:"b"},{id:"count",l:"c"},{id:"stay",l:"d"}]});const c0=G.cap;inboxAct(it.id,"count");
   const said=it.body.match(/if you stay out: .*? (\\d+), .*? (\\d+)\\./),t=dlContest(s,"");leadEnd(Object.assign(s,{stance:"stay"}));const w=s.lines.at(-1).t.match(/(\\d+)–(\\d+)/);return{open:it.st,cost:c0-G.cap,left:it.opts.length,told:[+said[1],+said[2]],is:[t.n,t.y],end:[+w[1],+w[2]]}})()`);
  assert.equal(r.open, "open"); assert.equal(r.cost, 1); assert.equal(r.left, 3); assert.deepEqual(r.told, r.is);
  assert.deepEqual(r.end, r.is.slice().sort((a, b) => b - a), "the count was right: the vote came out as counted");
});
const KINDS = ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"];
test("an ally of each kind helps in a different way, wins a real vote or clears one, and names what the player did", () => {
  const seen = new Set();
  for (const k of KINDS) {
    const g = game(), r = J(g, `(()=>{const m=others().find(x=>x.p==G.me.p);only([[m,"${k}"]]);m.cat="edu";const foe=others().find(x=>x!==m&&x.p!=G.me.p);if("${k}"=="fighter")MY.cmt={[foe.id]:-1};fixV(()=>"${k}"=="climber"?.05:-.05);
     remember(m,"help",12,"you signed their bridge bill",0);const n0=G.dl.length;const ok=dlAlly(m),it=G.inbox.at(-1);return{ok,body:it.body.split(m.nm).join("X"),named:/signed my bridge bill/.test(it.body),votes:G.dl.length-n0,cleared:MY.cmt[foe.id]==null,owe:(G.ob||[]).some(o=>o.cr==m.id&&o.db===0)}})()`);
    assert.equal(r.ok, true, k); assert.equal(r.named, true, k + ": " + r.body); assert.equal(k === "fighter" ? r.cleared : r.votes === 1, true, k); assert.equal(r.owe, k === "dealer", k);
    seen.add(r.body.replace(/[A-Z][a-z’]+ [A-Z][a-z]+/g, "N").slice(0, 40));
  }
  assert.equal(seen.size, 7);
});
test("a rival of each kind attacks in a different way and names the grievance; a dealer's offer can be matched", () => {
  const seen = new Set();
  for (const k of KINDS) {
    const g = game(), r = J(g, `(()=>{const m=others().find(x=>x.p!=G.me.p&&x.id!=G.ld[CH].lead&&x.id!=G.ld[CH].min),y=others().find(x=>x.p==G.me.p);only([[m,"${k}"]]);m.chr="${k}";fixV(()=>.05);remember(m,"slight",-14,"you killed their bridge bill",0);
     if("${k}"=="keeper")G.dl.push({id:9001,k:"trade",by:"me",mid:0,t:"vote for the Rail Act",st:"broken",q:0,end:G.n.q});if("${k}"=="dealer")chGive(y,MY,"");const ok=dlRival(m),it=G.inbox.at(-1);return{ok,sub:it.sub||"",body:it.body.split(m.nm).join("X"),named:/killed my bridge bill/.test(it.body)}})()`);
    assert.equal(r.ok, true, k); assert.equal(r.named, true, k + ": " + r.body); assert.equal(r.sub, k === "dealer" ? "waver" : "", k); seen.add(r.body.slice(0, 26));
  }
  assert.equal(seen.size, 7);
});
test("a promise that would be broken on the floor is announced first, and settling it makes it hold", () => {
  const g = game(), r = J(g, `(()=>{const m=others().find(x=>x.p!=G.me.p&&x.id!=G.ld[CH].lead&&x.id!=G.ld[CH].min);only([[m,"crusader"]]);let i=0;while(!((1-(m.int=.05))*.45>hn(m.id,MY.id+.5))&&i++<400)MY.id=G.bid++;fixV(x=>x.id===m.id||x.p!==m.p?.4:-.4);/* their own side is against the bill: a party does not press a member over a bill it backs */chGive(m,MY,"");
   const bb=bv(MY,MY.p),f=()=>{ballots(members(CH),bb,MY);return m.v};const before=f();chTick();const it=G.inbox.find(x=>x.sub=="waver");inboxAct(it.id,"fix");return{before,why:it.body,after:f(),still:chBreaks(m,MY)}})()`);
  assert.equal(r.before, 0, "the test case really is a promise that breaks"); assert.match(r.why, /pressing them to come back/); assert.equal(r.after, 1); assert.equal(r.still, null);
});
test("a promise broken without a warning is explained right after the vote, in their words", () => {
  const g = game(), r = J(g, `(()=>{const m=others()[3];only([[m,"loyalist"]]);chGive(m,MY,"");const M=members(CH);for(const x of M)x.v=x===m?0:1;MY.st="calendar";relUpdate(M,MY,new Set(M.filter(x=>x!==m).map(x=>x.id)));return{d:G.dig.map(x=>x.t).find(t=>t.includes("broke their commitment")),st:G.dl.find(d=>d.mid==m.id).st,left:CHWHY.size}})()`);
  assert.equal(r.st, "broken"); assert.match(r.d, /My side asked me to come home/); assert.equal(r.left, 0);
});
test("whoever votes with or against the player because of their history says which thing did it", () => {
  const g = game(), r = J(g, `(()=>{const [a,b,c]=others();only([[a,"homebody"],[b,"fighter"]]);remember(a,"help",30,"you signed their bridge bill",0);remember(b,"slight",-30,"you killed their bridge bill",0);const V0=V;V=(m,x,o)=>m===a?.005*a.rel-.01:m===b?.005*b.rel+.01:V0(m,x,o);
   const M=members(CH);for(const m of M)m.v=m===b?0:1;return dlHistory(M,MY).map(x=>[x[0]===a?"a":x[0]===b?"b":"?",x[1]])})()`);
  assert.deepEqual(r.map(x => x[0]), ["a", "b"]); assert.match(r[0][1], /You signed my bridge bill/); assert.match(r[1][1], /You killed my bridge bill/);
});
test("the label comes after about two dealings; before that a hint, and the biography keeps quiet", () => {
  const g = game(), r = J(g, `(()=>{const m=others()[5];only([[m,"keeper"]]);m.mem=[];m.chk=0;m.int=.99;const w=heT(m,"their word"),s=()=>[chBoxH(m).includes("Keeps their word"),chBoxH(m).includes("You will find that I say the same thing twice"),bioOf(m).includes("keeping "+w),chTagH(m)!=""];const a=s();m.chk=1;const b=s();m.chk=2;return[a,b,s()]})()`);
  assert.deepEqual(r, [[false, false, false, false], [false, true, false, false], [true, false, true, true]]);
});
test("a new member meets every kind or nearly every kind within two years, two at a time, and drawing changes nothing", () => {
  const g = load(); g.run(`newGame({st:"OH",pt:"D",sd:4,nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;globalThis.n=[];for(let q=0;q<7;q++){G.mm=[];if(!pch())break;tick(1);const L=G.inbox.filter(i=>i.sub=="hello"&&i.st=="open");n.push(L.length);for(const it of L){const a=who(it.mid),b=who(it.m2);inboxAct(it.id,"yes");if(!(a.chk>0&&!b.chk&&b.mem.some(e=>/had lunch with/.test(e.t))&&chType(a)!==chType(b)))throw Error("lunch")}}`);
  assert.ok(Math.max(...J(g, "n")) === 1); assert.ok(J(g, `new Set(G.me.fy).size`) >= 6); assert.equal(J(g, `new Set(G.me.fy).size===G.me.fy.length`), true);
});
test("after a no the player hears what would have worked", () => {
  const g = game(), r = J(g, `(()=>{const m=others().find(x=>x.p==G.me.p&&x.id!=G.ld[CH].lead&&x.id!=G.ld[CH].min),L=chLeader(m,CH);only([[m,"loyalist"]]);fixV(x=>x===L?-1:x===m?.5:null);m.rel=40;G.met={};talk(m.id,MY.id);cvAct("ask");return{l:G.cv.lines.at(-1),L:L.nm,c:MY.cmt&&MY.cmt[m.id]||0}})()`);
  assert.equal(r.c, 0); assert.equal(r.l, `For a firm yes: talking to ${r.L} first. Where ${r.L} goes, they go.`);
});
test("everything here is the same on every run and survives a save", () => {
  const run = () => { const g = game(7); g.run(`for(let i=0;i<10;i++){G.mm=[];try{if(G.en)enClose()}catch(e){}tick(1)}`); return g; }, a = run(), b = run();
  const s = `[G.dl.length,G.buzz.slice(0,12).map(x=>x.t),G.inbox.map(i=>i.t)]`; assert.deepEqual(J(a, s), J(b, s));
  b.run(`loadText(saveText())`); a.run("tick(1)"); b.run("tick(1)"); assert.deepEqual(J(a, s), J(b, s));
});
test("a first visit lapses when the player leaves the chamber: nobody greets a President as a new member", () => {
  const g = game(), r = J(g, `(()=>{const p=()=>G.inbox.filter(i=>i.sub=="hello"&&i.st=="open").length;G.inbox=[];G.me.fy=[];delete G.me.fq;G.yrs=0;dlHello();const a=p();dlHello();const still=p();G.off=2;dlHello();return{a,still,b:p()}})()`);
  assert.equal(r.a, 1); assert.ok(r.still >= 1); assert.equal(r.b, 0);
});
