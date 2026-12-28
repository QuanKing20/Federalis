"use strict";
// Loyal members and independent ones must vote differently, while each party's total stays inside the range Congress has shown.
// Range: Brookings, Vital Statistics on Congress, Table 8-4 (CQ party unity scores), opened 2026-12-28; 1993-2022, both parties, both chambers: 81 to 99 percent.
// https://www.brookings.edu/wp-content/uploads/2024/11/8-4-Full.pdf
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const world = (st, sd) => { const g = previewLoader()(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0`); return g; };

test("loyal members break with their party far less often than independent ones, and the total stays in the real range", () => {
  const sum = { lo: [0, 0], hi: [0, 0], D: [0, 0], R: [0, 0] };
  for (const [st, sd] of [["OH", 21], ["TX", 22], ["WA", 23]]) {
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
