"use strict";
// What was slow or confusing in a President's first year (docs/research/presidential-desk-1228.md, Round 16).
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader(), E = (g, c) => g.run(c), J = (g, c) => JSON.parse(g.run(`JSON.stringify(${c})`));
function start(off, sd = 5, pre = 3, who = 'st:"OH",pt:"D"') {
  const g = load(); E(g, `newGame({${who},sd:${sd},nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};for(let i=0;i<${pre};i++){G.en=null;tick(1)}G.inbox=[];G.mm=[];G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me)`); return g;
}
const call = g => E(g, 'G.sx.st=[];{const s=STY.pgv.mk("ID",{k:"jobs",w:3});s.t=STY.pgv.title(s);s.pend=1;s.due=G.n.q+2;s.askId=1}');
test("a governor's call says what the governor wants, on the desk and in the file", () => {
  const g = start(2); call(g); const s = J(g, "({w:sxOpen()[0].why})"); assert.ok(s.w.length > 60);
  const lead = s.w.slice(0, 40).replace(/’/g, "’");
  assert.ok(E(g, "sxCaseH(sxOpen()[0],1).split('<details')[0]").includes(lead), "above the folded record"); assert.ok(E(g, "officeStoryRow(sxOpen()[0],1)").includes(lead));
});
test("a story is answered on the desk, for a legislator, a governor and a President", () => {
  for (const off of [0, 1, 2]) {
    const g = load(); E(g, `newGame({st:"OH",pt:"D",sd:5,nm:"QA",start:"office",age:55});G.intro=0;MN.on=0;render=function(){};${off ? `G.off=${off};syncSeat();setExec(${off === 2 ? '"pres"' : '"gov"'},G.me);` : ""}G.inbox=[];G.sx.st=[];STY.zz={once:1,urgent:()=>false,step(){},ask:s=>({t:"What now?",body:"They want <b>an answer</b>.",why:"It matters.",dl:2,opts:[{id:"a",l:"Say yes (1 slot)"},{id:"ign",l:"Later"}]}),act:(s)=>{s.d.did=1;return"You said yes."}};const s=sxMake("zz",G.home,{},{},"Because");s.t="A matter";s.pend=1;s.due=G.n.q+2;s.askId=7`);
    const h = E(g, 'dkQueue(officeWork()).find(x=>x.k==="s"+sxOpen()[0].id).h');
    assert.match(h, /What now\?/); assert.match(h, /&lt;b&gt;an answer/); const on = /onclick="(sxDo\([^"]*'a'[^"]*)"/.exec(h); assert.ok(on, "the answer is a button on the desk"); assert.ok(!/Review decision/.test(h));
    E(g, on[1]); assert.equal(E(g, "G.sx.st[0].d.did"), 1); assert.equal(E(g, "msg"), "You said yes.");
    assert.equal(E(g, 'dkQueue(officeWork()).some(x=>x.k==="s"+G.sx.st[0].id)'), false, "and it leaves the desk");
  }
});
test("a feud in the old state cabinet does not follow a governor to Washington", () => {
  const g = start(1); E(g, 'const s=sxMake("pcl",G.home,{},{l:"S"},"x");s.t="Feud"'); E(g, 'G.off=2;syncSeat();setExec("pres",G.me)'); assert.equal(E(g, 'sxOpen().some(s=>s.k==="pcl")'), false);
});
test("the budget card counts the quarters that are really left before the new year", () => {
  for (const off of [1, 2]) { const g = start(off); E(g, "while(G.n.q%4!==2)G.n.q++;G.inbox=[];G.ex.bd={};G.ex.bud={};bOpen()"); assert.equal(E(g, 'G.inbox.find(i=>i.sub==="bud").due%4'), 0); assert.equal(E(g, 'G.inbox.find(i=>i.sub==="bud").due-G.n.q'), 2); }
});
test("a state helped within the year does not send the same card again; a worse disaster or an earlier refusal does", () => {
  const cards = (first, a2, gap) => { const g = start(2); E(g, `G.ex.dis=[];G.inbox=[];G.news=[];exDisaster("ID","Flood",3);inboxAct(G.inbox.find(i=>i.sub==="fda").id,"${first}");globalThis.sp=G.ex.aid.sp;globalThis.sh=G.S.ID.sh=2;G.n.q+=${gap};exDisaster("ID","Wildfire",${a2})`); return J(g, '({n:G.inbox.filter(i=>i.sub==="fda").length,sp:G.ex.aid.sp-globalThis.sp,sh:G.S.ID.sh-globalThis.sh,h:G.news[0]&&G.news[0].h})'); };
  const same = cards("full", 3, 1); assert.equal(same.n, 1); assert.ok(same.sp > 0, "the aid is paid for"); assert.ok(same.sh < 0, "and it helps"); assert.match(same.h, /extends aid to Idaho/);
  assert.equal(cards("full", 4.5, 1).n, 2, "clearly worse"); assert.equal(cards("deny", 3, 1).n, 2, "refused before"); assert.equal(cards("full", 3, 5).n, 2, "more than a year later");
});
test("a President's agenda card comes in the spring, the platform card stays in the fall", () => {
  const g = start(2); const r = J(g, '[0,1,2,3].map(k=>{G.n.q=40+k;G.bills=[];PDF=1;const n=STY.pag.scan().length;PDF=0;return n})'); assert.deepEqual(r, [0, 1, 0, 0]);
  const s = start(1); assert.deepEqual(J(s, '[0,1,2,3].map(k=>{G.n.q=40+k;G.bills=[];PDF=1;const n=STY.pag.scan().length;PDF=0;return n})'), [1, 1, 1, 1]);
});
test("the first spring in the White House brings the agenda, whatever the state legislature was asked before", () => {
  let got = 0; for (const sd of [1, 2, 3, 4, 5, 6]) { const g = start(1, sd); E(g, 'G.sx.cl["k:pag"]=G.n.q;G.sx.cl["pag"+Math.floor(G.n.q/6)]=G.n.q;while(G.n.q%4!==0)G.n.q++;G.sx.st=[];G.off=2;syncSeat();setExec("pres",G.me);pdStart();G.n.q++;G.bills=[];G.sx.st=[];pdSpawn()'); got += E(g, 'sxOpen().some(s=>s.k==="pag")') ? 1 : 0; }
  assert.ok(got >= 5, `${got} of 6`);
});
test("when no single budget step wins a vote, a member asks for more, and means it", () => {
  let seen = 0; for (let sd = 1; sd <= 12 && !seen; sd++) { const g = start(2, sd); for (const m of [-3, -2, -1, 0, 1, 2]) {
    const r = J(g, `(()=>{G.ex.bd={};G.ex.bud={};while(G.n.q%4!==2)G.n.q++;bOpen();for(const k of BAREA)G.ex.bud.req[k]=${m};G.ex.bud.dem=bPrice(Object.assign(bTally(),{ok:false}));const D=G.ex.bud.dem,i=D.findIndex(d=>Math.abs(d.d)>1);if(i<0)return null;const d=D[i],w=who(d.id),b=bsup(w,G.ex.bud.req,"F").x;bAccept(i);return{t:d.t,b,a:bsup(w,G.ex.bud.req,"F").x,took:G.ex.bud.took[d.k]}})()`);
    if (r) { seen++; assert.match(r.t, /(two|three) (more )?steps/); assert.ok(r.b <= 0 && r.a > 0, "the vote is won"); assert.equal(Math.abs(r.took), 1); } } }
  assert.ok(seen, "at least one such budget was found");
});
test("a signed bill no longer waits, and the bar, the list and the quarter report count the same", () => {
  const g = start(2); E(g, 'G.off=2;{const sp=members("USH").find(m=>!m.P);for(const t of ["First Act","Second Act"]){const b=mkB(t,[{t:"sp",k:"edu",d:50}],{id:sp.id,p:sp.p},h0(),G.bid++);b.lvl="F";b.ch=b.org="USH";b.st="exec";b.fin=b.p;b.hist=[];b.rc=[];b.pass={};b.ver={};b.qn=G.n.q;G.bills.push(b)}}G.act={}');
  const n = () => J(g, "[officeWork().total,dkNeed(dkQueue(officeWork()))]"), a = n(); assert.equal(a[0], a[1]); assert.ok(a[0] >= 3, "the Cabinet and two bills");
  E(g, 'G.act["x"+G.bills.find(b=>b.t==="First Act").id]=1'); const b = n(); assert.deepEqual(b, [a[0] - 1, a[1] - 1]);
  const row = J(g, 'dkQueue(officeWork()).map(x=>[x.tag,x.t])'); assert.ok(row.some(x => x[0] === "You will sign it" && x[1] === "First Act"), "still there to change");
  E(g, 'G.inbox=[];cabItem("F")'); const c = n(); assert.equal(c[0], c[1], "the letter about open posts is not counted twice");
  E(g, 'G.ex.nom.forEach(n=>{if(n.st==="pick"){n.st="done"}});G.inbox.find(i=>i.sub==="cab").due=G.n.q;G.dg=[];expireInbox()'); assert.equal(E(g, 'G.inbox.find(i=>i.sub==="cab").st'), "done"); assert.ok(!JSON.stringify(J(g, "G.dg||[]")).includes("filled every post"), "and closes without a line in the report");
});
test("a President's bill is priced for the nation, requested rather than introduced, and one press from the final check", () => {
  const g = start(2); E(g, 'tab="Draft";CHV="USH";TTL="";TXT="Spend $600 million on education.";an()'); assert.equal(E(g, "DR.fed&&dfFresh()"), true);
  const P = E(g, "natPop()"), h = E(g, "cpDraftH()"), m = /about \$([\d.]+) per person in the country/.exec(h); assert.ok(m, h.slice(0, 900)); assert.ok(Math.abs(+m[1] - 600 / P) < 1, m[1]); assert.doesNotMatch(h, /statewide/);
  const i = E(g, "impactH(DR)"); assert.match(i, /this costs \$600 million a year across the nation/); assert.doesNotMatch(i, /0\.0B/);
  E(g, 'document.documentElement.dataset=document.documentElement.dataset||{};document.documentElement.dataset.ch97="1"'); const d = E(g, "vD()"); assert.match(d, /requested by President QA/); assert.match(d, /id="dbtn2" onclick="dfReview\(\)"/); assert.ok(d.indexOf('id="dbtn2"') < d.indexOf('id="ttl"'), "above the title box");
  E(g, 'dfReview()'); assert.equal(E(g, "vD()").split("Final check before filing").length, 2, "the final check stands once, at the top of the page");
});
test("refusing a leader's price is counted on the desk, costs votes only in their chamber, and is named after the vote", () => {
  let told = 0, named = 0, close = 0;
  for (let sd = 1; sd <= 10; sd++) { const g = start(2, sd, 3, 'st:"TX",pt:"R"'); E(g, 'while(G.n.q%4!==2)G.n.q++;G.inbox=[];G.ex.bd={};G.ex.bud={};bOpen()');
    const L = J(g, `(()=>{const B=G.ex.bud,m=who(G.ld.USS.lead);B.rd=1;B.st="talks";const pick=[[1,1,0],[2,1,0]][${sd}%2];B.req.edu=pick[0];B.req.hlt=pick[1];B.req.inf=pick[2];B.dem=[{id:m.id,k:"edu",d:1,t:m.nm+" runs the U.S. Senate and wants one more step"}];return{nm:m.nm,fx:bSnubFx()}})()`);
    if (!L.fx.length) continue; assert.equal(L.fx.length, 1); assert.equal(L.fx[0].ch, "USS");
    const h = E(g, "budH()"); assert.ok(h.includes(`runs the U.S. Senate.</b> If you refuse their price, expect to lose about ${L.fx[0].lost} vote`), h.slice(0, 300)); assert.ok(h.includes(`Refuse ${L.nm.replace(/'/g, "&#39;")} and take the vote`)); told++;
    const v = J(g, '(()=>{const d=G.ex.bud.dem;bVoteF();const a=G.ex.bud.votes,m=msg;G.ex.bud.vq=null;G.ex.bd={};if(G.ex.bud.st==="done")return{pass:1};G.ex.bud.dem=[];bVoteF();return{a,m,b:G.ex.bud.votes}})()'); if (v.pass) continue;
    assert.equal(v.a[0][1], v.b[0][1], "the House is untouched"); const lost = v.b[1][1] - v.a[1][1]; close = Math.max(close, Math.abs(lost - L.fx[0].lost)); if (lost > 0) { named++; assert.match(v.m, new RegExp(`${L.nm}, whose price you refused, held back ${lost} senator`)); } }
  assert.ok(told >= 5 && named >= 3, `told ${told}, named ${named}`); assert.ok(close <= 12, `the warning was off by ${close}`);
});
test("a leader's price never sinks a budget that has the votes", () => {
  let n = 0; for (let sd = 1; sd <= 8; sd++) for (const r of ["1,1,0", "1,1,1", "0,1,1"]) { const g = start(2, sd, 1, 'st:"TX",pt:"R"'); const v = J(g, `(()=>{while(G.n.q%4!==2)G.n.q++;G.ex.bd={};G.ex.bud={};bOpen();const B=G.ex.bud;[B.req.edu,B.req.hlt,B.req.inf]=[${r}];if(!bTally().ok)return null;bSubmit();if(!B.dem.length)return null;const id=B.dem[0].id;bAccept(0);return[bTally().ok,B.dem.some(d=>d.id===id),bSnubFx().length]})()`);
    if (v) { n++; assert.deepEqual(v, [true, false, 0]); } }
  assert.ok(n >= 3, String(n));
});
test("when refusing a price would sink the federal budget, the marked button is the one that meets it", () => {
  let sink = 0, hold = 0; for (let sd = 1; sd <= 8; sd++) for (const r of ["1,1,0", "1,1,1", "0,1,1", "0,0,1"]) { const g = start(2, sd, 1, 'st:"TX",pt:"R"'); const v = J(g, `(()=>{while(G.n.q%4!==2)G.n.q++;G.ex.bd={};G.ex.bud={};bOpen();const B=G.ex.bud;[B.req.edu,B.req.hlt,B.req.inf]=[${r}];bSubmit();if(!B.dem||!B.dem.length)return null;return{i:bGold(),fail:bSnubFx().some(s=>s.y<s.need),ok:B.dem.map((d,i)=>!!(bDemandFx(i)||{}).ok),h:budH()}})()`); if (!v) continue;
    const send = /<button class="([^"]*)" onclick="bSubmit/.exec(v.h)[1], acc = [...v.h.matchAll(/<button class="([^"]*)" onclick="bAccept/g)].map(x => x[1]);
    if (v.fail && v.ok.includes(true)) { sink++; assert.equal(send, "s"); assert.equal(acc.filter(c => c === "").length, 1); assert.equal(acc.indexOf(""), v.ok.indexOf(true)); } else { hold++; assert.equal(send, ""); assert.ok(acc.every(c => c === "s")); } }
  assert.ok(sink >= 1 && hold >= 1, `sink ${sink}, hold ${hold}`);
});
test("letters about the old home state's layoffs, homes and hiring do not reach a President; tariffs do", () => {
  const n = (off, sub) => { const g = start(off); E(g, `G.inbox=[];ecnPost("Steel","lab","${sub}",null,"Unemployment in GA climbed. They want the state to act.")`); return J(g, 'G.inbox.filter(i=>i.k==="ecn").map(i=>i.body)'); };
  for (const s of ["lay", "hou", "hot"]) { assert.equal(n(2, s).length, 0, s); assert.equal(n(1, s).length, 1, s); } const t = n(2, "tar"); assert.equal(t.length, 1); assert.doesNotMatch(t[0], /GA|the state/);
});
test("a department does not propose the opposite of a rule that was approved", () => {
  for (const [off, l] of [[2, "F"], [1, "S"]]) { const g = start(off); const P = J(g, "RULEOPP").filter(p => J(g, `Object.keys(${l === "F" ? "RULESF" : "RULES"}).some(k=>ruleSet("${l}",k).some(R=>R[0]===${JSON.stringify(p[0])}))`)); assert.ok(P.length >= 1);
    for (const p of P) for (const [a, b] of [p, [p[1], p[0]]]) { const r = J(g, `(()=>{const id=Object.keys(${l === "F" ? "RULESF" : "RULES"}).find(k=>ruleSet("${l}",k).some(R=>R[0]===${JSON.stringify(a)})),has=()=>exRules("${l}",{id}).some(R=>R[0]===${JSON.stringify(b)});G.ex.rm={};G.ex.ord=[];const x=has();exRuleSet("${l}",[${JSON.stringify(a)}],1);const y=has();G.n.q+=60;const z=has();G.n.q-=60;exRuleSet("${l}",[${JSON.stringify(a)}],0);return[x,y,z,has()]})()`); assert.deepEqual(r, [true, false, false, true], a); } }
});
test("small wording: tax totals, approval labels, zero growth, lawsuits and state names", () => {
  const g = start(2); assert.equal(E(g, "f1(-0.02)"), "0.0"); assert.equal(E(g, "f1(-0.06)"), "-0.1");
  const tax = '{t:"tax",k:"inc",d:0.4},{t:"tax",k:"inc",d:0.65}'; assert.match(E(g, `provSent([${tax}],true)`), /^Raise federal income tax by 1\.05 points[^.]*\.$/); assert.deepEqual(J(g, `mrgTax([${tax},{t:"tax",k:"inc",d:-0.2},{t:"sp",k:"edu",d:5}])`).map(p => p.d), [1.05, -0.2, 5]);
  const used = new Set([...require("fs").readdirSync(__dirname + "/../desktop-preview/src").filter(f => f.endsWith(".js")).map(f => require("fs").readFileSync(__dirname + "/../desktop-preview/src/" + f, "utf8")).join("\n").matchAll(/\bpub\("([a-z_]+)"/g)].map(m => m[1]));
  const lab = J(g, "OFFICE_DRIVER"); for (const k of used) assert.ok(k in lab || ["scandal"].includes(k), `"${k}" has a plain label`); assert.ok(used.size > 20);
  assert.equal(E(g, 'ctSays({claim:"ultra",src:"order",lv:"F"})'), "that it goes further than Congress allowed"); for (const k of J(g, "Object.keys(CLAIM)")) assert.match(E(g, `ctSays({claim:"${k}",src:"law",lv:"S"})`), /^that it (?!is an? )/);
});

test("a year in the White House and a call that was answered are told in whole sentences", () => {
  const g = start(2); call(g);
  // the line in the quarter report: every way a governor can feel about the President, and a rate that did not move
  for (const rel of [45, 20, 0, -10, -25, -60]) for (const du of [0, 1, -.3]) {
    const t = E(g, `(()=>{const s=sxOpen().find(x=>x.k==="pgv"),d=s.d,g=who(s.cast.g.id),z=G.S[d.st];g.rel=${rel};g.bt=0;g.mem=[{q:G.n.q,k:"help",w:1,t:"x"}];d.res="fund";d.rq=G.n.q-3;d.u0=z.u-(${du});s.log=[];STY.pgv.step(s);const L=s.log.map(x=>x.t).join(" ")+" "+(s.end||"")+" "+(s.o||"");s.open=1;d.res=0;return L})()`);
    assert.match(t, /Gov\. [A-Z][^.]* (?:is |feels |has not )/, t); assert.doesNotMatch(t, /0\.0 point/, t); if (!du) assert.match(t, /the same as when they called/);
  }
});
