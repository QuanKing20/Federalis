// A state senator is a state official: the Economy and Courts tabs open on the state, as for a state representative or governor.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const game = off => { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;G.off=${off};syncSeat();ESUA=null;CTA=null`); return run; };
test("state senators open Economy on their state and Courts on state courts; U.S. members open on the nation", () => {
  for (const [off, eco, ct] of [[0, "st", "S"], [3, "st", "S"], [4, "ov", "F"], [5, "ov", "F"]]) {
    const run = game(off);
    run("vEc();vCt()");
    assert.equal(run("ESUB"), eco, "Economy sub-tab for office " + off);
    assert.equal(run("CTV"), ct, "Courts level for office " + off);
  }
});
