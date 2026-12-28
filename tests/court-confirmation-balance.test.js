"use strict";
// Balance: under divided government the NPC executive clears court nominees with the confirming chamber.
// Real record (Senate.gov): of 165 Supreme Court nominations, 12 were rejected by vote and 22 failed in all. Before this change 42% of NPC court nominations ended in a failed vote and a federal seat sat vacant 24% of the time.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const {runtime} = require("./desktop-runtime");
const ROOT = path.join(__dirname, "..", "desktop-preview");
test("NPC court nominations rarely end in a failed vote (was 42% of outcomes) and federal seats are vacant under 16% of quarters (was 24%)", () => {
  let conf = 0, fail = 0, vq = 0, qs = 0;
  for (const sd of [401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416]) {
    const run = runtime(ROOT); run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st: "OH", pt: "D", sd, nm: "Bal", start: "office", age: 35 }) + ");G.intro=0;MN.on=0;var __K={seen:new Set(),conf:0,fail:0,vq:0}");
    for (let q = 0; q < 120; q++) run("tick(1);for(const v of G.ct.vac)if(v.lv=='F')__K.vq++;for(const n of G.news.slice(0,6)){if(__K.seen.has(n))continue;__K.seen.add(n);if(/confirmed to the U\\.S\\./.test(n.h))__K.conf++;if(/nomination to the U\\.S\\..* fails|rejects a second|Vacancy on the U\\.S\\./.test(n.h))__K.fail++}");
    const k = JSON.parse(run("JSON.stringify({conf:__K.conf,fail:__K.fail,vq:__K.vq})")); conf += k.conf; fail += k.fail; vq += k.vq; qs += 120;
  }
  assert.ok(conf >= 25, "enough confirmations in the sample: " + conf);
  assert.ok(fail / (fail + conf) < 0.25, `failed votes ${fail} of ${fail + conf} must be under 25%`);
  assert.ok(vq / qs < 0.16, `vacant share ${(100 * vq / qs).toFixed(1)}% must be under 16%`);
});
