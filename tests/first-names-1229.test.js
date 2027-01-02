"use strict";
// A reviewer playing Dana Whitfield met an opponent called Dana Petrov. Nobody invented in a new career shares the player's first name; careers begun before keep every name.
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
const start = nm => { const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st: "OH", pt: "D", sd: 5, nm, start: "office", age: 40 })});G.mm=[]`); return g; };
const names = g => JSON.parse(g.run(`JSON.stringify([...namesTaken()].filter(n=>n!==G.me.nm.toLowerCase()))`)), firsts = (g, f) => names(g).filter(n => n.replace(/^judge /, "").split(" ")[0] === f);
test("nobody shares the player's first name, at the start and eight years on", () => {
  for (const nm of ["Dana Whitfield", "Marcus Bell", "Alex Stone"]) {
    const g = start(nm), f = nm.split(" ")[0].toLowerCase(); assert.ok(names(g).length > 400); assert.deepEqual(firsts(g, f), [], nm);
    for (let q = 0; q < 32; q++) g.run("tick(1);G.mm=[];G.en=null;EN=null;QREP=null"); assert.deepEqual(firsts(g, f), [], nm + " after eight years");
  }
});
test("a player whose first name nobody has changes no name, and the replacement keeps the kind of name", () => {
  const a = start("Zebulon Whitfield"), b = start("Jennifer Whitfield"), A = JSON.parse(a.run("JSON.stringify(G.leg.concat(G.sen).map(m=>m.nm))")), B = JSON.parse(b.run("JSON.stringify(G.leg.concat(G.sen).map(m=>m.nm))"));
  let changed = 0; for (let i = 1; i < A.length; i++) if (A[i].split(" ")[0] !== B[i].split(" ")[0]) { assert.equal(A[i].split(" ")[0], "Jennifer"); changed++; } assert.ok(changed > 0, "the seed has a Jennifer to replace");
  assert.ok(b.run(`nmLists().F.has(notMyFirst("Jennifer"))&&notMyFirst("Jennifer")!=="Jennifer"`)); assert.equal(b.run(`notMyFirst("Marcus")`), "Marcus");
});
test("a career from before keeps drawing as it did", () => { const g = start("Dana Whitfield"); g.run("delete G.fnm"); assert.equal(g.run(`notMyFirst("Dana")`), "Dana"); });
