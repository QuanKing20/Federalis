"use strict";
// A Republican told a Democrat "Our side's line on labor and wages is raise the minimum wage and protect workers": it was his own view, spoken as his party's (Texas, 2026-12-28).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const SAY = `(()=>{const out=[];for(const ch of ["SH","USH"])for(const p of ["D","R"]){const L=members(ch).filter(m=>!m.P&&m.p===p),mean=POL.map((_,a)=>L.reduce((s,m)=>s+posOf(m)[a],0)/L.length);
 for(const m of L)for(let a=0;a<POLN;a++){const own=posOf(m)[a];if(Math.abs(own)<.8)continue;const T=chType(m);if(T!=="loyalist"&&T!=="homebody")continue;
  out.push({ch,p,T,area:POL[a][0],own,mean:mean[a],party:stLab(a,mean[a]).toLowerCase(),mine:stLab(a,own).toLowerCase(),dl:m.dl||0,yes:chStand(m,POL[a][1].toLowerCase(),stLab(a,own).toLowerCase(),true,a),no:chStand(m,POL[a][1].toLowerCase(),stLab(a,own).toLowerCase(),false,a)})}}return out})()`;
for (const [st, sd] of [["TX", 3], ["OH", 5]]) test(`${st}: a loyalist quotes the party's real line, in both parties and on every subject`, () => {
  const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"safe"})`);
  const all = JSON.parse(run(`JSON.stringify(${SAY})`)), L = all.filter(x => x.T === "loyalist"), off = L.filter(x => Math.round(x.mean) * x.own <= 0);
  for (const p of ["D", "R"]) assert.ok(new Set(L.filter(x => x.p === p).map(x => x.area)).size >= 10, p + " loyalists speak on many subjects");
  for (const x of L) for (const t of [x.yes, x.no]) assert.ok(t.includes(`our side’s line is this: ${x.party}. `), `${x.p} ${x.area}: ${t} (the party holds: ${x.party})`);
  assert.ok(off.length > 5, "some stand apart from their party"); for (const x of off) assert.ok(x.yes.includes(`Mine is different: ${x.mine}`) && x.yes !== x.no, x.yes);
  for (const x of L.filter(x => !off.includes(x))) assert.ok(/This fits\.$/.test(x.yes) && /This doesn’t fit\.$/.test(x.no));
  // folks at home: only what a district that leans that way would expect
  const H = all.filter(x => x.T === "homebody"), against = H.filter(x => x.own * x.dl > 0 && Math.abs(x.dl) >= 10); assert.ok(H.length > against.length && against.length > 0);
  for (const x of H) assert.equal(/folks at home expect/.test(x.yes), !against.includes(x), x.yes);
});
test("the words change nothing about the vote", () => {
  const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame({st:"TX",pt:"D",sd:3,nm:"Dana Whitfield",start:"office",age:40,se:"safe"})`);
  const r = JSON.parse(run(`JSON.stringify((()=>{const m=members("SH").filter(x=>!x.P&&x.p==="R"&&chType(x)==="loyalist"),b=mkB("Minimum Wage Increase Act",[{t:"mw",d:2}],{id:0,p:"D"},h0(),G.bid++);b.ch="SH";const v=()=>m.map(x=>V(x,bv(b,b.p))),a=v(),st=JSON.stringify(G);for(const x of m)chStand(x,"labor and wages","x",true,POLX.labor);
    const top=m.map(x=>({v:V(x,bv(b,b.p)),own:posOf(x)[POLX.labor]})).sort((x,y)=>x.own-y.own);return{same:JSON.stringify(a)===JSON.stringify(v()),pure:st===JSON.stringify(G),left:top[0],right:top[top.length-1]}})())`));
  assert.equal(r.same, true); assert.equal(r.pure, true); assert.ok(r.left.v > r.right.v, "a Republican who wants a higher minimum wage is likelier to vote for one: " + JSON.stringify(r));
});
