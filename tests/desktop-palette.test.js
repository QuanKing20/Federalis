"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");

test("map and chart labels clear 4.5:1 on midtones, sector colors and political lean", () => {
  const run = runtime(ROOT);
  const low = run(`(()=>{
 const fills=["#d6a84a","#6fbf8a","#e0925f","#5f9bd1","#8fb8d8","#d0605e","#b48ad9","#8a8f99","#c8c06a","#33414d","#86bba0","#d68b82"];
 for(let i=0;i<256;i++)fills.push("rgb("+i+","+i+","+i+")");
 for(let i=-100;i<=100;i++)fills.push(col(i,"lean"));
 const bad=[];
 for(const fill of fills){
 const f=relLum(cssRgb(fill))+.05;
 for(const ink of [chartInk(fill),mapInk(fill)===" dk"?"#000":"#fff"]){
 const t=relLum(cssRgb(ink))+.05;
 if(Math.max(f,t)/Math.min(f,t)<4.5)bad.push([fill,ink]);
 }
 }
 return JSON.stringify(bad)})()`);
  assert.deepEqual(JSON.parse(low), []);
});
test("industry labels use their own foreground for normal and stacked layouts", () => {
  const run = runtime(ROOT);
  const html = run(
    'stackBarH([[90,"#d6a84a","Industry"],[10,"#33414d","Other"]])',
  );
  assert.match(html, /--chart-ink:#0f1720;background:#d6a84a/);
  assert.match(html, /--chart-ink:#f2ede0;background:#33414d/);
  assert.match(html, /<em style="color:#0f1720">Industry/);
});
