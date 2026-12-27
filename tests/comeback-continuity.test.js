const test=require("node:test"),assert=require("node:assert");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
function lost(){const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"TX",pt:"R",sd:5,nm:"Test",start:"office",age:48});MN.on=0;G.intro=0`);
 for(let i=0;i<12&&+run("G.off")>=0;i++)run("G.mm=[];tick(1);G.mm=[];if(G.en)enClose()");return run}
test("the rebuild desk stays open every quarter out of office",()=>{const run=lost();assert.equal(+run("G.off"),-1);let open=0;
 for(let i=0;i<8;i++){run("G.mm=[];tick(1);G.mm=[];if(G.en)enClose()");if(run(`G.sx.st.some(x=>x.k=="out"&&x.open&&x.pend)?1:0`)==1)open++}
 assert.ok(open>=7,"desk open in "+open+" of 8 quarters")});
test("repeating the same job at once pays less than spacing it",()=>{const run=lost();
 const v=run(`(()=>{const a=ooRec("party"),b=ooRec("party");G.n.q+=4;const c=ooRec("party");return [a,b,c].join(",")})()`);assert.equal(v,"1,0.45,1")});
test("the standing line states name recognition",()=>{const run=lost();assert.match(run("ooStand().txt"),/voters know your name/)});
test("county chair run is once a year",()=>{const run=lost();run("oo().org=12");for(let i=0;i<3;i++)run("G.mm=[];tick(1);G.mm=[]");
 const s=()=>run(`(()=>{const x=G.sx.st.find(x=>x.k=="out"&&x.open);if(!x)return"none";sxAsk(x);const a=sxAskOf(x);const o=a.opts.find(o=>o.id=="chair");return o?(o.lock?"locked":"open"):"missing"})()`);
 assert.equal(s(),"open");run(`oo().tried={chair:G.n.q}`);assert.equal(s(),"locked")});
