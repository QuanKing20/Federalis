// In a primary "Since last quarter" names primary measures (points of the primary share), never the general-election terms (found in playthrough B).
const fs=require("fs"),path=require("path");const src=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");const prefix=src.slice(0,src.indexOf("const root="));
const runtime=new Function("require","process",prefix+"\nreturn runtime;")(require,process);const root=path.join(__dirname,"..",process.argv[2]||"desktop-preview");
const run=runtime(root);run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:77,nm:'Gordon Hale',start:'office',age:52,se:'safe'});G.yrs=8;setExec('gov',G.me,'won');G.off=1;G.run='gov';campTick();G.cash=0;cdAsk('pres');cdFile('pres')");
let fail=[],ok=0;const chk=(c,m)=>{if(c)ok++;else fail.push(m)};
const general=["partisan lean","economic mood","incumbency","ideology fit","the economy"];
let seen=0;
for(let i=0;i<4;i++){run("nq(1)");const mv=JSON.parse(run("JSON.stringify((G.camp.mv||[]).map(m=>m[0]))")),inP=run("G.camp.ph==='prim'&&!G.camp.out");
 if(!inP)break;seen+=mv.length;chk(mv.every(n=>!general.includes(String(n).toLowerCase())),"general-election term in a primary: "+mv.join(","));
 const html=run("(()=>{G.tab&&0;const d=rkData();return rkWhy(d)})()");chk(!/Partisan lean|Biggest factors/.test(html),"primary explanation still quotes the general election: "+html.slice(0,160));
 if(mv.length)chk(/points of your primary share/.test(html),"movers are not named in primary share points: "+html.slice(0,160))}
chk(seen>0,"no primary movers were produced to check");
console.log(ok+" checks passed");if(fail.length){console.error("FAIL: "+fail.join("; "));process.exit(1)}
