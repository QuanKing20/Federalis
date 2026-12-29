// The campaign plans must be readable at a glance: one short line, a gain and a cost in large figures, the sentences behind Why.
// The large figures must be the ones the plan itself computes, not a second estimate.
const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),qa=path.join(__dirname,"..","candidate-qa","campaign-depth-calibration.cjs"),src=fs.readFileSync(qa,"utf8");
// The desktop game itself (desktop-preview), loaded the way the campaign checks in candidate-qa load it.
const runtime=new Function("require","process",src.slice(0,src.indexOf("const root="))+"\nreturn runtime;")(require,process),load=()=>({run:runtime(path.join(__dirname,"..","desktop-preview"))});
const view=()=>{const g=load();g.run(`render=()=>{};startFresh();newGame({st:"NC",pt:"D",sd:304,nm:"Marian Cole",age:52,start:"office",se:"safe"});G.yrs=8;setExec("gov",G.me,"won");G.off=1;G.run="gov";campTick();cdAsk("pres");cdFile("pres");G.cash=20;G.inbox=[];tick(1)`);
 return{h:g.run("campaignBriefH(G.camp,whyPrimary(G.camp,G.me.p))"),p:JSON.parse(g.run("JSON.stringify(campPlans(G.camp).map(p=>({k:p.k,fin:p.fin,done:p.done,call:p.call,cost:p.cost,court:p.court&&p.court.fin,ask:p.parts.some(x=>x.k==='ask')})))"))}};
const txt=s=>s.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
test("the opening is one sentence and the rest waits behind a disclosure",()=>{const{h}=view(),lead=txt(/<h3>[^<]*<\/h3><p>([\s\S]*?)<\/p>/.exec(h)[1]);
 assert.ok(lead.length>10&&lead.length<=140,lead);assert.equal((lead.match(/[a-z\d%)]\.(?=\s|$)/g)||[]).length,1,lead);
 assert.match(h,/<details class="cp-more"><summary>[\s\S]*?(What helps for the money you have|Hold your money for now|You cannot pay|too early to spend)/)});
test("what a slot could raise is said once above the plans",()=>{const{h,p}=view(),m=/class="cp-inst">Every plan takes time\. Each slot could raise <b>([^<]+)<\/b> instead/.exec(h);assert.ok(m);assert.match(m[1],/^\$\d/);assert.ok(p.find(x=>x.k==="fund").call>0)});
test("each plan shows one line, its gain and its cost; the sentences are under Why",()=>{const{h,p}=view(),cards=h.split('data-plan="').slice(1);assert.equal(cards.length,p.length);assert.ok(p.length>=4);
 for(const c of cards){const k=c.slice(0,c.indexOf('"')),q=p.find(x=>x.k===k),open=c.slice(0,c.indexOf("<details"));assert.ok(!q.done);
  assert.equal((open.match(/<small>/g)||[]).length,1,k);assert.ok(txt(/<small>([\s\S]*?)<\/small>/.exec(open)[1]).length<=80,k);
  const want=k==="party"&&q.court!=null&&!q.ask?q.court:q.fin,got=txt((k==="fund"?/worth ([^<]*?) points/:/<dt>Gain<\/dt><dd>([\s\S]*?)<\/dd>/).exec(open)[1]);if(k==="fund")assert.match(open,/<dt>Gain<\/dt><dd>\$\d/,"raising money shows the money first");
  assert.equal(Math.abs(parseFloat(got.replace("−","-"))-want)<=.0501,true,`${k}: shows ${got}, plan says ${want}`);
  if(k==="fund")assert.match(open,/<dt>Instead of<\/dt><dd>[^<]*\d/,k);else assert.ok(!/<dt>Instead of/.test(open)||/and (pays|\d)/.test(open),k+": the money the time could raise is said once above, not on every card");assert.doesNotMatch(open,/You gain:/);assert.match(c,/<details[\s\S]*You gain:[\s\S]*You give up:[\s\S]*Your race:/,k)}});
