'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {ROOT,runtime}=require('./lib/desktop-runtime');
const source=fs.readFileSync(path.join(ROOT,'src','parser.js'),'utf8');
// Isolate the generic parser and its real validation/date handling. Native careers below exercise all parser extensions.
const prelude="const STATE_TAX_POLICY_RANGE={},MW_POLICY_RANGE=[7.25,30],PARSERS=[],elOf=()=>({}),G={home:'OH',n:{q:0}},PROV={reg:{sup:'full'}},stat=()=>0,rev=()=>100,natView=s=>({...s,$fed:true});";
const parse=new Function(prelude+source+'\nreturn parse;')();
const cases=[
 ['tighten regulations to 5 points',4,null],['loosen regulations to 3 points',4,null],['loosen regulations to 0 points',4,null],
 ['tighten regulations to five points',4,null],['loosen regulations to 3 points in 2 years',4,null],
 ['tighten regulations by 0 points',4,null],['loosen regulations by 0.0 points',4,null],
 ['tighten regulations by 0.001 points',4,null],['abolish regulations',0,null],
 ['tighten regulations by 2 points',4,2],['loosen regulations by 1 point',4,-1],
 ['tighten regulations',4,2],['tighten major regulations',4,3],['abolish regulations',4,-4],
 ['tighten regulations by 6 points',4,null],['loosen regulations by 5 points',4,null],
 ['tighten regulations by 2 points for 2 years',4,2,8]
];
for(const fed of [false,true])for(const replay of [false,true])for(const [t,reg,d,len] of cases){
 test((fed?'federal':'state')+' '+(replay?'fixture replay':'direct')+' '+t+' at '+reg,()=>{
  let s={reg,tx:{},mw:10,sp:{}};if(replay)s=JSON.parse(JSON.stringify(s));
  const before=JSON.stringify(s),o=parse(t,s,fed);
  if(d===null){assert.equal(o.P.length,0);assert.equal(o.bad.length,1);assert.ok(o.bad[0].why)}
  else{assert.equal(o.bad.length,0);assert.equal(o.P.length,1);assert.equal(o.P[0].t,'reg');assert.equal(o.P[0].d,d);if(len!==undefined)assert.equal(o.P[0].len,len)}
  assert.equal(JSON.stringify(s),before);
 });
}
for(const [st,pt,sd] of [['OH','D',42],['TX','R',43]])test('native '+st+' regulation drafting across save/load',()=>{
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0',{st,pt,sd,nm:'Regulation QA',start:'citizen',age:45});
 const read="JSON.stringify([false,true].map(fed=>{const s=G.S[G.home],reg=(fed?natView(s):s).reg,dir=reg<=9?'tighten':'loosen',expected=dir==='tighten'?1:-1;return{expected,outputs:['tighten regulations to 5 points','loosen regulations to 3 points','loosen regulations to 0 points','tighten regulations by 0 points','loosen regulations by 0.0 points',dir+' regulations by 1 point'].map(t=>parse(t,s,fed))}}))";
 const before=run('saveText()'),rng=run('R'),first=run(read);
 for(const row of JSON.parse(first)){
  for(const out of row.outputs.slice(0,5)){assert.ok(out.bad.length);assert.equal(out.P.length,0)}
  const out=row.outputs[5];assert.equal(out.bad.length,0);assert.equal(out.P[0].t,'reg');assert.equal(out.P[0].d,row.expected);
 }
 assert.equal(run('R'),rng);assert.equal(run('saveText()'),before);
 assert.equal(run('loadText(__qaData)',before),true);
 const afterLoad=run('saveText()'),afterRng=run('R');assert.equal(run(read),first);assert.equal(run('saveText()'),afterLoad);assert.equal(run('R'),afterRng);
});
