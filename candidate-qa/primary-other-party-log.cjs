// A presidential primary in the player's party must not log the other party's endorsements (found in playthrough B: Democratic leaders
// reported backing the Republican "sitting member").
const fs=require("fs"),path=require("path");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");const prefix=src.slice(0,src.indexOf("const root="));
const runtime=new Function("require","process",prefix+"\nreturn runtime;")(require,process);const root=path.join(__dirname,"..",process.argv[2]||"desktop-preview");
let bad=0,seen=0;
for(let sd=1;sd<=6;sd++){const run=runtime(root);run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:"+(300+sd)+",nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();G.cash=0;cdAsk('pres');cdFile('pres');G.me.rel=0;for(let i=0;i<3;i++)nq(1)");
 const L=JSON.parse(run("JSON.stringify(G.camp?G.camp.log.map(l=>l.t):[])")),other=JSON.parse(run("JSON.stringify(G.camp?G.camp.hop.R.map(c=>c.nm):[])"));
 L.filter(t=>/ endorses /.test(t)).forEach(t=>{seen++;if(other.some(n=>t.endsWith("endorses "+n)||t.includes("endorses "+n+",")))bad++})}
console.log(seen+" endorsement lines; "+bad+" for the other party's candidates");
if(!seen){console.error("FAIL: no endorsement lines to check");process.exit(1)}
if(bad){console.error("FAIL");process.exit(1)}console.log("1 checks passed");
