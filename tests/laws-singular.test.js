// One law, one provision: the lawbook must not say "1 Records" or "the 1 provisions".
const test = require("node:test"), assert = require("node:assert");
const { runtime, ROOT } = require("./desktop-runtime.js");
test("the lawbook uses singular words for a count of one", () => {
  const run = runtime(ROOT);
  run('render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:1,nm:"T",start:"office",age:40});MN.on=0;G.intro=0;G.n.q=5;G.en=null');
  // A recorded Ohio law with one active provision. Economic changes can alter which laws pass.
  run('G.S[G.home].laws=[__qaData]', {
    id:53, title:"[Federal] Fast-track permits for construction and housing", q:5, st:"active", fed:1, fid:19, ord:1,
    items:[{p:{t:"reg",d:-1,len:12,o:1},st:"active",start:5,end:17,rt:{qa:0},out:{},fed:1}]
  });
  const L = +run("(G.S[G.home].laws||[]).length"), P = +run("G.S[G.home].laws.reduce((a,l)=>a+l.items.length,0)");
  assert.equal(L, 1, "fixture: exactly one law"); assert.equal(P, 1, "fixture: exactly one provision");
  const chart = run("cpLawsH()");
  assert.match(chart, /What became of the 1 provision</); assert.doesNotMatch(chart, /1 provisions/);
  const reg = run("lawRecordHead(G.S[G.home].laws,null,false)");
  assert.match(reg, /<small>Record<\/small>/); assert.match(reg, /<small>Provision in force<\/small>/);
  run("G.S[G.home].laws.push({...G.S[G.home].laws[0],id:54,fid:20})");
  assert.match(run("cpLawsH()"), /What became of the 2 provisions</);
  const plural = run("lawRecordHead(G.S[G.home].laws,null,false)");
  assert.match(plural, /<small>Records<\/small>/);
  assert.match(plural, /<small>Provisions in force<\/small>/);
});
