'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {ROOT,runtime}=require('./lib/desktop-runtime');
const source=fs.readFileSync(path.join(ROOT,'src','energy.js'),'utf8');
const parser=fs.readFileSync(path.join(ROOT,'src','parser.js'),'utf8');
const pct=parser.match(/function pctOf\(c\)\{[^\n]+\}/)?.[0];
const ens=source.match(/const ENS=\[[^\]]+\]/)?.[0];
assert.ok(pct&&ens);
const parseEnergy=new Function('const PARSERS=[];'+ens+';'+pct+'\n'+source.slice(source.indexOf('const ENSRC='))+'\nreturn PARSERS[0]')();
const inputs=[['streamline nuclear permits by 0 percent',null],['streamline nuclear permits by 0.0 percent',null],['streamline nuclear permits',.3],['streamline nuclear permits by 20 percent',.2],['streamline nuclear permits by 70 percent',.7],['streamline nuclear permits by 80 percent',.7]];
for(const [state,party] of [['OH','D'],['TX','R']])for(const fed of [false,true]){
 const ctx={cur:{$fed:fed,id:state,p:party},dn:false};
 for(const replay of [false,true])for(const [input,expected] of inputs){
  test(state+' '+(fed?'federal':'state')+' '+(replay?'fixture replay':'direct')+' '+input,()=>{
   const data=replay?JSON.parse(JSON.stringify(ctx)):ctx,before=JSON.stringify(data),out=parseEnergy(input,data);
   if(expected===null){assert.ok(out?.why);assert.equal(out.P,undefined)}else{assert.equal(out?.P?.[0]?.d,expected);assert.equal(out.P[0].t,'epermit');assert.deepEqual(out.P[0].srcs,['nuc'])}
   assert.equal(JSON.stringify(data),before);
  });
 }
 test(state+' '+(fed?'federal':'state')+' jurisdiction',()=>{const out=parseEnergy('streamline solar permits by 20 percent',ctx);if(fed)assert.ok(out?.why);else assert.deepEqual(out?.P?.[0]?.srcs,['sol'])});
}
for(const [st,pt,sd] of [['OH','D',42],['TX','R',43]])test('native '+st+' permit amount across save/load',()=>{
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0',{st,pt,sd,nm:'Energy QA',start:'citizen',age:45});
 const read="JSON.stringify([false,true].map(fed=>['streamline nuclear permits by 0%','streamline nuclear permits by 0.0 percent','streamline nuclear permits by 20%','streamline nuclear permits'].map(c=>parse(c,G.S[G.home],fed))))";
 const before=run('saveText()'),rng=run('R'),first=run(read);
 for(const row of JSON.parse(first)){
  for(const out of row.slice(0,2)){assert.ok(out.bad.length);assert.equal(out.P.length,0)}
  assert.equal(row[2].P[0].t,'epermit');assert.equal(row[2].P[0].d,.2);
  assert.equal(row[3].P[0].t,'epermit');assert.equal(row[3].P[0].d,.3);
 }
 assert.equal(run('R'),rng);assert.equal(run('saveText()'),before);
 assert.equal(run('loadText(__qaData)',before),true);
 const afterLoad=run('saveText()'),afterRng=run('R');assert.equal(run(read),first);assert.equal(run('saveText()'),afterLoad);assert.equal(run('R'),afterRng);
});
