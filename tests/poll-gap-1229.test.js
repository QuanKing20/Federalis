"use strict";
// The result says "49.4% in the poll, 46.4% in the vote": the distance beside it must be what a player gets by subtracting those two, 3.0 and not 2.9.
const test = require("node:test"), assert = require("node:assert/strict");
const g = require("../tools/qa/play/preview-load").previewLoader()();
const gap = (poll, share) => g.run(`pollGap({myPoll:${poll},myShare:${share}})`), shown = (poll, share) => [poll, share].map(x => +g.run(`f1(${x})`));
test("the distance between poll and vote equals the two shown figures subtracted", () => {
  assert.deepEqual(shown(49.36, 46.43), [49.4, 46.4]); assert.equal(gap(49.36, 46.43), -3);
  for (let i = 0; i < 2000; i++) { const p = 30 + (i * 7.3137) % 40, s = 30 + (i * 3.7719) % 40, [a, b] = shown(p, s); assert.equal(gap(p, s).toFixed(1).replace("-0.0", "0.0"), (b - a).toFixed(1).replace("-0.0", "0.0"), p + " " + s); }
  assert.equal(gap("null", 46), null);
});
test("the line on the Elections screen says it", () => {
  g.run(`render=()=>{};newGame({st:"OH",pt:"D",sd:5,nm:"A B",start:"office",age:40});G.mm=[]`);
  const out = g.run(`(()=>{G.en={w:"C D",wp:"R",yr:2028,mine:1,k:"seat",myPoll:49.36,myShare:46.43,shares:{D:.4643,R:.5357,I:0},names:{D:"A B",R:"C D"}};return officialH()})()`);
  assert.match(out.replace(/<[^>]+>/g, ""), /had you at 49\.4%; you finished at 46\.4%, 3\.0 points behind the polling/);
});
