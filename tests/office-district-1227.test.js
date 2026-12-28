"use strict";
// Office: the district card shows a lean meter whose marker and label match the stored lean, and the people who matter get large faces.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("district lean meter matches the district lean; relationship faces are 64px", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"comp",nm:"Dana Whitfield",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;MN.on=0`);
  for (const dl of [12, -30, 0, 2]) {
    const h = run(`(()=>{G.me.dl=${dl};G.me.dst.dl=${dl};return distH()})()`);
    const mg = Math.abs(Math.round(dl)), say = mg ? `${dl > 0 ? "D" : "R"}+${mg}` : "Even";
    assert.ok(h.includes(`<b class="dl-say">${say}</b>`), `label for ${dl}`);
    const pos = +(h.match(/class="dl-mark" style="left:([\d.]+)%/) || [])[1];
    assert.ok(Math.abs(pos - (50 + dl / 1.7)) < 0.1, `marker for ${dl}`);
  }
  const o = run(`(()=>{const h=officePeopleH(),m=members("SH").find(x=>h.includes("openPro("+x.id+")"));return{h,ok:!!m,p:m?portrait(m,64,"office-person-face"):""}})()`);
  assert.ok(o.ok, "the panel lists real members");
  assert.ok(o.h.includes(o.p), "a listed person's own portrait is drawn at 64px");
});
