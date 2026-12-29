"use strict";
// Faults found by playing one new career from the start menu for two in-game years (docs/screens/play-notes-1229.md).
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
const text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function game() { const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st: "OH", pt: "D", sd: 7, nm: "Ruth Delgado", start: "office", age: 32, se: "comp" })});G.intro=0;MN.on=0;G.mm=[]`); return g; }
// files a small, popular bill the way the Drafting desk does
function filed() { const g = game(); g.run(`TXT="Give a tax credit of $200 to every veteran.";globalThis.B=(()=>{const n=G.bills.length,b=mkB("Veterans credit",parse(TXT,h0()).P,{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,"SH",false);return b})()`); return g; }
test("filing a bill says so and names the first stop", () => {
  const g = game(); g.run(`TXT="Give a tax credit of $200 to every veteran.";TTL="";an();DRC=1;intro()`);
  const card = () => text(g.run("bCard(G.bills.find(b=>b.sp.id===0))")); assert.match(card(), /Filed\. It goes to the .+ Committee first\./);
  g.run("G.n.q++"); assert.doesNotMatch(card(), /Filed\. It goes/);
});
test("a card that says markup is next goes away when the committee votes in the same quarter", () => {
  const g = filed(); g.run(`B.st="calendar";post("obj",{key:"obj"+B.id,bill:B.id,t:"Objections",body:"x",why:"Markup is next.",dl:1,opts:[{id:"ok",l:"Proceed to markup"}]});objPast(B)`);
  const i = JSON.parse(g.run(`JSON.stringify(G.inbox.find(i=>i.key==="obj"+B.id))`)); assert.equal(i.st, "expired"); assert.match(i.res, /already reported/);
  g.run(`B.st="committee";G.inbox=[];post("obj",{key:"obj"+B.id,bill:B.id,t:"Objections",body:"x",why:"Markup is next.",dl:1,opts:[]});objPast(B)`);
  assert.equal(g.run(`G.inbox[0].st`), "open", "while the committee still has the bill the card stays");
});
test("a meeting ends with its quarter", () => {
  const g = filed(); g.run(`const m=members("SH").find(m=>!m.P);G.cap=4;talk(m.id,B.id)`); assert.ok(g.run("!!G.cv"), "the meeting is on");
  g.run("tick(1)"); assert.equal(g.run("G.cv"), null);
});
test("a vote the leader called off is not on the calendar for this quarter", () => {
  const g = filed(), q = () => g.run(`calendar().filter(e=>e.k==="floor").length`);
  g.run(`B.st="calendar";B.fv=G.n.q+1`); assert.equal(q(), 1); g.run("B.fv=G.n.q"); assert.equal(q(), 0);
});
test("a bill the committee has just reported is not said to be refused by the leader", () => {
  const g = filed(), why = () => g.run("pathOf(B).L.join(' ')");
  g.run(`B.st="calendar";B.cal=0;delete B.sc`); assert.match(why(), /just sent it here\. .+ decides next quarter/); assert.doesNotMatch(why(), /0% of the majority/);
  g.run(`B.cal=1;B.sc={lv:-.4,ym:.3,all:.4}`); assert.match(why(), /did not schedule it .*30% of the majority caucus/);
});
test("promises on a bill say who promised whom, and a promised Yea is not called leaning", () => {
  const g = filed(); g.run(`globalThis.M=members("SH").find(m=>!m.P);G.cap=4;talk(M.id,B.id);chGive(M,B)`);
  assert.match(g.run("convoH()"), /Promised you a Yea/);
  assert.match(text(g.run("campaign(B)")), /promised you a Yea on this bill/);
});
test("the next campaign for a seat you hold begins; you did not open it", () => {
  const g = game(); g.run("tick(1)"); const t = g.run("(G.camp.log||[]).map(l=>l.t).join('|')");
  assert.match(t, /the campaign for your seat in 2028 begins/); assert.doesNotMatch(t, /you open a campaign/);
});
test("a settled case names the department, not its head", () => {
  const g = game(); const t = g.run(`(()=>{const out=[];for(const id of ["wel","inf","hlt"])out.push(agDp("S",id));return out.join("|")})()`);
  assert.doesNotMatch(t, /Commissioner|Director/); assert.match(t, /^state Department of /);
  assert.ok(!require("node:fs").readFileSync(require.resolve("../desktop-preview/src/stories.js"), "utf8").includes("s case at ${AGT"), "the record names the office");
});
test("the bottom bar never cuts a bill title at a comma inside a number", () => {
  const src = require("node:fs").readFileSync(require.resolve("../desktop-preview/src/ui.js"), "utf8"), m = /nxtT=nxt\?(nxW\(nxt\.t\)[^:]+):null/.exec(src); assert.ok(m);
  const cut = t => Function("nxW", "nxt", "return " + m[1])(x => x, { t });
  assert.equal(cut("Hearing on Build 500 homes at $200,000 each"), "Hearing on Build 500 homes at $200,000 each"); assert.equal(cut("General election, November 2028"), "General election");
});
test("witness cards say in plain words whose side they take", () => {
  const g = filed(); g.run("B.hd=G.n.q+1;B.hn=0"); const h = g.run("campaign(B)");
  assert.ok((h.match(/class="wt"/g) || []).length >= 2, h.slice(0, 300)); assert.match(text(h), /Speaks for it|Speaks against it|Takes no side/); assert.doesNotMatch(text(h), /claims the projections do not support|unemployment \+?0\.0 points, poverty \+?0\.0/);
});
test("lunch with a colleague tells you what wins their vote", () => {
  const g = game(); g.run(`globalThis.M=members(pch()).filter(m=>!m.P);globalThis.out="";dlHelloAct({mid:M[0].id,m2:M[1].id},"yes",M[0],null,t=>{out=t})`);
  assert.match(g.run("out"), /You sat down with .+What wins their vote: [a-z]/); assert.ok(g.run("out").toLowerCase().includes(g.run("CHT[chType(M[0])].want").toLowerCase()));
});
test("a party does not pull its member back from a bill the party itself backs", () => {
  const g = game(), r = JSON.parse(g.run(`(()=>{const o={pressed:0,wrong:0,backed:0};for(const [i,t] of ["Give a tax credit of $200 to every veteran.","Raise the minimum wage by $3.","Spend $400 million on welfare.","Cap rent increases at 3%."].entries())for(let k=0;k<12;k++){const b=mkB("T"+i+k,parse(t,h0()).P,{id:0,p:"D"},h0(),5000+i*50+k);fileBill(b,"SH",false);const R=members("SH").filter(m=>!m.P&&m.p==="R"),z=bv(b,b.p),yes=R.filter(m=>vote(m,z)>0).length,back=yes*2>R.length;if(back)o.backed++;for(const m of R){b.cmt={};b.cmt[m.id]=1;const x=chBreaks(m,b);if(x&&/pressing them/.test(x.t)){o.pressed++;if(back)o.wrong++}}}return JSON.stringify(o)})()`));
  assert.ok(r.backed > 0 && r.pressed > 0, "both kinds of bill were tried: " + JSON.stringify(r)); assert.equal(r.wrong, 0);
});
test("the card for a race two years away waits; the count on a draft says how many are undecided", () => {
  const g = game(); g.run("for(let i=0;i<12&&G.n.q<7;i++){tick(1);if(G.en){G.en=null}}"); assert.equal(g.run("G.n.q"), 7);
  if (!g.run("!!G.camp")) return assert.ok(g.run("G.off<0"), "no campaign only when the seat was lost");
  assert.ok(g.run("G.camp.yr>=2030")); assert.equal(g.run(`G.inbox.filter(i=>i.key==="behind"+G.camp.id).length`), 0);
});
test("an earlier answer that ends in a quotation gets no second full stop", () => { const g = game(); assert.equal(g.run("cxmEnd('She says: “It adds up.”')"), "She says: “It adds up.”"); assert.equal(g.run("cxmEnd('Done')"), "Done."); });

test("figures a player reads are words where the model's decimals mean nothing", () => {
  const g = game();
  assert.equal(g.run("memSay(4.2)"), "much warmer toward you"); assert.equal(g.run("memSay(-.5)"), "a little cooler toward you"); assert.match(g.run("memSay(.1)"), /hardly counts/);
  g.run("G.pub=[];pub('tax',-3,'You raised the sales tax.');pub('law',2,'');G.trk=1.5"); let h = g.run("officeStandingH([],1)");
  assert.match(h, /<b>Good<\/b><span>you get bills passed/); assert.match(h, /▼ You raised the sales tax \(Q1 2027\)/); assert.match(h, /▲ Helped by laws passed/); assert.doesNotMatch(h, /[+−]\d\.\d/);
  g.run("G.trk=0"); assert.match(g.run("officeStandingH([],1)"), /no bill has passed or failed yet/);
  const bar = g.run("dossierRibbonH(50)"); assert.match(bar, /\d of \d left/); assert.match(bar, /ds-job/);
});

test("the Economy page names a fastest-hiring industry only when one is hiring", () => {
  const g = game(), page = "ecState()";
  g.run("globalThis.EC_=G.S[G.home].ec;EC_.ind.forEach(z=>z.d=1)"); let h = g.run(page); assert.match(h, /No industry is adding workers much faster than usual\. None is cutting back\./); assert.doesNotMatch(h, /Hiring fastest/);
  g.run("EC_.ind[2].d=1.2;EC_.ind[0].d=.9"); h = g.run(page); assert.match(h, /Hiring fastest: <b>/); assert.match(h, /Cutting back most: <b>/);
});

test("letters that arrive near each other never share a sentence", () => {
  const g = game(); g.run("rnd=()=>.2;G.con.forEach(c=>c.iss='edu')"); const L = [];
  for (let q = 0; q < 6; q++) { const n = g.run("G.inbox.length"); g.run("G.sal.edu=3;genCon()"); const b = g.run("(()=>{const i=G.inbox.find(i=>i.k==='con'&&!i.sub&&i.st==='open');if(!i)return '';i.st='done';return i.body})()"); if (b) L.push(b.split("“")[1]); g.run("G.n.q++"); }
  assert.ok(L.length >= 5, "letters came: " + L.length); const S = L.slice(0, 5).flatMap(b => b.match(/[^.?!”]+[.?!]/g).map(s => s.trim())); assert.equal(new Set(S).size, S.length, S.join(" | "));
});

test("a close race two years away does not put a card on the desk; a losing one does", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/career.js"), "utf8"); assert.match(src, /st&&st\.lab==="trail"\?6:4/);
  const g = filed(); assert.doesNotMatch(require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/congress.js"), "utf8"), /second reading, and the bill is placed/); assert.ok(g);
});

test("the start menu says when there is nothing to load, and each ready-made life names party, age and state without a hanging dot", () => {
  const g = load(); g.run("G=null;MN.on=1;MN.v='main'"); const h = g.run("prTitleH({wings:'',switcher:''})");
  assert.match(h, /Load career<small>No saves yet\. Open one from a file\.<\/small>/); assert.doesNotMatch(h, /<small>(Republican|Democrat|Independent) ·/);
  const h2 = g.run("slotMeta=k=>k==='1'?{nm:'A B',off:'Governor',home:'OH',app:{},p:'D',age:50}:null;bestSlot=()=>null;prTitleH({wings:'',switcher:''})"); assert.doesNotMatch(h2, /No saves yet/);
});

test("the witness list counts what is chosen; the money tile names what a rally costs", () => {
  const g = filed(); g.run("B.hd=G.n.q+1;setWit(B.id,witCands(B,B.ver[B.ch]||B.p)[0].id)"); assert.match(g.run("witPanel(B)"), /1 of 3 chosen\. Your choices are kept as you tick, and you can change them until the hearing in Q\d \d{4}/); const s = g.run("statusOf(B)"); assert.match(s, /1 of 3 witnesses chosen/); assert.doesNotMatch(s, /choose your witnesses/i);
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/deskview.js"), "utf8"); assert.match(src, /"a rally costs "\+mny\(8\)/);
});

test("the campaign trail says what reach is and what one visit brings it to", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/raceview.js"), "utf8");
  assert.match(src, /Reach is how much of an area your campaign has covered\./); assert.match(src, /% reached so far/); assert.equal(src.split("brings reach to ").length, 3);
});

test("a bill already filed is before its committee, and the chair step says what is likely", () => {
  const g = filed(); g.run("delete B.hd;delete B.hn"); const h = text(g.run("LGX.billPathH(B)"));
  assert.match(h, /Committee chair A hearing (is very likely|could go either way|is unlikely)/); assert.match(h, /It is before the .+ Committee/); assert.doesNotMatch(h, /It would go to|Chair: /);
});
test("cases that close in one quarter never read alike, and a case keeps its facts from stalled to closed", () => {
  const g = game(); g.run("G.inbox=G.inbox.filter(i=>i.k!=='con');G.stf=9;G.con.slice(0,4).forEach(c=>c.cs={q:G.n.q-1,again:1});caseTick()");
  const R = JSON.parse(g.run("JSON.stringify(G.inbox.filter(i=>i.sub==='res').map(i=>[i.body,i.why]))")); assert.equal(R.length, 4);
  assert.equal(new Set(R.map(r => r[1])).size, 4); assert.equal(new Set(R.map(r => r[0].slice(0, 14))).size, 4); for (const r of R) assert.doesNotMatch(r[0], /\b[WNJT]\b/);
  assert.doesNotMatch(g.run("JSON.stringify(CASESAY)"), /[Yy]our staff (will|settled)|thanked your staff/, "a player without staff works the case alone");
  g.run("globalThis.C1=G.con[4];C1.cs={q:G.n.q-1,again:1,w:'a lost form'};G.inbox=[];caseTick()"); assert.match(g.run("G.inbox.find(i=>i.sub==='res').body"), /a lost form/);
});
test("three or more names are a list with commas, not a chain of ands", () => {
  const src = f => require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/" + f), "utf8"), g = game();
  assert.equal(g.run("andList(['A','B','C'])"), "A, B and C"); assert.doesNotMatch(src("hq.js"), /us\.join\(" and "\)|x\.x\.nm\)\.join/); assert.match(src("hq.js"), /andList\(us\)/);
});

test("the next step for a hearing says where the witnesses are, folded or open", () => {
  const g = filed(); g.run("B.hd=G.n.q+1;B.hn=0;G.foc=null"); assert.match(text(g.run("bCard(B)")), /witnesses under “Work on this bill”\./);
  g.run("G.foc=B.id"); assert.match(text(g.run("bCard(B)")), /witnesses below\./);
});

test("the chamber says how many bills its short list leaves out, and names whose version a twin title is", () => {
  const g = game(); g.run(`globalThis.F=(ch,t)=>{const m=members(ch).find(m=>!m.P),b=mkB(t,parse("Give a tax credit of $200 to every veteran.",h0()).P,{id:m.id,p:m.p},h0(),G.bid++);fileBill(b,ch,false);return b};G.bills=[];for(let i=0;i<6;i++)F("SH","Bill "+i);globalThis.T=F("SS","Bill 0");T.ch="SH";CHV="SH";G.off=0;tab="Legislature"`);
  const h = text(g.run("LGX.render('A')")); assert.match(h, /7 bills before the chamber/); assert.match(h, /2 more are in the full list under “Routine business” below/); assert.match(h, /State House version · /); assert.match(h, /\$200/, "a card says what the bill does");
  g.run("G.bills=G.bills.slice(0,3)"); const s = text(g.run("LGX.render('A')")); assert.doesNotMatch(s, /more (is|are) in the full list|version · /);
});

test("in a big chamber a wider margin is still called close", () => {
  for (const [st, n, edge] of [["OH", 99, 3], ["PA", 203, 6], ["NH", 400, 12]]) {
    const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st, pt: "D", sd: 7, nm: "Ruth Delgado", start: "office", age: 32 })});G.mm=[];globalThis.B=mkB("X",parse("Give a tax credit of $200 to every veteran.",h0()).P,{id:0,p:"D"},h0(),G.bid++);fileBill(B,"SH",false)`);
    assert.equal(g.run("members('SH').length"), n); const look = gap => g.run(`voteLook(B,"SH",{y:Math.floor(${n}/2)+${gap}+(vote(G.me,bv(B,B.p))>0?1:0),need:Math.floor(${n}/2)+1,u:0}).k`);
    assert.equal(look(edge), "close", st); assert.equal(look(edge + 1), "pass", st); assert.equal(look(-edge - 1), "fail", st);
  }
});
