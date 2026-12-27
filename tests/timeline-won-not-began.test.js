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

for(const [cit,year,label] of [[0,2027,"Began"],[0,2028,"Won"],[1,2028,"Began"],[2,2030,"Began"]])test("historical timeline label preserves origin "+cit+" "+year,()=>{
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame({st:"TX",pt:"R",sd:43,nm:"Timeline Tester",start:"office",age:40});MN.on=0;G.intro=0');
 run(`G.me.cit=${cit};G.ms=[{k:"test-win",q:"Q4 ${year}",t:"Won the legislative seat race"},{k:"test-win2",q:"Q4 ${year+2}",t:"Won the legislative seat race"}]`);
 const save=run("saveText()"),rng=run("R");
 const html=run("cpCareerH()");
 assert.ok(html.includes("<time>"+label+" "+year+"</time>"));assert.match(html,/re-elected once/);
 assert.equal(run("saveText()"),save);assert.equal(run("R"),rng);
 run("loadText(saveText())");
 assert.equal(run("cpCareerH()"),html);assert.equal(run("saveText()"),save);
});
