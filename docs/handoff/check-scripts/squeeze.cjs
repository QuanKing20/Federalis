// node squeeze.cjs <path to repo copy>: words broken across lines, or text past the window edge, on all 15 tabs at four window sizes in three careers.
const {chromium}=require('playwright'),path=require('path'),root=process.argv[2],port=+process.argv[3]||30777;
(async()=>{let g;const {openLauncher}=(()=>{try{return require((process.argv[2]+'/tests/helpers/launcher'))}catch(e){return{}}})();
g=await openLauncher();const b=await chromium.launch(),seen=new Set();
const jobs=[["day one with ties",0,1],["year two",7,0],["year four with ties",15,1]];
await Promise.all([[1138,613],[1280,720],[1440,900],[778,745]].map(async([w,h])=>{
 const p=await(await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>console.log(w,'PAGE ERROR',String(e).slice(0,150)));
 await p.goto(g.url);await p.waitForTimeout(800);
 for(const [nm,q,ties] of jobs){
  await p.evaluate(([q,ties])=>{MN.on=0;startFresh();newGame({st:"OH",pt:"D",sd:5,ix:-40,se:"comp",nm:"Jordan Ellis",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;for(let i=0;i<q;i++){if(G.en)enClose();tick(1)}if(G.en)enClose();G.mm=[];QREP=null;
   if(ties){const c=(typeof pch=="function"&&pch())||"SH",M=members(c).filter(m=>!m.P);M[0].rel=60;M[1].rel=-60;G.apH=[50,49];}},[q,ties]);
  for(const n of await p.evaluate(()=>TABS.map(t=>t[0]))){
   await p.evaluate(n=>{tab=n;render()},n);await p.waitForTimeout(350);
   const R=await p.evaluate(()=>{const out=[];const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=tw.nextNode()){const s=t.data.trim();if(s.length<4)continue;const e=t.parentElement,cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||!e.getClientRects().length||e.closest('svg,script,style,[aria-hidden=true]'))continue;
     const re=/[A-Za-z]{4,}/g;let m;while(m=re.exec(t.data)){const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);const T=[...r.getClientRects()].filter(x=>x.width>1).map(x=>x.top);if(T.length&&Math.max(...T)-Math.min(...T)>8){out.push('BROKEN WORD "'+m[0]+'" in "'+s.slice(0,40)+'" .'+e.className);break}
      const q=r.getBoundingClientRect();if(q.width>1&&q.left<innerWidth&&q.right>innerWidth+3&&cs.position!=='fixed'){let o=e,sc=false;while(o=o.parentElement){if(/auto|scroll|hidden|clip/.test(getComputedStyle(o).overflowX)&&o!==document.body&&o!==document.documentElement)sc=true}if(!sc)out.push('PAST EDGE "'+s.slice(0,40)+'" .'+e.className);break}}}
     return[...new Set(out)]});
   for(const x of R){const k=n+x+w;if(!seen.has(k)){seen.add(k);console.log(`${w}x${h} | ${nm} | ${n} | ${x}`)}}}}
 await p.close()}));
console.log('done, findings',seen.size);await b.close();await g.close()})();
