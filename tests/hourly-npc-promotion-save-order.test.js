"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { ROOT } = require("./desktop-runtime.js");
const src = fs.readFileSync(path.join(ROOT, "src", "campaign.js"), "utf8"),
  util = fs.readFileSync(path.join(ROOT, "src", "util.js"), "utf8");
const seat = src.slice(
  src.indexOf("function seatIn("),
  src.indexOf("function chamberRace("),
);
const noUndef = util.match(/const noUndef=.*?;\n/)[0];
function promote(o, from) {
  return new Function(
    "o",
    "from",
    noUndef +
      seat +
      `
 let IX=null;const L=[o],M=[{id:88}],CHN={SH:"State House",USH:"U.S. House"};
 const calSeatClass=()=>undefined,members=()=>L,heir=()=>({id:77}),chron=(m,t)=>(m.car||(m.car=[])).push({q:71,t}),pool=()=>({}),reinstate=()=>{},Y0=()=>2044,organize=()=>{};
 seatIn(M,0,{w:o,...(from?{from:{ch:"SH"}}:{})},{st:"TX",dist:8,cls:undefined,dl:12},"USH");
 return {seat:M[0],origin:L[0],identity:M[0]===o};
 `,
  )(o, from);
}
for (const from of [false, true])
  test("NPC promotion raw save order survives JSON roundtrip: " + from, () => {
    const person = {
      id: 2251,
      nm: "Luis",
      birthYear: 1973,
      st: undefined,
      dist: undefined,
      v: 1,
      vr: [],
      vs: [],
      q: 0.4,
      car: [],
    };
    const resumed = JSON.parse(JSON.stringify(person));
    const a = promote(person, from),
      b = promote(resumed, from);
    assert.equal(JSON.stringify(a), JSON.stringify(b));
    assert.equal(a.identity, true);
    assert.equal(a.seat.st, "TX");
    assert.equal(a.seat.dist, 8);
    assert.equal(Object.hasOwn(a.seat, "cls"), false);
  });
