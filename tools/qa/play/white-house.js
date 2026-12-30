"use strict";
// How often the president's party keeps the White House, over whole careers: node tools/qa/play/white-house.js [careers=8] [quarters=136]
// Real record: docs/research/time-for-change.md. About 40 seconds a career; run several copies for more.
const { newGame } = require("../../../tests/desktop-hourly-harness.js");
const N = +process.argv[2] || 8, Q = +process.argv[3] || 136, ST = ["OH", "TX", "CA", "GA", "PA", "MI", "FL", "NY", "WI", "AZ", "NC", "MN"], T = { first: [0, 0], later: [0, 0] };
for (let i = 0; i < N; i++) { const g = newGame(ST[i % ST.length], i % 2 ? "R" : "D", 301 + i);
  for (const [l, w] of JSON.parse(g.run(`(()=>{const o=[];for(let q=1;q<=${Q};q++){G.mm=[];if(G.en)enClose();const l=whTerms(),pp=G.n.pp,P=G.P;tick(1);if(G.P&&G.P!==P)o.push([l,G.n.pp===pp])}return JSON.stringify(o)})()`))) { const t = l >= 2 ? T.later : T.first; t[1]++; t[0] += w; } }
console.log(`after one term the party won again ${T.first[0]} of ${T.first[1]} (real 7 of 8 by votes); after two or more, ${T.later[0]} of ${T.later[1]} (real 2 of 10)`);
