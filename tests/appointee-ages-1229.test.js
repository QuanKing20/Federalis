"use strict";
// The ages work and the presidency work joined: department heads and nominees drawn from the presidency's job lists
// are old enough for the job they are said to have held, and their biography never prints a job that does not fit.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const start = (st, sd) => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:${sd},ix:0,se:"comp",nm:"Dana Whitfield",age:40,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0`); return run; };
test("every department head and nominee is old enough for the earlier job on their record", () => {
  for (const [st, sd] of [["OH", 7], ["GA", 10]]) {
    const r = JSON.parse(start(st, sd)(`JSON.stringify((()=>{const o=[];for(const l of ["F","S"]){for(const a of ags(l))if(a.head!=null&&who(a.head))o.push(who(a.head));for(const id of Object.keys(XJOB))for(let i=0;i<4;i++)o.push(xcand(l,id,"D"))}return o.map(m=>({nm:m.nm,job:m.job,first:ageOf(m)-Math.floor(m.yrs||0),min:(LFJ[m.job]||[])[0]}))})())`));
    assert.ok(r.length > 60, "drew " + r.length + " people");
    assert.deepEqual(r.filter(x => !x.min || x.first < x.min), []);
  }
});
test("an appointee from an older career whose job does not fit their age gets the fitting description", () => {
  const b = start("OH", 7)(`(()=>{const m=xcand("F","edu","D");m.job="school superintendent";m.yrs=2;bornAt(m,30);m.fw=careerYear()-2;return JSON.stringify([jobSay(m),apptBio(m)])})()`), [say, bio] = JSON.parse(b);
  assert.notEqual(say, "school superintendent");
  assert.ok(bio.includes(say) && !bio.includes("school superintendent"), say + " | " + bio);
});
