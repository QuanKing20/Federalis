"use strict";
// Cards that come to governors, members of Congress and presidents: each answer must do something of its own, and the card must describe what the game then does.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
const start = (st, pt, sd) => { const g = load(); g.run(`MN.on=0;newGame({st:"${st}",pt:"${pt}",sd:${sd},nm:"QA",start:"office",age:50});G.intro=0;render=function(){}`); return g; };
const gov = (st = "OH", sd = 4) => { const g = start(st, "D", sd); g.run(`setExec("gov",G.me,"elected");G.off=1;syncSeat();tick();G.inbox.forEach(i=>{if(i.st=="open")i.st="done"})`); return g; };
const pres = () => { const g = start("OH", "D", 24); g.run(`(()=>{setExec("pres",{nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1},"defeated");G.off=2})();tick(1);xNomAll("F")`); return g; };
const due = `G.n.q+=6;pledgesDue()`;

test("a governor keeps a promise with an order or a bigger budget, and breaks it by doing nothing", () => {
  const g = gov(), mk = k => g.run(`G.dl=[];mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"${k}",t:"act on ${k}",due:G.n.q+6})`), st = () => g.run("G.dl[0].st");
  assert.match(g.run(`plSays("edu",G.con[0])`), /sign an order, raise its budget, or send a request/);
  g.run("G.bills=[];G.done=[];G.ex.ord=[]");
  mk("edu"); g.run(`G.ex.bud={l:"S",fy:2099,st:"open",rd:0,req:Object.fromEntries(BAREA.map(k=>[k,k=="edu"?1:0]))};bEnact(0);pledgesDue()`); assert.equal(st(), "kept", "a bigger budget line");
  mk("hlt"); g.run(`G.ex.bud={l:"S",fy:2100,st:"open",rd:0,req:Object.fromEntries(BAREA.map(k=>[k,k=="hlt"?-1:0]))};bEnact(0);pledgesDue()`); assert.equal(st(), "open", "a cut keeps nothing");
  g.run(due); assert.equal(st(), "broken"); assert.match(g.run("G.dl[0].why"), /no order, budget increase or request/);
  mk("wel"); g.run(`(()=>{const s=G.S[G.home],id="tx";(s.laws=s.laws||[]).push({id,t:"x",items:[{p:{t:"mw",v:9}}]});G.ex.ord.push({l:"S",q:G.n.q,st:"act",refs:[[G.home,id]]})})()`);
  assert.equal(g.run(`ordHas(G.ex.ord[0],"wel")`), true, "the fixture is an order on the issue"); g.run("pledgesDue()"); assert.equal(st(), "kept", "an order on the issue");
  // a promise to amend one law is about that law, so an order on the issue does not settle it
  mk("wel"); g.run(`G.dl[0].law="L9";${due}`); assert.equal(st(), "broken");
});

test("a legislator still needs a bill of their own", () => {
  const g = start("OH", "D", 3); assert.match(g.run(`plSays("edu",G.con[0])`), /your bill on education must reach a committee vote/);
  g.run(`G.bills=[];G.done=[];G.dl=[];mkDeal({k:"pledge",by:"me",mid:0,cid:G.con[0].id,iss:"edu",t:"x",due:G.n.q+6});G.dl[0].bud=G.n.q;${due}`); assert.equal(g.run("G.dl[0].st"), "broken");
});

test("a promise to an interest group is counted, comes due, and ends if you leave office", () => {
  const g = start("OH", "D", 3); g.run(`G.inbox=[];G.dl=[];ecnPost("Housing","ten","hou",null,"Rents are up.")`);
  const id = g.run(`G.inbox[0].id`); assert.match(g.run(`G.inbox[0].opts[0].l`), /a promise due in six quarters/);
  g.run(`inboxAct(${id},"pledge")`); assert.equal(g.run("G.dl.length"), 1); const r = g.run("G.grp.ten.rel");
  g.run(`ecnPost("Housing","ten","hou",null,"Again.");inboxAct(G.inbox.find(i=>i.st=="open").id,"pledge")`); assert.equal(g.run("G.dl.length"), 1, "saying it twice makes no second promise"); assert.ok(g.run("G.grp.ten.rel") <= r + 1);
  const r1 = g.run("G.grp.ten.rel"); g.run(`G.bills=[];G.done=[];${due}`); assert.equal(g.run("G.dl[0].st"), "broken"); assert.ok(g.run("G.grp.ten.rel") < r1 - 8, "the group turns on you");
  g.run(`G.dl=[];mkDeal({k:"pledge",by:"me",mid:0,grp:"ten",iss:"hou",t:"x",due:G.n.q+6});G.off=-1;pledgesLapse()`); assert.equal(g.run("G.dl[0].st"), "void");
  const c = start("OH", "D", 3); c.run(`G.off=-1;G.dl=[];G.inbox=[];ecnPost("Housing","ten","hou",null,"x")`); assert.doesNotMatch(c.run("G.inbox[0].opts[0].l"), /due in six quarters/); c.run(`inboxAct(G.inbox[0].id,"pledge")`); assert.equal(c.run("G.dl.length"), 0, "no office, nothing to come due");
});

