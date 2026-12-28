"use strict";
// Balance: under divided government the NPC executive clears cabinet nominees with the confirming chamber, so posts are not left to acting heads for years.
// Real record: cabinet nominees are almost always confirmed (a rejection is a rare event); before this change about half of all cabinet seats sat empty in divided years.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const {runtime} = require("./desktop-runtime");
const ROOT = path.join(__dirname, "..", "desktop-preview");
test("divided government leaves under a fifth of federal cabinet posts without a confirmed head (was about half)", () => {
  let aq = 0, vac = 0;
  for (const sd of [301, 302, 303, 304, 305, 306]) {
    const run = runtime(ROOT); run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st: "OH", pt: "D", sd, nm: "Bal", start: "office", age: 35 }) + ");G.intro=0;MN.on=0");
    for (let q = 0; q < 100; q++) { const r = JSON.parse(run("tick(1);(()=>{const d=G.prs&&G.prs.p!=(G.ld.USS||{}).maj;let a=0,v=0;if(d)for(const x of ags('F')){a++;if(!x.head)v++}return JSON.stringify([a,v])})()")); aq += r[0]; vac += r[1]; }
  }
  assert.ok(aq > 800, "the sample must include many divided-government quarters: " + aq);
  assert.ok(vac / aq < 0.2, `vacant share in divided quarters ${(100 * vac / aq).toFixed(1)}% must be under 20%`);
});
