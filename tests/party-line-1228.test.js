"use strict";
// Loyal members and independent ones must vote differently, while each party's total stays inside the range Congress has shown.
// Range: Brookings, Vital Statistics on Congress, Table 8-4 (CQ party unity scores), opened 2026-12-28; 1993-2022, both parties, both chambers: 81 to 99 percent.
// https://www.brookings.edu/wp-content/uploads/2024/11/8-4-Full.pdf
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const world = (st, sd) => { const g = previewLoader()(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0`); return g; };

test("loyal members break with their party far less often than independent ones, and the total stays in the real range", () => {
  const sum = { lo: [0, 0], hi: [0, 0], D: [0, 0], R: [0, 0] };
  for (const [st, sd] of [["OH", 21], ["TX", 22], ["WA", 23], ["GA", 24], ["PA", 25], ["CA", 26]]) {
    const g = world(st, sd);
    g.run(`globalThis.UN={lo:[0,0],hi:[0,0],D:[0,0],R:[0,0]};const ru0=relUpdate;relUpdate=function(M,b,yes){const c={D:[0,0],R:[0,0]};M.forEach(m=>{if(m.v<2&&c[m.p])c[m.p][m.v]++});const s=p=>c[p][1]>c[p][0]?1:0;
      if(b.sp.id&&!b.req&&s("D")!==s("R"))for(const m of M){if(m.P||m.v>1||!c[m.p])continue;const k=m.v===s(m.p)?0:1;UN[m.p][k]++;if(m.loy>=.8)UN.hi[k]++;else if(m.loy<.2)UN.lo[k]++}return ru0.apply(this,arguments)}`);
    for (let q = 0; q < 32; q++) g.run("try{if(G.en)enClose()}catch(e){}tick(1)");
    const u = JSON.parse(g.run("JSON.stringify(UN)")); for (const k in sum) sum[k] = sum[k].map((x, i) => x + u[k][i]);
  }
  const br = k => 100 * sum[k][1] / (sum[k][0] + sum[k][1]);
  assert.ok(sum.lo[0] + sum.lo[1] > 2000 && sum.hi[0] + sum.hi[1] > 2000, "enough votes to compare");
  assert.ok(br("lo") >= 1.8 * br("hi"), `independents ${br("lo").toFixed(1)}%, loyalists ${br("hi").toFixed(1)}%`);
  for (const p of ["D", "R"]) { const unity = 100 - br(p); assert.ok(unity >= 81 && unity <= 99, `${p} party unity ${unity.toFixed(1)}`); }
});

test("the pull is a named reason, follows the leader's stated side, and never touches the player's own bills", () => {
  const g = world("OH", 21);
  const r = JSON.parse(g.run(`(()=>{const ch=pch(),mk=(sp)=>{const b=mkB("Clinic Act",[{t:"sp",k:"hlt",d:1}],sp,h0(),G.bid++);b.ch=ch;b.ver={[ch]:b.p};return b},M=members(ch).filter(m=>!m.P),L=chLeader(M[0],ch),
    mates=M.filter(m=>m.p==L.p&&m.id!=L.id),hi=mates.slice().sort((a,b)=>b.loy-a.loy)[0],lo=mates.slice().sort((a,b)=>a.loy-b.loy)[0],sp=mates.find(m=>m!==hi&&m!==lo),
    term=(m,b)=>{const o=[];V(m,bv(b,b.p),o);return o.filter(x=>x[0]=="party line")},b=mk({id:sp.id,p:sp.p}),out={};
    for(const s of [1,-1]){b.cmt={[L.id]:s};out["hi"+s]=term(hi,b);out["lo"+s]=term(lo,b)}
    out.mine=term(hi,mk({id:0,p:G.me.p}));out.leader=term(L,b);return JSON.stringify(out)})()`));
  assert.ok(r.hi1[0][1] > .2 && r["hi-1"][0][1] < -.2, "a loyal member goes where the leader goes");
  assert.ok(r.lo1[0][1] < 0 && r["lo-1"][0][1] > 0, "an independent one leans away");
  assert.match(r.hi1[0][2], /party leader/); assert.match(r.lo1[0][2], /do not take orders/);
  assert.deepEqual(r.mine, []); assert.deepEqual(r.leader, []);
});

test("people who keep their word neither sell a vote nor buy one; dealmakers trade the most", () => {
  const n = { dealer: 0 }; let word = 0, kSold = 0, kBought = 0;
  for (const [st, sd] of [["OH", 21], ["TX", 22], ["WA", 23], ["GA", 24], ["PA", 25], ["CA", 26]]) {
    const g = world(st, sd);
    g.run(`globalThis.TD=[];globalThis.WD=0;const fo0=favOwed,gw0=gaveWord;favOwed=function(b,sp,c){TD.push([chType(sp),chType(c)]);return fo0.apply(this,arguments)};gaveWord=function(b,sp,c){WD++;return gw0.apply(this,arguments)}`);
    for (let q = 0; q < 32; q++) g.run("try{if(G.en)enClose()}catch(e){}tick(1)");
    for (const [a, b] of JSON.parse(g.run("JSON.stringify(TD)"))) { if (b === "keeper") kSold++; if (a === "keeper") kBought++; if (b === "dealer") n.dealer++; }
    word += g.run("WD");
  }
  assert.equal(kSold, 0); assert.equal(kBought, 0);
  assert.ok(n.dealer >= 15, `dealmakers sold ${n.dealer} votes`); assert.ok(word >= 5, `votes given on the merits: ${word}`);
});

test("each kind leaves office for a reason of its own, and the reason is true", () => {
  const g = world("OH", 21);
  const r = JSON.parse(g.run(`(()=>{const m=members("SH").find(m=>!m.P),o={},set=(k,x)=>{m.chr=k;Object.assign(m,{yrs:4,dl:20,cat:"hlt"},x||{});return mdLeave(m)},LD=G.ld.SH;const lim=mdTerm(m);
    o.lim=lim;o.k0=set("keeper",{yrs:lim-1});o.k1=set("keeper",{yrs:lim});m.p=LD.maj;o.l0=set("loyalist");o.d0=set("dealer");m.p=LD.maj=="D"?"R":"D";o.l1=set("loyalist");o.d1=set("dealer");
    o.f0=set("fighter",{dl:2});o.f1=set("fighter",{dl:20});const D=G.done;G.done=[];o.c0=set("crusader");const b=mkB("Clinic Act",[{t:"sp",k:"hlt",d:1}],{id:0,p:"D"},h0(),G.bid++);Object.assign(b,{st:"law",ch:"SH",lvl:"S",qn:G.n.q,ver:{SH:b.p}});G.done=[b];o.c1=set("crusader");G.done=D;
    o.h0=set("homebody",{yrs:2});o.h1=set("homebody",{yrs:8});return JSON.stringify(o)})()`));
  for (const [a, b, re] of [["k0", "k1", /years/], ["l0", "l1", /party/], ["d0", "d1", /minority|no deals/], ["f0", "f1", /safe|contest|fights back/], ["c0", "c1", /healthcare/], ["h0", "h1", /home|suppers|drive|know them/]]) {
    assert.equal(r[a][2], "", a); assert.match(r[b][2], re); assert.ok(r[b][0] > r[a][0], `${b} is likelier to leave than ${a}`);
  }
  assert.ok(r.k1[2].includes(`${r.lim} years`));
  // in the news of one election, people of one kind do not all give the same sentence, and nobody who overstayed a promise is said to have kept it to the day
  const v = JSON.parse(g.run(`(()=>{const m=members("SH").find(m=>!m.P),id=m.id,o={};for(const k of ["fighter","homebody"]){m.chr=k;m.yrs=8;m.dl=20;o[k]=new Set();for(let i=0;i<40;i++){m.id=9000+i;o[k].add(mdLeave(m)[2])}o[k]=[...o[k]]}m.id=id;m.chr="keeper";m.yrs=mdTerm(m)+2;o.late=mdLeave(m)[2];m.yrs=mdTerm(m)+7;o.long=mdLeave(m)[2];return JSON.stringify(o)})()`));
  assert.equal(v.fighter.length, 4); assert.equal(v.homebody.length, 4); assert.match(v.late, /stayed only to finish the term/); assert.match(v.long, /promise to leave after \d+ years\. It took them \d+\.$/, "seven years past a promise is not a finished term");
});

test("the reason a friend left is part of their goodbye", () => {
  const g = world("OH", 21);
  const body = g.run(`(()=>{const m=members("SH").find(m=>!m.P&&m.p==G.me.p);m.chr="homebody";m.yrs=9;const why=mdLeave(m)[2];for(let i=0;i<3;i++)remember(m,"help",5,"you put something for their district in your Clinic Act",i+1);retire(m,"retired","Retired from the State House");m.out.why=why;gbVisit(m,{neg:0,s:20});return JSON.stringify([why,G.inbox.find(i=>i.key=="bye"+m.id).body])})()`), [why, text] = JSON.parse(body);
  assert.ok(why.length > 20); assert.ok(text.includes(why), text);
});

test("years of service are the years that passed, in every chamber, and the average stays near Congress's", () => {
  // Congressional Research Service R47470 (docs/research/npc-electoral-calibration.md): about 8.5 years in the House, 11.2 in the Senate
  let H = 0, S = 0;
  for (const [st, sd] of [["OH", 500], ["TX", 501]]) {
    const g = world(st, sd);
    g.run("CHALL.forEach(c=>members(c).forEach(m=>{m.y0=m.yrs||0}))");
    for (let q = 0; q < 100; q++) g.run("try{if(G.en)enClose()}catch(e){}tick(1)");
    const r = JSON.parse(g.run(`JSON.stringify({old:members("USS").filter(m=>!m.P&&m.y0!=null&&m.mv==null).map(m=>[m.y0,m.yrs]),av:["USH","USS"].map(c=>{const M=members(c).filter(m=>!m.P);return M.reduce((a,m)=>a+(m.mv!=null?Y0()-m.mv:m.y0!=null?m.y0+25:m.yrs||0),0)/M.length})})`));
    for (const [a, b] of r.old) assert.equal(b, a + 25, "a senator who stayed 25 years served 25 more years");
    H += r.av[0] / 2; S += r.av[1] / 2;
  }
  assert.ok(H > 6.5 && H < 10.5, `House ${H.toFixed(1)}`); assert.ok(S > 9 && S < 15, `Senate ${S.toFixed(1)}`);
});
