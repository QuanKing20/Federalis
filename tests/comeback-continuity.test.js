const test=require("node:test"),assert=require("node:assert");
const {runtime,ROOT}=require("./lib/desktop-runtime.js");
// The first of these careers that loses its seat within three years; which one does depends on the whole simulation, so it is looked for rather than assumed.
let LOSER=0;
function lost(){for(const sd of LOSER?[LOSER]:[5,6,7,8,9,10,11,12]){const run=runtime(ROOT);run(`render=()=>{};startFresh();newGame({st:"TX",pt:"R",sd:${sd},nm:"Test",start:"office",age:48});MN.on=0;G.intro=0`);
 for(let i=0;i<12&&+run("G.off")>=0;i++)run("G.mm=[];tick(1);G.mm=[];if(G.en)enClose()");if(+run("G.off")===-1){LOSER=sd;return run}}
 assert.fail("no career lost its seat")}
test("the rebuild desk stays open every quarter out of office",()=>{const run=lost();assert.equal(+run("G.off"),-1);let open=0;
 for(let i=0;i<8;i++){run("G.mm=[];tick(1);G.mm=[];if(G.en)enClose()");if(run(`G.sx.st.some(x=>x.k=="out"&&x.open&&x.pend)?1:0`)==1)open++}
 assert.ok(open>=7,"desk open in "+open+" of 8 quarters")});
test("repeating the same job at once pays less than spacing it",()=>{const run=lost();
 const v=run(`(()=>{const a=ooRec("party"),b=ooRec("party");G.n.q+=4;const c=ooRec("party");return [a,b,c].join(",")})()`);assert.equal(v,"1,0.45,1")});
test("the standing line states name recognition",()=>{const run=lost();assert.match(run("ooStand().txt"),/voters know your name/)});
test("county chair run is once a year",()=>{const run=lost();run("oo().org=12");for(let i=0;i<3;i++)run("G.mm=[];tick(1);G.mm=[]");
 const s=()=>run(`(()=>{const x=G.sx.st.find(x=>x.k=="out"&&x.open);if(!x)return"none";sxAsk(x);const a=sxAskOf(x);const o=a.opts.find(o=>o.id=="chair");return o?(o.lock?"locked":"open"):"missing"})()`);
 assert.equal(s(),"open");run(`oo().tried={chair:G.n.q}`);assert.equal(s(),"locked")});
test("different rebuild paths bank different campaign assets",()=>{
 const path=ids=>{const run=lost();for(let q=0;q<7;q++){const id=+run(`(()=>{const x=G.sx.st.find(x=>x.k=="out"&&x.open);return x?x.id:-1})()`);
  if(id>=0){let n=0;for(const w of ids){const ok=run(`(()=>{const x=G.sx.st.find(x=>x.id==${id}),a=sxAskOf(x),o=a&&a.opts.find(o=>!o.lock&&o.id=="${w}");return o?o.id:""})()`);if(ok&&+run("G.cap")>=1){run(`sxDo(${id},"${ok}")`);if(++n>=2)break}}}
  run("G.mm=[];tick(1);G.mm=[]")}
  return JSON.parse(run("JSON.stringify({gnd:oo().gnd||0,nid:G.me.nid,fav:G.me.fav||0})"))};
 const org=path(["party","chair"]),med=path(["paper","adv"]);
 assert.ok(org.gnd>med.gnd+5,"organization path banks ground game: "+JSON.stringify([org,med]));
 assert.ok(med.nid>org.nid+3&&med.fav>org.fav+1,"media path banks name recognition and favorability: "+JSON.stringify([org,med]))});
test("colleagues who back you become endorsements when you run again",()=>{const run=lost();
 assert.equal(+run("ooEndorse()"),0);run("oo().eps=1");const none=+run("ooEndorse()");
 assert.ok(none<=1.5);assert.equal(+run("(()=>{const f=ooStand;ooStand=()=>({al:20,own:[],txt:''});const v=ooEndorse();ooStand=f;return v})()"),1.5)});
