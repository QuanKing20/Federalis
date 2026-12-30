"use strict";
// Friendships build while you serve, only from real dealings, and an unanswered favor hurts once (docs/research/working-ties.md).
const test = require("node:test");
const assert = require("node:assert/strict");
const { newGame } = require("./desktop-hourly-harness");

test("the bond of serving together builds each year from real dealings, once per person, and never for strangers", () => {
  const g = newGame("OH", "D", 63);
  const r = JSON.parse(g.run(`(()=>{const M=members("SH").filter(m=>!m.P),a=M[0],cold=M[20],weak=M[21];cold.mem=[];weak.mem=[];a.mem=[];
    remember(weak,"vote",5,"voted together",0);const B=m=>m.mem.filter(e=>e.k==="bond"),out=[];
    for(let y=0;y<4;y++){remember(a,"help",10,"worked together",0);wrServe("SH");out.push([B(a).length,+wt(B(a)[0]).toFixed(1),relPeek(a)]);G.n.q+=4}
    G.n.q-=4;const before=B(a)[0].w;a.mem=a.mem.filter(e=>e.k==="bond");wrServe("SH");
    return JSON.stringify({out,cold:B(cold).length,weak:B(weak).length,kept:B(a)[0].w===before})})()`));
  assert.deepEqual(r.out.map(x => x[0]), [1, 1, 1, 1], "one memory, refreshed");
  assert.ok(r.out[0][1] >= 4 && r.out[0][1] <= 6, "half of the way in the first year: " + r.out[0][1]);
  assert.ok(r.out[3][1] > r.out[1][1] && r.out[3][1] <= 20, JSON.stringify(r.out));
  assert.ok(r.out[3][2] >= 15, "steady work makes a friend: " + r.out[3][2]);
  assert.equal(r.cold, 0); assert.equal(r.weak, 0, "a passing contact is not a bond");
  assert.ok(r.kept, "a bond does not feed on itself");
});

test("it happens in play: a year in the chamber runs it", () => {
  const g = newGame("OH", "D", 63);
  const n = g.run(`(()=>{const m=members("SH").filter(x=>!x.P)[0];for(let i=0;i<5;i++){remember(m,"ally",8,"worked together",0);if(G.en)enClose();tick(1)}return m.mem.filter(e=>e.k==="bond").length})()`);
  assert.equal(n, 1);
});

test("a favor you never answered is one memory with the cost of a no", () => {
  const g = newGame("OH", "D", 63);
  const r = JSON.parse(g.run(`(()=>{const m=members("SH").filter(x=>!x.P)[0];m.mem=[];G.ob=[{id:1,cr:m.id,db:0,bill:1,kind:"cosponsor",st:"open",q:G.n.q}];G.obId=1;
    const it=post("ask",{key:"ob1",mid:m.id,sub:"trade",ob:1,t:"asks you to return the favor",body:"",opts:[]});it.due=G.n.q;it.bill=null;expireInbox();
    return JSON.stringify({mem:m.mem.map(e=>[e.k,e.w,e.t]),ob:G.ob[0].st})})()`));
  assert.equal(r.ob, "broken");
  assert.equal(r.mem.length, 1, JSON.stringify(r.mem));
  assert.match(r.mem[0][2], /never answered/); assert.ok(r.mem[0][1] <= -4, JSON.stringify(r.mem));
});
