"use strict";
// A campaign with little money still has moves that visibly build recognition or support. Usage: node candidate-qa/campaign-poor-moves.cjs [root]
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const calib=fs.readFileSync(path.join(__dirname,"campaign-depth-calibration.cjs"),"utf8");
const runtime=new Function("require","process",calib.slice(0,calib.indexOf("const root="))+"\nreturn runtime;")(require,process);
const root=process.argv[2]||"desktop-preview";
let n=0;const ok=(m,f)=>{f();n++;console.log("PASS",m)};
const g=runtime(root),run=s=>g(s),J=s=>JSON.parse(run("JSON.stringify("+s+")"));
run("render=()=>{};startFresh();newGame({st:'OH',pt:'D',sd:3,nm:'Avery Reed',start:'office',age:45})");
run("G.yrs=8;G.me.hi=1;G.me.nid=22;G.n.q=(calNext('gov')-2027)*4-3;G.run='gov';G.camp=null;ensureCamp(1);G.cr=380;G.cap=9");
const S=()=>J("(()=>{const s=cs(G.camp,G.me);return{nid:s.nid,fav:s.fav,gnd:s.gnd,cap:G.cap}})()");
ok("local press raises recognition and favorability by a stated amount, costs a slot, and works once a quarter",()=>{
 const a=S();run("localPress()");const b=S();assert.ok(b.nid-a.nid>=3&&b.fav>a.fav,JSON.stringify([a,b]));assert.equal(b.cap,a.cap-1);assert.match(run("msg"),/name recognition \+\d/i);
 run("localPress()");assert.deepEqual(S(),b);assert.match(run("msg"),/already heard your story/);
 run("G.n.q+=1;localPress()");assert.ok(S().nid>b.nid,"works again next quarter")});
ok("a volunteer weekend raises ground organization and works once a quarter",()=>{
 run("G.n.q+=1");const a=S();run("volunteerDrive()");const b=S();assert.ok(b.gnd-a.gnd>=5,JSON.stringify([a,b]));assert.equal(b.cap,a.cap-1);run("volunteerDrive()");assert.deepEqual(S(),b)});
ok("a record makes local press worth more favorability",()=>{
 run("G.n.q+=1;G.me.acc=[]");const a=S();run("localPress()");const poor=S().fav-a.fav;
 run("G.n.q+=1;G.me.acc=[1,2,3,4].map(i=>({q:0,t:'L'+i,iss:['edu'],ch:'SH'}))");const c=S();run("localPress()");assert.ok(S().fav-c.fav>poor+1,"record "+(S().fav-c.fav)+" vs none "+poor)});
ok("the small flight raises recognition by a visible amount, 2.5 times the exposure per dollar, once a quarter",()=>{
 run("G.n.q+=1;G.cr=380");const a=S();run("adBuy('rec',3)");const b=S();assert.ok(b.nid-a.nid>=.3,JSON.stringify([a,b]));assert.match(run("msg"),/Name recognition \+\d/);
 const q=run("campaignAdQuote(G.camp,'rec',3,'nat',null).reason");assert.match(q,/already ran a small flight/);
 const small=run("adAmt(G.camp,3,'nat')"),mod=run("adAmt(G.camp,0,'nat')");assert.ok((b.nid-a.nid)/small>(2.5*.9)*(2.8/mod)*.5,"per-dollar edge")});
ok("both screens offer the no-money moves",()=>{
 assert.match(run("elActionBlocks(G.camp).filter(b=>b.id==='grass').map(b=>b.buttons).join('')"),/volunteerDrive\(\).*localPress\(\)/s);
 const ids=run("rkMoves(rkData(G.camp)).map(m=>m.k).join(',')");assert.match(ids,/vol/);assert.match(ids,/press/)});
console.log(n+"/5 passed on "+root);
