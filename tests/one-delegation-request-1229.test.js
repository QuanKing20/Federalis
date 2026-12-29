"use strict";
// A governor's congressional delegation asks once: while the request waits on the desk, no second copy arrives.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("a delegation request that is still open is not sent again", () => {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"safe",nm:"Dana Whitfield",age:44,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;G.n.q=8;setExec("gov",G.me,"won");G.gov.tm=1;G.off=1;G.me.hy={1:0};syncSeat();exStale()`);
  const open = () => run(`G.inbox.filter(i=>i.sub=="deleg"&&i.st=="open").length`);
  // the quarters in which the game's own draw picks this request
  const qs = JSON.parse(run(`(()=>{const L=[];for(let q=8;q<400;q++){G.n.q=q;G.inbox=[];wrAsk();if(G.inbox.some(i=>i.sub=="deleg"))L.push(q)}return JSON.stringify(L)})()`));
  assert.ok(qs.length > 3, "the request comes up, " + qs.length);
  run(`G.inbox=[];G.n.q=${qs[0]};wrAsk()`); assert.equal(open(), 1);
  run(`G.n.q=${qs[1]};wrAsk()`); assert.equal(open(), 1, "still one while it waits");
  run(`G.inbox=[];wrAsk()`); assert.equal(open(), 1, "it can come again once the first is gone");
});