test("sitting down with a group brings in the other side and says what is really wrong", () => {
  const g = start("OH", "D", 3), out = z => g.run(`(()=>{const x=h0().ec.ind[1];Object.assign(x,${z});G.inbox=[];G.cap=3;ecnPost("Manufacturing","lab","lay",1,"x");let o="";ecnAns(G.inbox[0],"visit",t=>o=t);return o})()`);
  const c0 = g.run("G.grp.cha.rel"); assert.match(out("{d:.9,m:0}"), /Orders are the problem.*10% less/); assert.ok(g.run("G.grp.cha.rel") > c0);
  assert.match(out("{d:1.05,m:0}"), /costs eat the profit/); assert.match(out("{d:1.05,m:99}"), /worst seems to be over/);
  g.run("G.cap=0"); const w = g.run(`(()=>{let o="";ecnAns(G.inbox[0],"visit",t=>o=t);return o})()`); assert.match(w, /schedule was full/);
});

test("moving one case to the front makes the others wait longer, and the head remembers", () => {
  const g = gov(); const r = J(g, `(()=>{const a=G.ex.ag.S[0];a.bk=10;const s=STY.con.mk("S",a),h=headOf(a),r0=relOf(h);const t=STY.con.act(s,"order");return{bk:a.bk,dr:relOf(h)-r0,t,res:s.d.res}})()`);
  assert.equal(r.bk, 12); assert.ok(r.dr < 0); assert.equal(r.res, 1); assert.match(r.t, /everyone else waits longer/);
});

test("one failing department at a time, in plain words, naming the others", () => {
  const g = gov(); g.run(`for(const i of[0,1,2])Object.assign(G.ex.ag.S[i],{perf:25,bk:20,stf:35,mor:60})`);
  assert.ok(g.run("STY.agf.scan().length") >= 3); const b = g.run(`STY.agf.ask(STY.agf.mk("S",G.ex.ag.S[0])).body`);
  assert.match(b, /About 240 student aid cases are stuck at the State Department of Education/); assert.match(b, /Only 35 of every 100 jobs/); assert.match(b, /The State Department of [^.]* and the State Department of [^.]* are in trouble too/); assert.doesNotMatch(b, /\/100|points? of backlog|undefined/);
  assert.equal(g.run("STY.agf.scan().length"), 0, "no second card while one is open");
  assert.match(g.run(`(()=>{const a=G.ex.ag.S[0];a.stf=70;a.mor=20;return agfSays("S",a)})()`), /worn out/); assert.match(g.run(`(()=>{const a=G.ex.ag.S[0];a.head=null;return agfSays("S",a)})()`), /Nobody is in charge/);
});

