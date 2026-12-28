"use strict";
// Election headlines: governors' races in other states are news only when something happened (a flip, an ouster, a wide or narrow win), federal chamber headlines say who won or gained.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const {runtime} = require("./desktop-runtime");
const ROOT = path.join(__dirname, "..", "desktop-preview");



test("governor and chamber election headlines are specific, and routine races in other states stay out of the news", () => {
  const titles = [], gov = [];
  for (const sd of [21, 22, 23]) {
    const run = runtime(ROOT); run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st: "OH", pt: "D", sd, nm: "Hl", start: "office", age: 35 }) + ");G.intro=0;MN.on=0;var __H=[],__nh=null");
    for (let q = 0; q < 80; q++) run("tick(1);{const a=G.news;for(let i=0;i<a.length&&a[i]!==__nh;i++)__H.push(a[i].h);__nh=a[0]||null}");
    titles.push(...JSON.parse(run("JSON.stringify(__H)")));
  }
  const home = "Ohio", plain = titles.filter(t => /wins another term in /.test(t));
  assert.ok(plain.every(t => t.endsWith("in " + home)), "routine re-elections are news only for the home state: " + JSON.stringify(plain));
  const away = titles.filter(t => /ousts Gov\.|win the open governorship|wins re-election in .* by a wide margin|survives in /.test(t));
  assert.ok(away.length >= 3, "other states' news is the unusual race: " + away.length);
  const fed = titles.filter(t => /take control of the|gain \d+ seats in the/.test(t));
  assert.ok(fed.length >= 2, "federal chamber headlines say who won or gained: " + fed.length);
});

test("a chamber that changes hands is announced once, not twice", () => {
  let flips = 0;
  for (const sd of [21, 22, 23, 24, 25, 26]) {
    const run = runtime(ROOT); run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st: "OH", pt: "D", sd, nm: "Hl", start: "office", age: 35 }) + ");G.intro=0;MN.on=0;var __B=[],__nh=null");
    for (let q = 0; q < 100; q++) run("tick(1);{const a=G.news,b=[];for(let i=0;i<a.length&&a[i]!==__nh;i++)b.push(a[i].h);__nh=a[0]||null;if(b.length)__B.push(b)}");
    for (const batch of JSON.parse(run("JSON.stringify(__B)"))) {
      for (const t of batch) {
        const m = /take control of the (.+)$/.exec(t); if (!m) continue; flips++;
        const same = batch.filter(x => x.includes("control of the " + m[1]) || x.includes("control of " + m[1]));
        assert.equal(same.length, 1, "one headline for the change of control of the " + m[1] + ": " + JSON.stringify(same));
      }
    }
  }
  assert.ok(flips >= 2, "the sample includes changes of control: " + flips);
});
