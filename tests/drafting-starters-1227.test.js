"use strict";
// Starter bills lead the Drafting desk: each card shows the committee chair's own portrait, a vote bar that matches the whip count, and the chamber control line.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("starter cards show the chair, a vote bar equal to the whip count, and the chamber line once", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"comp",nm:"Dana Whitfield",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;MN.on=0`);
  const v = JSON.parse(run("JSON.stringify(starterIdeas().map(x=>({yy:x.yy,tot:x.tot,cid:x.c&&x.c.id,me:!!(x.c&&x.c.me)})))"));
  assert.ok(v.length >= 2, "at least two starter bills");
  const h = run("starterH()");
  assert.equal((h.match(/class="dfstart-card"/g) || []).length, v.length);
  const widths = [...h.matchAll(/class="(?:win|lose)" style="width:(\d+)%"/g)].map(m => +m[1]);
  assert.deepEqual(widths, v.map(x => Math.round(x.yy / x.tot * 100)), "bar widths are the Yea share");
  for (const x of v) { if (!x.me) { assert.ok(x.cid != null, "chair id is carried"); assert.ok(h.includes(run(`portrait(who(${x.cid}),44)`)), "the chair's own portrait"); } }
  assert.equal((h.match(/hold the State House|hold the House/g) || []).length, 1, "control line appears in the starter block");
  const page = run("vD()");
  assert.equal((page.match(/class="m dfctl"/g) || []).length, 1, "the chamber control line is on the desk exactly once");
  assert.ok(page.indexOf("dfstart") < page.indexOf('id="ttl"'), "starter bills come before the title field");
});
