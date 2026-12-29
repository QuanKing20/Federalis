"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { runtime, ROOT } = require("./desktop-runtime.js");
test("player relinking follows deep career arrays, respects seat identities and terminates on cycles", () => {
  const run = runtime(ROOT);
  const result = run(`(()=>{
 const me={P:1,id:0,nm:"Lee"},copy=()=>({...me}),seat={...me,dist:3,cls:1};
 const branches=Array.from({length:2000},()=>({records:[copy(),null,{member:copy()}]}));
 G={me,branches,seat,other:{...me,nm:"Sam"},federal:{...me,st:"CA"}};
 me.friend={candidate:copy()};branches[0].parent=G;branches[1].loop=branches[1];
 relinkMe();
 return branches.every(r=>r.records[0]===me&&r.records[2].member===me)&&me.friend.candidate===me&&G.seat===seat&&G.other!==me&&G.federal!==me&&branches[0].parent===G;
 })()`);
  assert.equal(result, true);
});
test("reload preserves every saved field after repeated player relinking", () => {
  const run = runtime(ROOT);
  run(
    'render=()=>{};startFresh();newGame({st:"TX",pt:"R",ix:55,se:"safe",sd:861277,nm:"Alex Lee",age:40});MN.on=0;G.intro=0',
  );
  for (let i = 0; i < 3; i++) {
    run("tick(true)");
    assert.ok(
      run(
        "(()=>{const text=saveText();return loadText(text)&&saveText()===text})()",
      ),
    );
  }
});
