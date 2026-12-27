// A player who started in office in 2027 and won re-election in 2028 "won" in 2028; the road timeline must not say their career began then.
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
test("the road timeline says Won, not Began, for a re-election by someone who started in office", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:5,nm:"T",start:"office",age:40});MN.on=0;G.intro=0');
  run('G.me.dl=45;if(G.me.dst)G.me.dst.dl=45;for(let i=0;i<8;i++){G.me.dl=45;if(G.camp)G.camp.dl=45;try{G.mm=[];tick(1);G.en=null}catch(e){}}');
  assert.equal(+run("G.off"), 0, "the player kept the seat");
  const h = run("cpCareerH()");
  assert.match(h, /<time>Won 2028<\/time>/); assert.doesNotMatch(h, /Began 2028/);
});
