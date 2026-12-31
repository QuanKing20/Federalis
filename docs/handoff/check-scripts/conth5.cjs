const O=require('/tmp/f5wt/tests/desktop-hourly-harness'),N=require('/tmp/hot/tests/desktop-hourly-harness');
for(const [st,pt,sd] of [["OH","D",5],["TX","R",11],["CA","D",3],["VT","R",8]]){
 const a=O.newGame(st,pt,sd);a.run("render=function(){}");a.run("for(let i=0;i<9;i++){tick(1);if(G.en)G.en.seen=1}");const t=a.run("saveText()");
 const b=N.newGame(st,pt,sd+50);b.run("render=function(){}");
 const ok=b.run("loadText("+JSON.stringify(t)+")");
 const f="(()=>{const s=G.S[G.home],n=Object.values(G.S);const r=x=>+x.toFixed(2),av=k=>r(n.reduce((a,z)=>a+z[k],0)/n.length);return [G.n.q,'u',r(s.u),'pov',r(s.pov),'home',r(s.h),'mw',r(s.mw),'rearrest',s.jx?r(s.jx.rr):'-','US u',av('u'),'max u',r(Math.max(...n.map(z=>z.u))),'pov',av('pov'),'debt/GDP',G.F&&G.F.debt&&G.n.gdp?r(G.F.debt/G.n.gdp):'-','bad',n.filter(z=>!['u','pov','h','w'].every(k=>Number.isFinite(z[k]))).length].join(' ')})()";
 console.log(st,pt,'loaded',ok,'|',b.run(f));let err='';try{b.run("for(let i=0;i<40;i++){tick(1);if(G.en)G.en.seen=1}")}catch(e){err=e.message}
 console.log('  ten years on, new |',b.run(f),err);
 const c=O.newGame(st,pt,sd+50);c.run("render=function(){}");c.run("loadText("+JSON.stringify(t)+")");c.run("for(let i=0;i<40;i++){tick(1);if(G.en)G.en.seen=1}");console.log('  ten years on, old |',c.run(f));}