test("the stronger the reason for a dismissal, the better an answer works and the less silence costs", () => {
  const g = gov(), r = J(g, `[0,1,2].map(fx=>{const h={int:.5};G.pub=[];const m=headOf(G.ex.ag.S[0]);exFiredAct({hid:m.id,fx,l:"S"},"ignore",()=>{});return{p:firedOdds(fx,h),w:G.pub[0].w}})`);
  assert.ok(r[0].p < r[1].p && r[1].p < r[2].p); assert.ok(r[0].w < r[1].w && r[1].w < r[2].w && r[2].w < 0, JSON.stringify(r));
  const t = J(g, `["you replaced them","corruption finding","performance","ethics complaint","a cabinet dispute"].map((why,i)=>{G.inbox=[];const m=headOf(G.ex.ag.S[i]);m.int=0;for(let q=0;q<60&&!G.inbox.length;q++){G.n.q=q;exFiredReport({hid:m.id,l:"S",ag:G.ex.ag.S[i].id,why})}const x=G.inbox[0];return x&&{b:x.body,fx:x.fx}})`);
  const w = J(g, `[0,2].map(fx=>{G.cap=3;G.inbox=[];const m=headOf(G.ex.ag.S[0]);m.int=.5;post("exec",{key:"f"+fx,sub:"frd",hid:m.id,l:"S",ag:"edu",fx,t:"x",body:"x",opts:[{id:"rebut",l:"x"},{id:"ignore",l:"y"}],dl:2});return chxNow("i:"+G.inbox[0].id+":rebut").aim})`);
  assert.ok(w[0] && w[1] && w[0].lv < w[1].lv && w[1].lv >= 4, "the word follows the record: " + JSON.stringify(w));
  assert.deepEqual(t.map(x => x.fx), [0, 2, 1, 0, 0]); for (const x of t) assert.doesNotMatch(x.b, /over you replaced|undefined/); assert.match(t[0].b, /never said in public why/); assert.match(t[1].b, /finding against them is public/);
});

test("a dismissal over real ethics findings carries the finding with it, one on a thin complaint does not", () => {
  const g = gov(), r = J(g, `[1,0].map(bad=>{const a=G.ex.ag.S[bad?0:1],h=headOf(a);let n=0;h.int=bad?0:1;a.err=bad?1:0;G.ex.cr=[];post("exec",{key:"e"+bad,sub:"eth",l:"S",ag:a.id,mid:h.id,t:"x",body:"x",why:"x",opts:[{id:"fire",l:"x"}],dl:2});const it=G.inbox.find(i=>i.key=="e"+bad);exAct(it,"fire",t=>{it.res=t});return{fx:(G.ex.cr.find(c=>c.k=="fired")||{}).fx,res:it.res}})`);
  assert.deepEqual(r.map(x => x.fx), [2, 0], JSON.stringify(r));
  for (const x of r) assert.equal(x.fx, /had accepted gifts/.test(x.res) ? 2 : 0, JSON.stringify(x));
});

test("disaster aid: what Washington leaves out, the state pays, and its governor and senators remember", () => {
  const r = {}; for (const oid of ["full", "part", "deny"]) { const g = pres(); g.run("G.S.MA.sh=4;exDisaster('MA','Flood',4)");
    r[oid] = J(g, `(()=>{const it=openI().find(i=>i.sub=="fda"&&i.did==G.ex.did),s=G.S.MA,gv=sxGov("MA"),se=members("USS").filter(m=>m.st=="MA"&&!m.P),d=G.ex.dis.find(x=>x.id==it.did),b={res:s.res,g:relOf(gv),s:se.map(relOf)},full=drfCost(d,1);G.pub=[];inboxAct(it.id,"${oid}");const o={paid:Math.round((b.res-s.res)*s.pop),full,g:relOf(gv)-b.g,s:se.map((m,i)=>relOf(m)-b.s[i]),w:G.pub[0].w,res:it.res};if("${oid}"=="deny"){exAidAct({did:d.id},"late",()=>{});o.back=Math.round((b.res-s.res)*s.pop)}return o})()`); }
  assert.equal(r.full.paid, 0); assert.ok(Math.abs(r.part.paid - r.part.full / 2) <= 1); assert.ok(Math.abs(r.deny.paid - r.deny.full) <= 1); assert.equal(r.deny.back, 0, "late aid gives it back");
  assert.ok(r.full.g > 0 && r.part.g < 0 && r.deny.g < r.part.g, JSON.stringify(r)); assert.equal(r.deny.s.length, 2); assert.ok(r.deny.s.every(x => x < 0)); assert.ok(r.full.w > r.part.w && r.part.w > r.deny.w);
  assert.match(r.part.res, /pays the other \$/);
});

