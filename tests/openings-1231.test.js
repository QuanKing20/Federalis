"use strict";
// Every career should open in its own way. Counted 2026-12-31 over 48 careers: 33 opened with a contracting scandal in the first quarter, nearly always beside a constituent's case. Now 4 do.
const test = require("node:test"), assert = require("node:assert/strict"), { newGame } = require("./desktop-hourly-harness.js");
const S = ["OH", "PA", "TX", "CA", "NY", "GA", "MI", "WA", "AZ", "VT", "FL", "NC"];
const open = (st, i) => { const { run } = newGame(st, i % 3 ? "D" : "R", 60 + i); return JSON.parse(run(`JSON.stringify((()=>{const L=[],seen={};for(let q=0;q<4;q++){if(G.en)enClose();G.mm=[];tick(1);for(const s of sxOpen())if(s.sc==G.home&&!seen[s.id]){seen[s.id]=1;L.push([G.n.q,s.k])}}return L})())`)); };
test("careers open differently: few with a scandal, none with two of a kind, and the first year is not empty", () => {
  const A = Array.from({ length: 24 }, (_, i) => open(S[i % 12], i)), first = A.map(L => L.filter(x => x[0] === 1).map(x => x[1]));
  const scandal = first.filter(L => L.includes("cor")).length; assert.ok(scandal <= 6, "scandal in the first quarter: " + scandal + " of 24");
  for (const L of A) { const k = L.map(x => x.join("")).filter(k => k !== "out"); assert.equal(new Set(k).size, k.length, "two of a kind in one quarter: " + k); }
  assert.ok(new Set(first.map(L => L.slice().sort().join())).size >= 5, "kinds of openings: " + JSON.stringify(first));
  assert.ok(A.reduce((a, L) => a + L.length, 0) / A.length >= 1.5, "stories in the first year"); assert.ok(A.every(L => L.length >= 1));
});
test("the scandal's first quarter belongs to the career and survives a save", () => {
  const seen = new Set(); for (let i = 0; i < 6; i++) { const { run } = newGame("OH", "D", 70 + i); run("tick(1)"); const a = run("corStart()"); assert.ok(a >= 1 && a <= 8); assert.equal(run("const zzT=saveSnap();loadText(typeof zzT==='string'?zzT:JSON.stringify(zzT));corStart()"), a); seen.add(a); } assert.ok(seen.size >= 3, [...seen].join());
});
