// Shelving or approving a department's proposed rule leaves a lasting mark: the author remembers it and the lobbying groups move.
const test = require("node:test"), assert = require("node:assert");
const { previewLoader } = require("../tools/qa/play/preview-load");
function ruleGame(seed, st, pt) {
  const g = previewLoader()(); g.run(`newGame({st:"${st}",pt:"${pt}",sd:${seed},nm:"QA",start:"office",age:50});G.intro=0;MN.on=0;scandal=function(){};render=function(){}`);
  g.run(`setExec('gov',{nm:G.me.nm,p:'${pt}',ideo:0,int:50,id:0,P:1},"defeated");G.off=1;tick(1);xNomAll('S')`);
  for (let i = 0; i < 30; i++) { if (g.run("!!openI().find(i=>i.sub=='rule')")) return g; g.run(`(()=>{for(const it of openI()){const x=it.opts||[];if(x.length&&it.sub!='rule')try{inboxAct(it.id,x[0].id)}catch(e){}}G.mm=[];G.cap=4})()`); g.run("tick(1)"); }
  throw new Error("no rule item");
}
const probe = (g, o) => JSON.parse(g.run(`(()=>{const it=openI().find(i=>i.sub=='rule'),h=who(it.mid),m0=(h.mem||[]).length,w0=(h.mem||[]).reduce((a,x)=>a+x.w,0),r0=relOf(h),g0=Object.values(G.grp).reduce((a,x)=>a+x.rel,0);inboxAct(it.id,'${o}');return JSON.stringify({dm:(h.mem||[]).length-m0,dw:h.mem.reduce((a,x)=>a+x.w,0)-w0,dr:relOf(h)-r0,dg:Object.values(G.grp).reduce((a,x)=>a+x.rel,0)-g0,res:openI().some(i=>i.id==it.id)})})()`));
test("shelving a rule is remembered by its author and by the groups that wanted it", () => {
  const g = ruleGame(811, "OH", "D"), r = probe(g, "shelve"); assert.equal(r.dm, 1); assert.ok(r.dr < 0, "author's regard falls: " + r.dr); assert.ok(r.dg < 0, "groups that gained lose standing: " + r.dg);
});
test("approving a rule is remembered kindly", () => {
  const g = ruleGame(811, "OH", "D"), r = probe(g, "fin"); assert.equal(r.dm, 1); assert.ok(r.dr > 0);
});
test("a softer rule earns less than the full rule", () => {
  const a = probe(ruleGame(813, "NY", "D"), "fin"), b = probe(ruleGame(813, "NY", "D"), "soft"); assert.ok(b.dr > 0 && b.dr <= a.dr);
});
test("an unanswered rule costs the author less than a shelved one", () => {
  // Regard is a whole number, so on one seed the two can tie; across seeds an unanswered rule never costs more and is cheaper on some.
  let cheaper = 0;
  for (const [sd, st] of [[818, "CA"], [820, "CA"], [823, "TX"], [824, "CA"], [825, "WA"], [811, "OH"], [812, "TX"], [813, "WA"], [814, "OH"], [815, "CA"]]) {
    const a = probe(ruleGame(sd, st, "D"), "shelve"), b = probe(ruleGame(sd, st, "D"), "auto");
    assert.ok(b.dw < 0 && b.dr <= 0, /* the memory itself: half a point can round away in the whole-number regard */ "an unanswered rule is still remembered against the department: " + sd); assert.ok(b.dr >= a.dr, "never worse than shelving: seed " + sd); if (b.dr > a.dr) cheaper++;
  }
  assert.ok(cheaper >= 6, "cheaper than shelving on most seeds: " + cheaper + " of 10");
});
const leave = (grudge, sd = 811) => { const g = ruleGame(sd, "OH", "D"); return g.run(`(()=>{const it=openI().find(i=>i.sub=='rule'),h=who(it.mid),a=agOf(exLv(),it.ag);${grudge ? "for(let i=0;i<6;i++)remember(h,'slight',-4,'test slight',0);" : ""}a.mor=40;agStep=function(){};for(let q=0;q<40;q++){G.n.q++;exStale();exTick()}return JSON.stringify(G.news.map(n=>n.h+' '+n.b))})()`); };
test("a department head who feels ignored may resign, saying so", () => { // whether this one leaves is a chance each quarter, so several careers are read
  const left = [811, 812, 813, 814, 816, 819].filter(sd => /no longer feels heard/.test(leave(true, sd))); assert.ok(left.length >= 2, "left in careers " + left); });
test("without a grievance, middling morale gives no such resignation", () => { for (const sd of [811, 812, 813, 814]) assert.ok(!/no longer feels heard/.test(leave(false, sd)), "" + sd); });
test("a department is never disheartened when you approve the rule it asked for", () => {
  const g = ruleGame(811, "OH", "D"); const r = JSON.parse(g.run(`(()=>{const out=[];for(const dir of [-.6,.6])for(const ideo of [-.8,.8]){const it=openI().find(i=>i.sub=='rule')||G.inbox.find(i=>i.sub=='rule'),l=exLv(),h=who(it.mid),a=agOf(l,it.ag);h.ideo=ideo;a.mor=60;mkOrder(l,{nm:"Rule: probe "+dir+ideo,doc:"ultra",key:"reg",P:()=>[{t:"reg",d:dir,len:16,o:1}],proc:1,ag:a.id,dir:dir>0?-.5:.5,kind:"rule",g:[]});out.push(a.mor)}return JSON.stringify(out)})()`));
  assert.equal(r.length, 4); assert.ok(r.every(m => m >= 60), r.join());
});
