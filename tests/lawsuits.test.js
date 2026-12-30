"use strict";
// Who sues over a law, on what ground and how often (docs/research/lawsuits.md).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
const game = (sd = 12, st = "OH") => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:45});G.intro=0;MN.on=0;render=function(){};G.ct.pend=[];G.ct.cs=[]`); return g; };
test("nobody has standing against plain spending, tax cuts, defense, immigration, tariffs, credits, housing or looser rules", () => {
  const g = game();
  for (const lv of ["F", "S"]) for (const p of ["{t:'sp',k:'edu',d:150}", "{t:'sp',k:'hou',d:-50}", "{t:'tax',k:'inc',d:-.5}", "{t:'defense',d:8}", "{t:'immig',d:15}", "{t:'tariff',d:5}", "{t:'credit',amt:500}", "{t:'housing',units:1000}", "{t:'grant',d:1}", "{t:'reg',d:-1}", "{t:'repeal'}", "{t:'mand',rm:1}"])
    assert.equal(J(g, `ctGround([${p}],"${lv}")`), null, lv + " " + p);
  g.run(`for(let i=0;i<60;i++){ctQueue({src:"law",lv:"F",t:"Defense Readiness Act",P:[{t:"defense",d:8}],refs:[],sp:9,par:"R"});ctTick()}`);
  assert.equal(J(g, `G.ct.cs.length`), 0, "sixty defense laws, no lawsuit"); assert.equal(J(g, "G.ct.pend.length"), 0, "and none left waiting");
});
test("the plaintiff and the ground fit the law: owners over rent caps, employers over wage floors and rules, payers over tax rises", () => {
  const g = game();
  const run = (P, lv) => J(g, `(()=>{const c=ctOpen({src:"law",lv:"${lv}",t:"Probe Act",P:${P},refs:[],sp:9,par:"D"});return{pl:c.pl,claim:c.claim,at:c.provs.map(p=>p.i),cl:c.provs.map(p=>p.cl),tot:c.tot||0}})()`);
  assert.deepEqual(run("[{t:'rentcap',cap:3}]", "S"), { pl: "Realtors & Builders", claim: "taking", at: [0], cl: ["taking"], tot: 0 });
  assert.deepEqual([run("[{t:'mw',d:2}]", "S").pl, run("[{t:'mw',d:2}]", "S").claim], ["Chamber of Commerce", "commerce"]);
  assert.deepEqual([run("[{t:'reg',d:1}]", "F").pl, run("[{t:'reg',d:1}]", "F").claim], ["Chamber of Commerce", "taking"]);
  const t = run("[{t:'sp',k:'edu',d:100},{t:'tax',k:'corp',d:1}]", "S"); assert.ok(["Chamber of Commerce", "Taxpayers Association"].includes(t.pl)); assert.equal(t.claim, "eqprot"); assert.deepEqual(t.at, [1], "the spending is not at issue"); assert.equal(t.tot, 2);
  assert.equal(run("[{t:'mw',d:-1}]", "S").pl, "Labor Federation");
});
test("striking the only challenged provision leaves the rest of the law in force and is reported as part of the law", () => {
  const g = game();
  const r = J(g, `(()=>{const s=h0(),L=enact(s,{t:"Mixed Act",p:[{t:"sp",k:"edu",d:50},{t:"rentcap",cap:3}],dl:0},"Mixed Act",G.n.q),law=s.laws[s.laws.length-1];
    const c=ctOpen({src:"law",lv:"S",t:"Mixed Act",P:law.items.map(i=>i.p),refs:[[G.home,law.id]],sp:9,par:"D"});c.provs.forEach(p=>{p.m=3});c.sal=.1;let n=0;while(c.st!="closed"&&n++<20){G.n.q=c.due;ctAdv(c)}return{res:c.res,at:c.provs.map(p=>p.i),st:law.items.map(i=>i.st),law:law.st,n:G.news.map(x=>x.b||x.t||"").join(" ")}})()`);
  assert.deepEqual(r.at, [1]); assert.equal(r.res, "partial"); assert.equal(r.st[1], "void"); assert.notEqual(r.st[0], "void"); assert.notEqual(r.law, "struck");
});
test("over long careers a small share of laws is sued, some are struck, rent caps are fought over, and orders are still challenged", () => {
  let laws = 0, suits = 0, rent = 0, rentS = 0, orders = 0, ordS = 0;
  for (const [st, sd] of [["CA", 5], ["TX", 102], ["NY", 8], ["WA", 104]]) { const g = game(sd, st);
    g.run(`globalThis.__q=[];globalThis.__o=[];{const a=ctQueue,b=ctOpen;ctQueue=function(x){__q.push([x.src,(x.P||[]).some(p=>p.t=="rentcap")]);return a(x)};ctOpen=function(x,o){if(!x.own)__o.push([x.src,(x.P||[]).some(p=>p.t=="rentcap"),x.src!="law"||!!ctGround(x.P,x.lv)]);return b(x,o)}}`);
    for (let i = 0; i < 36; i++) g.run("tick();G.en=null");
    const q = J(g, "__q"), o = J(g, "__o"); assert.ok(o.every(x => x[2]), "every suit has someone with standing");
    laws += q.filter(x => x[0] == "law").length; suits += o.filter(x => x[0] == "law").length; rent += q.filter(x => x[1]).length; rentS += o.filter(x => x[1]).length; orders += q.filter(x => x[0] == "order").length; ordS += o.filter(x => x[0] == "order").length; }
  assert.ok(laws >= 60, "laws: " + laws); assert.ok(suits > 0 && suits / laws < .25, `${suits} of ${laws} laws sued`);
  assert.ok(rent > 0 && rentS / rent >= .4, `${rentS} of ${rent} rent caps sued`); assert.ok(ordS / orders >= .4, `${ordS} of ${orders} orders sued`);
});
test("a federal emergency-spending order is challenged by a state the other party governs, and choosing it changes nothing", () => {
  const g = game();
  const r = J(g, `(()=>{const a=JSON.stringify(G),id=ctStateFor("D"),same=a===JSON.stringify(G),gv=id&&who(G.sx.gv[id]);const c=ctOpen({src:"order",lv:"F",ord:null,t:"Surge funding",P:[{t:"sp",k:"edu",d:20}],doc:"approp",au:.4,par:"D"},null);return{id,same,p:gv&&gv.p,pl:c.pl,want:"State of "+sn(id),claim:c.claim}})()`);
  assert.ok(r.same); assert.ok(r.id && r.id !== "OH"); assert.notEqual(r.p, "D"); assert.equal(r.claim, "approp"); assert.equal(r.pl, r.want);
});
test("a case opened under the old rules keeps its plaintiff and ground and finishes normally", () => {
  const g = game();
  const r = J(g, `(()=>{const c=ctOpen({src:"law",lv:"F",t:"Defense Readiness Act",P:[{t:"rentcap",cap:3}],refs:[],sp:9,par:"R"});c.pl="Seniors’ Alliance";c.nm=c.pl+" v. United States";c.claim="commerce";c.provs=[{i:0,t:"defense",desc:"raise defense spending by 8%",ln:0,cl:"commerce",m:.15},{i:1,t:"sp",desc:"spend more",ln:0,cl:"approp",m:.12}];delete c.tot;const pl=c.pl;let n=0;while(c.st!="closed"&&n++<20){G.n.q=c.due;ctAdv(c)}return{st:c.st,res:c.res,pl:c.pl===pl,claim:c.claim}})()`);
  assert.equal(r.st, "closed"); assert.ok(["upheld", "struck", "partial"].includes(r.res)); assert.ok(r.pl); assert.equal(r.claim, "commerce");
});
test("the notes give the sources and the date", () => {
  const t = fs.readFileSync("docs/research/lawsuits.md", "utf8"); for (const u of ["432/333", "taxpayer-standing", "Hall%20and%20Ura", "22-506", "2026-12-28"]) assert.ok(t.includes(u), u);
});
test("nobody sues over a rule that helps them: looser rules are fought by a state of the other party, or by nobody", () => {
  const g = game();
  const r = J(g, `(()=>{const out=[];for(const [lv,S] of [["S",RULES],["F",RULESF]])for(const k in S)for(const R of S[k]){const won=R[2].filter(x=>x[1]>0).map(x=>GNAME(x[0])),lost=R[2].some(x=>x[1]<0);
    const x={src:"order",lv,ord:null,t:"Rule: "+R[0],P:[{t:"reg",d:R[1]}],doc:"ultra",au:.4,par:"D"};if(suitRule(x)=="none"){G.ct.cs=[];for(let i=0;i<30;i++){ctQueue(x);G.ct.pend[0].ord=-1;ctTick()}out.push([lv,R[0],won,lost,null,G.ct.cs.length]);continue}
    const c=ctOpen(x,{g:R[2],refs:[]});out.push([lv,R[0],won,lost,c.pl,0])}return out})()`);
  let bare = 0; for (const [lv, nm, won, lost, pl, n] of r) { assert.ok(!won.includes(pl), `${pl} gains from "${nm}" and sues over it`); if (lost) continue; bare++; assert.equal(n, 0, nm); if (lv === "F" && pl) assert.match(pl, /^State of /, nm); }
  assert.ok(bare >= 5, "rules that burden no group: " + bare);
});
