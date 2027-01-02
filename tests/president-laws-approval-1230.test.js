"use strict";
// Real Presidents gained about nothing in the polls from signing major laws (docs/research/presidential-approval.md, sources opened 2026-12-30).
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
function signed(off) {
  const g = newGame("OH", "D", 41);
  g.run(`render=function(){};G.off=${off};syncSeat();setExec('${off === 2 ? "pres" : "gov"}',G.me);G.cap=9;G.plat=["hlt"];G.pub=[];ICH="${off === 2 ? "USH" : "SH"}";TTL="";TXT="Spend $${off === 2 ? 13 : 1} billion on healthcare.";an();intro()`);
  return JSON.parse(g.run(`(()=>{const b=G.bills.find(b=>b.req);if(!b)return '{"none":1}';b.fin=b.fin||b.p;G.pub=[];const mood=voterMoodOf(b.fin,b.lvl=="F").w;lawOf(b);return JSON.stringify({mood,law:G.pub.find(p=>p.k=="law").w,plat:(G.pub.find(p=>p.k=="platform")||{}).w,PRESW,PRESLAW})})()`));
}
test("one popular law moves a President's approval by a point or two, not nine", () => {
  const r = signed(2);
  assert.ok(r.mood > 1.5, "the law is one voters want");
  assert.equal(r.law, +((+(r.mood * r.PRESLAW).toFixed(2)) * r.PRESW).toFixed(2));
  assert.ok(r.law > .5 && r.law <= 3, "law " + r.law); assert.ok(r.plat > 0 && r.plat <= 1, "promise " + r.plat);
});
test("a governor's laws count as they always have", () => { const r = signed(1); assert.equal(r.law, r.mood); assert.equal(r.plat, 1.2); });