test("the cards state what each answer means before it is picked", () => {
  const g0 = pres(), g = g0; g.run("exDisaster('MA','Flood',4)"); const id = g.run("openI().find(i=>i.sub=='fda'&&i.did==G.ex.did).id");
  const L = J(g, `["full","part","deny"].map(o=>cxlOf("i:${id}:"+o))`); for (const l of L) assert.match(l, /\$[\d.,]+/); assert.equal(new Set(L).size, 3);
  // a President hears about tariffs only; layoffs, housing and hiring at home belong to the governor
  const G1 = gov(); for (const [g, s] of [[G1, "lay"], [G1, "hou"], [G1, "hot"], [g0, "tar"]]) { g.run(`G.inbox.forEach(i=>i.st="done");ecnPost("X","lab","${s}",${s == "lay" || s == "hot" ? 1 : null},"x")`); assert.match(g.run(`cxlOf("i:"+G.inbox.find(i=>i.k=="ecn"&&i.st=="open").id+":visit")`), /Neither side gets a promise/); }
});

test("cards, their answers and the news write out a state's name, never its two letters", () => {
  const codes = Object.keys(J(load(), "STN")).filter(c => c !== "DC"), re = new RegExp(`(?<![\\w&(-])(${codes.join("|")})(?![\\w)-])`); assert.equal(codes.length, 50); assert.ok(re.test("says OH will not enforce")); const bad = new Set(); let n = 0;
  for (const [st, off, sd] of [["OH", 0, 4], ["WI", 2, 9], ["CO", 1, 3]]) { const g = start(st, "D", sd);
    if (off) g.run(`setExec("${off === 1 ? "gov" : "pres"}",${off === 1 ? "G.me" : "{nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1}"},"elected");G.off=${off};syncSeat()`);
    for (let q = 0; q < 14; q++) { if (off === 2) g.run(`briefItem("F","dispF",null);if(${q}%4==0)exDisaster(["CO","MA","TX"][${q / 4 | 0}%3],"Flood",4)`); if (off === 1 && q % 5 === 0) g.run(`exDisaster(G.home,"Flood",4)`);
      for (const [k, t] of J(g, `[...G.inbox.flatMap(i=>[i.t,i.body,i.why,i.res,...(i.opts||[]).map(o=>o.l)].map(t=>[i.k+"/"+(i.sub||""),t])),...G.news.flatMap(n=>[["news",n.h],["news",n.b]])].filter(x=>typeof x[1]=="string")`)) { n++; const m = re.exec(t); if (m) bad.add(`${k}: ${t.slice(Math.max(0, m.index - 40), m.index + 40)}`); }
      g.run(`(()=>{for(const i of G.inbox.filter(i=>i.st=="open")){const o=i.opts[${q}%i.opts.length];if(o)inboxAct(i.id,o.id)}tick(1)})()`); } }
  assert.ok(n > 2000, String(n)); assert.deepEqual([...bad], [], [...bad].join("\n"));
});

test("a department rule: approving, softening and shelving it each begin with what becomes of the rule", () => {
  const g = gov("OH", 7), out = JSON.parse(g.run(`JSON.stringify((()=>{const R=[];xNomAll("S");for(const id in RULES)for(const r of RULES[id]){const a=agOf("S",id);if(!a)continue;if(!headOf(a))a.head=ags("S").find(headOf).head;G.inbox.forEach(i=>i.st="done");(G.ex.rm=G.ex.rm||{});for(const x of RULES[id])G.ex.rm["S:"+x[0]]=[G.n.q,0];delete G.ex.rm["S:"+r[0]];
    briefItem("S","rule",a);const it=G.inbox.find(i=>i.sub=="rule"&&i.st=="open");const T=o=>chxBodyH(chxNow("i:"+it.id+":"+o),"").replace(/<\\/(span|li|p)>/g," ").replace(/<[^>]+>/g,"");R.push([r[0],r[1],T("fin"),T("soft"),T("shelve")])}return R})())`));
  assert.ok(out.length >= 8, "rules looked at: " + out.length);
  for (const [nm, d, fin, soft, shelve] of out) {
    const at = nm + "\n" + [fin, soft, shelve].join("\n");
    assert.match(shelve.slice(0, 40), /The rule is dropped/, at);
    if (d) { assert.match(fin, d > 0 ? /gets tighter\./ : /gets looser\./, at); assert.match(soft.slice(0, 400), /half as much as drafted/, at); assert.ok(soft.includes("Revised rule: "), at); }
    else for (const x of [fin, soft]) assert.match(x, /The department adopts the rule/, at);
  }
});

