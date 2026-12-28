// The schedule strip must show the primary in the quarter the engine resolves it (found in playthrough B: strip said Q2 2028, Ohio's primary resolved in Q1 2028).
const fs=require("fs"),path=require("path");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");const prefix=src.slice(0,src.indexOf("const root="));
const runtime=new Function("require","process",prefix+"\nreturn runtime;")(require,process);const root=path.join(__dirname,"..",process.argv[2]||"desktop-preview");
let n=0,bad=[],early=0;
for(const st of ["OH","TX","CA","NH","NY","IA","MI","GA"]){const run=runtime(root);
 run("render=()=>{};startFresh();newGame({st:'"+st+"',pt:'D',sd:91,nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();G.cash=0;cdAsk('pres');cdFile('pres')");
 if(!run("!!G.camp&&G.camp.ph==='prim'")){bad.push(st+": no campaign");continue}
 const shown=run("qlab(rkPhase(G.camp).steps[1][1])"),shownLeft=run("rkPhase(G.camp).left");let resolved="",guard=0,qBefore=run("G.n.q");
 while(guard++<12&&run("G.camp&&G.camp.ph==='prim'")){run("nq(1)")}
 const res=run("G.camp&&G.camp.log.find(l=>/primary|nominations settled/.test(l.t))?qlab(G.camp.log.find(l=>/nominations settled|primary/.test(l.t)).q):''");
 const lg=run("G.camp.log.map(l=>l.t).join(' | ')");if(!/early states vote next quarter/.test(lg)||!/early states begin voting/.test(lg))bad.push(st+": no early-states warning in the log");
 n++;if(shown!=='Q2 2028')bad.push(st+': presidential primary shown in '+shown+', expected Q2 2028 for every state');if(shown!==res)bad.push(st+": strip "+shown+" but resolved "+res);else if(run("G.camp.log.some(l=>/nominations settled/.test(l.t))&&1")&&shownLeft!==run("1*("+run("G.camp.log.find(l=>/nominations settled/.test(l.t)).q")+")-"+qBefore))bad.push(st+": quarters left "+shownLeft)}
console.log(n+" states checked");if(bad.length||n<6){console.error("FAIL "+bad.join("; "));process.exit(1)}console.log("1 checks passed");
