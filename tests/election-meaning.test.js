"use strict";
// After each presidential election the news says what the balance of power means, and it matches the actual balance.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const {runtime} = require("./desktop-runtime");
const ROOT = path.join(__dirname, "..", "desktop-preview");


test("every presidential election night adds a plain statement of who governs and what it means, matching the real balance", () => {
  const run = runtime(ROOT); run("render=()=>{};startFresh();newGame(" + JSON.stringify({ st: "OH", pt: "D", sd: 901, nm: "Reg", start: "office", age: 35 }) + ");G.intro=0;MN.on=0;var __H=[],__nh=null");
  let checked = 0;
  for (let q = 0; q < 44; q++) {
    run("tick(1);var __N=[];{const a=G.news;for(let i=0;i<a.length&&a[i]!==__nh;i++){__H.push(a[i].h+'|'+a[i].b);if(/^(Democrats|Republicans) (take unified|keep control)|^Divided government/.test(a[i].h))__N.push(a[i].h)}__nh=a[0]||null}");
    const n = JSON.parse(run("JSON.stringify(__N)"));
    if (n.length) {
      const st = JSON.parse(run("JSON.stringify({P:G.prs.p,H:G.ld.USH.maj,S:G.ld.USS.maj,rg:G.rg})")), uni = st.P === st.H && st.P === st.S;
      assert.equal(/unified|keep control/.test(n[0]), uni, "statement matches the balance: " + n[0] + " " + JSON.stringify(st));
      assert.equal(st.rg, uni ? "u" + st.P : "d"); if (uni) assert.ok(n[0].startsWith(st.P === "D" ? "Democrats" : "Republicans"), n[0]);
      checked++;
    }
  }
  assert.ok(checked >= 3, "three presidential elections checked: " + checked);
});