test("a foreign crisis: every answer says what it is for, before and after forces are sent", () => {
  const g = pres(), read = extra => JSON.parse(g.run(`JSON.stringify((()=>{const s=G.sx.st.find(x=>x.k=="frc"&&x.open);${extra}G.cap=4;CXC.clear();return sxStatus(s).a.opts.filter(o=>!o.lock).map(o=>[o.id,chxBodyH(chxNow("s:"+s.id+":"+o.id),o.l).replace(/<[^>]+>/g," ").replace(/\\s+/g," ").trim()])})())`));
  g.run(`G.sx.st.forEach(s=>s.open=0);sxAsk(STY.frc.mk(),0)`);
  const a = read(""), b = read(`s.d.res="deploy";s.d.wp=1;s.d.wpd=0;s.d.dq=G.n.q-1;s.stg=1;`);
  assert.deepEqual(a.map(x => x[0]).filter(x => /sanction|talks|intel|wait/.test(x)).length, 4); assert.deepEqual(b.map(x => x[0]), ["auth", "own", "recall"]);
  for (const [id, t] of [...a, ...b]) { assert.ok(t.length > 20, id + ": " + t); assert.doesNotMatch(t, /^\W*(Sets something in motion|The result comes later)/, id); }
});

test("an impeachment card says what a defense and silence each mean, and the defense does count at the trial", () => {
  const g = gov(); g.run(`G.ex.imp={l:"S",st:"trial",q:G.n.q,tq:G.n.q+1,sev:3,d:0};G.cap=4;post("exec",{key:"impT",sub:"imp",l:"S",t:"x",body:"x",why:"",opts:[{id:"defend",l:"Mount a public defense (1 slot)"},{id:"quiet",l:"Say nothing"}],dl:1,pri:9})`);
  const id = g.run(`G.inbox.find(i=>i.sub=="imp"&&i.st=="open").id`), T = o => g.run(`chxBodyH(chxNow("i:${id}:${o}"),"")`).replace(/<[^>]+>/g, " ");
  assert.match(T("defend"), /win over a few/); assert.match(T("quiet"), /two thirds vote against you/); assert.equal(g.run("G.ex.imp.d"), 0, "looking decides nothing");
  assert.ok(g.run(`(()=>{const up=impCh("S")[1];let less=0;for(let s=1;s<9;s+=.5){const a=impVote("S",up,s,0,true).y,b=impVote("S",up,s,1,true).y;if(b>a)return false;if(b<a)less=1}return !!less})()`), "a defense never adds votes to convict, and takes some away");
});

test("a doubt that stands under every answer is said once for the card, and stays put when only some answers share it", () => {
  const g = gov(); g.run(`post("exec",{key:"impS",sub:"imp",l:"S",t:"x",body:"x",why:"",opts:[{id:"defend",l:"A"},{id:"quiet",l:"B"}],dl:1,pri:9});var ITS=G.inbox.find(i=>i.key=="impS"||i.t=="x");
   CXC.clear();CXSIG=chxSig();var P={t:"pub",k:"pub|x",w:-1},W={t:"end",k:"end",w:0},mk=m=>({sure:[],may:m,aim:null,you:null,why:"Because."});
   CXC.set("i:"+ITS.id+":defend",{runs:[],out:mk([P,W])});CXC.set("i:"+ITS.id+":quiet",{runs:[],out:mk([P])});CXC.set("i:"+ITS.id+":~",{runs:[],out:mk([])})`);
  const H = o => g.run(`chxFillH("i:"+ITS.id+":${o}",chxOut("i:"+ITS.id+":${o}"),"")`);
  assert.doesNotMatch(H("defend"), /voters may hold it/); assert.doesNotMatch(H("quiet"), /voters may hold it/);
  assert.match(H("defend"), /Not certain:<\/b> it may close the file/, "a doubt of one answer stays on that answer");
  assert.match(H("~"), /Whatever you choose:<\/b> voters may hold it against you/);
  g.run(`CXC.get("i:"+ITS.id+":quiet").out=mk([])`);
  assert.match(H("defend"), /voters may hold it against you/); assert.doesNotMatch(H("~"), /Whatever you choose/);
});
