'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {ROOT,runtime}=require('./desktop-runtime');
const util=fs.readFileSync(path.join(ROOT,'src','util.js'),'utf8');
const source=fs.readFileSync(path.join(ROOT,'src','politics.js'),'utf8');
const make=new Function(util+'\nconst bi=()=>0,stat=()=>0,rev=()=>100,beliefTerm=()=>[.3,0],pvOf=()=>[],lawfulTax=(s,P)=>P,noCut=()=>false,liveCut=(s,P)=>P,realSize=(s,P)=>P;'+source+`
return (seed,q,offset,mode,named)=>{
 G={n:{q},bid:1};R=seed;const floor=MWFLOOR(),mw=offset==='lower'?1.15*floor:floor+offset;
 const names=mode==='wider'?['Wage Uniformity Act','Rural Broadband Act']:mode==='other'?['Rural Broadband Act']:['Wage Uniformity Act'];
 const ex=new Set(BL.map(c=>c[0]).filter(t=>!names.includes(t))),s={mw,u:4},sp=named?{id:12,p:'R',ideo:.7}:{id:-1,p:'R'};
 const before=JSON.stringify(s),bill=genBill(s,.7,sp,ex,null,'S');
 return {floor,mw,bill,seed:R,bid:G.bid,unchanged:JSON.stringify(s)===before};
};`)();
for(const [seed,q] of [[42,0],[43,24],[703,80]])for(const named of [false,true]){
 for(const [offset,allowed] of [[-1,false],[0,false],['lower',false],[1,false],[1.8,true],[2.5,true],[2.51,false],[7.75,false]])for(const mode of ['only','wider']){
  test(`seed ${seed} q${q} ${named?'named':'background'} ${offset} ${mode}`,()=>{
   const args=[seed,q,offset,mode,named],out=make(...args);
   if(allowed){assert.equal(out.bill.t,'Wage Uniformity Act');assert.equal(out.bill.p[0].lvl,out.floor);assert.equal(out.bill.p[0].d,out.floor-out.mw)}
   else if(mode==='only'){assert.equal(out.bill,null);assert.equal(out.bid,1)}
   else assert.equal(out.bill.t,'Rural Broadband Act');
   assert.equal(out.unchanged,true);assert.deepEqual(make(...JSON.parse(JSON.stringify(args))),out);
  });
 }
 test(`seed ${seed} ${named?'named':'background'} unrelated agenda unchanged`,()=>{
  const out=make(seed,q,0,'other',named);assert.equal(out.bill.t,'Rural Broadband Act');assert.equal(out.bid,2);assert.equal(out.unchanged,true);
 });
}
for(const [st,pt,sd] of [['OH','D',42],['TX','R',43]])test('native '+st+' wage agenda across save/load',()=>{
 const run=runtime(ROOT);
 run('render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0',{st,pt,sd,nm:'Wage agenda QA',start:'citizen',age:45});
 const snapshot=run('saveText()');
 const read=`JSON.stringify((()=>{const h=h0(),m=members('SH').find(x=>!x.P),floor=MWFLOOR(),rows=[];
 for(const offset of [0,1.8,2.5,7.75])for(const wider of [false,true]){
 const names=wider?['Wage Uniformity Act','Rural Broadband Act']:['Wage Uniformity Act'];
 const ex=new Set(BL.map(c=>c[0]).filter(t=>!names.includes(t))),s=Object.assign(Object.create(h),{mw:floor+offset});
 const bill=genBill(s,m.ideo,m,ex,null,'S');rows.push({offset,wider,title:bill?.t||null,p:bill?.p[0]||null});
 }return {rows,R,bid:G.bid}})())`;
 const first=run(read),out=JSON.parse(first);
 for(const row of out.rows){
  if(row.offset===1.8||row.offset===2.5){assert.equal(row.title,'Wage Uniformity Act');assert.ok(row.p.d<0)}
  else assert.equal(row.title,row.wider?'Rural Broadband Act':null);
 }
 assert.equal(run('loadText(__qaData)',snapshot),true);
 assert.equal(run(read),first);
});
