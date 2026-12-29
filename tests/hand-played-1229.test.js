"use strict";
// Faults found while playing one career by hand from creation (docs/screens/play-notes-1229.md, 2026-12-29).
const test = require("node:test"), assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader(), text = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function game(x = {}) { const g = load(); g.run(`render=()=>{};newGame(${JSON.stringify({ st: "WI", pt: "R", sd: 41, nm: "Rafael Ortega", start: "office", age: 40, se: "comp", ...x })});G.intro=0;MN.on=0;G.mm=[]`); return g; }
const FILE = `globalThis.bl=mkB("School Repair Act",parse("Grant $10 million to schools over 3 years.",h0()).P,{id:0,p:G.me.p},h0(),G.bid++);fileBill(bl,"SH",false)`;
test("a change on the quarter report is the difference between the two figures beside it", () => {
  const g = game(), h = text(g.run(`QREP={g:G,rows:[{lab:"Office budget",a:7.76,b:11.18,f:"omny"}],own:[],ev:[],also:[],came:[],desk:0,title:"Q2 2027"};qrepH()`));
  const m = h.match(/\$(\d+)k [▲▼] [+−]\$(\d+)k ?was \$(\d+)k/); assert.ok(m, h); assert.equal(+m[1] - +m[3], +m[2]);
});
test("the groups on a bill's page add up to the whole chamber", () => {
  const g = game(); g.run(FILE + `;bl.st="calendar"`); const n = JSON.parse(g.run(`JSON.stringify([coalOf(bl,true).reduce((a,x)=>a+x.y+x.u+x.n,0),members("SH").filter(m=>!m.P).length])`));
  assert.ok(n[1] > 50); assert.equal(n[0], n[1]); assert.match(g.run("coalH(bl)"), /Freedom Caucus/);
});
test("a pledge to a group is a promise to that group, not to the player", () => {
  const g = game(); g.run(FILE + `;mkDeal({k:"pledge",by:"me",mid:0,bill:bl.id,side:1,grp:GROUPS[0][0],t:"support "+bl.t+" (pledge to the "+GNAME(GROUPS[0][0])+")"})`);
  const h = text(g.run("G.foc=bl.id;campaign(bl)")), nm = g.run("GNAME(GROUPS[0][0])"); assert.ok(h.includes(`You promised the ${nm.replace(/^the /i, "")}: support`), h.slice(0, 600)); assert.doesNotMatch(h, /You promised Rafael/);
});
test("a member who agreed to a vote is not pressed for by name again: the next step names the leader", () => {
  const g = game(); g.run(FILE + `;bl.st="calendar";bl.sched=0`);
  const nm = g.run(`who(G.ld.SH.lead).nm`), h = q => text(g.run(q + ";JSON.stringify(pathOf(bl))"));
  assert.ok(h("bl.att=0;bl.pq=undefined;bl.pressed=0").includes(`Talk to ${nm} and ask for a vote`)); assert.ok(h("bl.att=.6").includes(`${nm} knows you want a vote`));
});
test("hiring is not the bright button when the budget cannot carry another salary", () => {
  const g = game(), h = () => g.run(`(dkPowers().filter(p=>/Hire/.test(p.t||p.l||""))).map(dkPowerBtn).join("")`);
  g.run("G.stf=0"); assert.match(h(), /class=""/); g.run("G.stf=1"); assert.match(h(), /class="s"/); assert.match(h(), /would pass the \$30k/);
});
test("leaving the witnesses to the staff is not told as nobody chosen", () => {
  const g = game(); g.run(FILE + `;bl.hd=G.n.q+1;bl.hn=0`); const h = () => g.run("String(statusOf(bl))"); assert.match(h(), /0 of 3 witnesses/); g.run("bl.wst=1"); assert.match(h(), /staff will choose/);
});
test("a step already told at the top of a story card is not told again under it", () => {
  const g = game(), s = `{act:[{q:0,t:"Call the office",r:"They promised nothing."}],log:[{y:1,t:"You: Call the office — They promised nothing."}]}`;
  assert.equal(g.run(`G.n.q=1;chxEarlierH(${s})`), ""); assert.match(g.run(`chxEarlierH({...${s},log:[{t:"The agency answered."}]})`), /Earlier/);
});
test("a lunch says somebody sits on the committee that has your bill only while that is so", () => {
  const g = game(); g.run(FILE + `;globalThis.cc=cmte("SH",bl.cm);globalThis.on1=who(cc.mem.find(i=>i));globalThis.off1=members("SH").find(m=>!m.P&&!cc.mem.includes(m.id))`);
  assert.match(g.run("dlLunch(on1)"), /has your bill/); assert.doesNotMatch(g.run("dlLunch(off1)"), /has your bill/); g.run(`bl.ch="SS"`); assert.doesNotMatch(g.run("dlLunch(on1)"), /has your bill/);
});
test("a bill that reaches the other chamber asks once who carries it, and says what each candidate brings", () => {
  const g = game(); g.run(FILE + `;bl.pass={SH:1};bl.ch="SS";bl.st="committee";bl.rc=[];carryPick(bl,"SS");fbTick()`);
  const L = JSON.parse(g.run(`JSON.stringify(G.inbox.filter(i=>i.st==="open"&&i.bill===bl.id))`)); assert.equal(L.length, 1, L.map(i => i.t).join()); assert.equal(L[0].k, "carry"); assert.match(L[0].body, /Chair .+ (is willing|is not willing)/);
  const say = L[0].opts.map(o => g.run(`cxlOf("i:${L[0].id}:${o.id}")`)); assert.ok(say.every(s => /in office|New to the chamber/.test(s) && /committee/.test(s)), say.join("|"));
});
test("several kept promises on one bill are one line in the quarter report", () => {
  const g = game(); g.run(FILE + `;globalThis.s0={q:G.n.q,cx:{dl:[]}};for(const m of members("SH").filter(m=>!m.P).slice(0,3)){mkDeal({k:"vote",by:"them",mid:m.id,bill:bl.id,t:bl.t,side:1});const d=G.dl[G.dl.length-1];s0.cx.dl.push(d.id);d.st="kept"}G.n.q++`);
  const L = JSON.parse(g.run("JSON.stringify(chxCame(s0))")).filter(e => /a vote for/.test(e.on)); assert.equal(L.length, 1); assert.match(L[0].now, /^All of them kept their word\.$/); assert.equal(L[0].ask.split(/, and |, | and /).length, 3);
});
test("a leader who would endorse you if asked can be asked right there", () => {
  const g = game(); g.run(`for(let i=0;i<4;i++){tick(1);G.en=null}G.inbox=[];globalThis.t1=endTargets()[0];who(t1.id).rel=20;G.cap=2`); const h = q => g.run(`chxEndAsk({res:${q}})`);
  const b = h('"You sat down with "+t1.nm+", who would now endorse you if you asked."'); assert.match(b, /onclick="chxClose\(\);askEnd\(\d+\)">Ask .+ for an endorsement \(1 slot\)/); assert.equal(h('"They are warmer."'), "");
  g.run("G.cap=0"); assert.match(h('"You sat down with "+t1.nm+", who would now endorse you if you asked."'), /disabled/);
});
test("an endorsement you asked for is told in the next quarter report, in the past tense", () => {
  const g = game(); g.run(`for(let i=0;i<4;i++){tick(1);G.en=null}G.inbox=[];globalThis.t1=endTargets()[0];who(t1.id).rel=40;globalThis.sq=qrSnap();G.camp.log.forEach(e=>QRTOLD.add(e));askEnd(t1.id);G.camp.log.unshift({q:G.n.q,t:"you meet privately with Gus Lombardi"})`);
  const t = g.run("qrCamp(sq)"); assert.ok(t.includes(g.run("t1.nm") + " (") && /\) endorsed you/.test(t), t); assert.match(t, /You met privately with Gus/);
});
test("a first law says how long it took, also for a bill filed in the first quarter of the career", () => {
  const g = game(); g.run(FILE + ";G.n.q=6"); assert.equal(g.run("bl.qn"), 0);
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/congress.js"), "utf8"); assert.ok(src.includes("b.qn??G.n.q") && !/b\.qn\|\|G\.n\.q/.test(src));
});
test("election night names only what moved after the last poll, and a second term is a re-election", () => {
  const g = game(); let s = 0; g.run("for(let i=0;i<7;i++){tick(1);if(!G.en)G.mm=[]}"); const e = JSON.parse(g.run("JSON.stringify([G.en&&G.en.mine,G.en&&G.en.mv,G.en&&G.en.cons,G.en&&G.en.myPoll,G.pw[G.pw.length-1].q])"));
  assert.equal(e[0], true); assert.ok(Number.isFinite(e[3])); assert.ok(e[1].every(x => x[0] !== "Debate"), JSON.stringify(e[1])); if (/^You w/.test(e[2])) assert.match(e[2], /^You were re-elected as State Representative/);
});
test("a law signed this year counts as acting on a platform promise, whenever the bill was filed", () => {
  const g = game(); g.run(FILE + `;globalThis.k=[...bx(bl).iss][0];G.plat=[k,"hlt"].filter((c,i,a)=>CATS[c]&&a.indexOf(c)===i);G.pls={hlt:1};G.n.q=7;G.bills=[];G.done=[bl];bl.qn=0;bl.st="law";bl.hist=[{q:"Q1 2027",ev:"intro"},{q:"Q3 2028",ev:"law"}];G.inbox=[];platTick()`);
  assert.equal(g.run("G.plat.length"), 2); assert.equal(g.run("G.pls[k]"), undefined); const t = g.run("G.inbox.map(i=>i.t).join()"); assert.match(t, /second year/i); assert.ok(!t.includes(g.run("CATS[k]")), t);
  g.run(`bl.hist=[{q:"Q1 2027",ev:"intro"}];G.pls={hlt:1};platTick()`); assert.equal(g.run("G.pls[k]"), 1);
});
test("people cards name the other party's members right, and give the reason somebody is cool", () => {
  const g = game(); g.run(`globalThis.M=members("SH").filter(m=>!m.P);remember(M[0],"help",6,"you helped",0);remember(M[1],"slight",-12,"you endorsed their rival",0);M[1].rel=-9`); const h = text(g.run("peopleCoalitionH(M)"));
  assert.doesNotMatch(h, /Democratics/); assert.match(h, /Bridge to the Democrats/); assert.match(h, /Coolest toward you .+?You endorsed their rival\./);
});
test("a leadership fight says whose caucus votes", () => {
  const g = game(); g.run(`G.n.q=8;rnd=()=>.01;members("SH").forEach(m=>{m.amb=.9;m.yrs=5;m.rel=0});G.sto=[];G.inbox=[];leadChallenge()`); const t = g.run(`G.inbox.map(i=>i.body).join()`);
  assert.match(t, /You have no vote in the Democratic caucus/); assert.match(t, /Nobody in that caucus counts you as a friend yet/); assert.doesNotMatch(t, /1 members|0 caucus/);
});
test("a hearing already set is held, even when the session has turned over; a bill without one still dies", () => {
  const g = game(), r = JSON.parse(g.run(`(()=>{const o=[];for(const lvl of ["S","F"]){G.n.q=9;const b={lvl,qn:7,st:"committee",hd:9,hn:0};o.push([sessEnded(b),sessLeft(b),sessEnded({lvl,qn:7,st:"committee"})])}return JSON.stringify(o)})()`));
  assert.deepEqual(r, [[false, 1, true], [false, 1, true]]);
});
test("the final check says when the session is about to end", () => {
  const g = game(), at = (q, l) => g.run(`G.n.q=${q};sessLate("${l}")`);
  assert.equal(at(0, "S"), ""); assert.match(at(7, "S"), /This legislative session ends when Q1 2029 begins\. A bill with no hearing set before Q2 2029 dies .+Filed in Q1 2029, it would have two full years/); assert.match(at(6, "F"), /This Congress ends when Q1 2029 begins/); assert.equal(at(8, "F"), "");
});
test("a file row says what came of your last step, not the log line, and its button names what it does", () => {
  const g = game(); assert.equal(g.run('sxSay("You: Build a coalition (1 slot) \u2014 Two members agreed.")'), "Two members agreed."); assert.equal(g.run('sxSay("The probe began.")'), "The probe began.");
});
test("a bill whose witnesses are settled does not ask for witnesses, and no group asks a sponsor to pledge their own bill", () => {
  const g = game(); g.run(FILE + ";bl.hd=G.n.q+1;bl.hn=0;bl.wit=[]"); const h = () => text(g.run("JSON.stringify(pathOf(bl))"));
  assert.match(h(), /Choose up to three witnesses/); g.run("bl.wst=1"); assert.doesNotMatch(h(), /Choose up to three/); assert.match(h(), /your staff will choose/);
  const n = own => g.run(`globalThis.sd=1;rnd=()=>.3;bl.st="calendar";bl.sp=${own ? "{id:0,p:G.me.p}" : `{id:members("SH").find(m=>!m.P).id,p:"D"}`};G.bills=[bl];G.gpq={};G.inbox=[];genGrp();G.inbox.filter(i=>i.k=="grp"&&i.bill==bl.id).length`);
  assert.equal(n(true), 0); assert.equal(n(false), 1);
});
test("an amendment is named in plain words, and quoted words inside speech use single marks", () => {
  const g = game(); g.run(`globalThis.b1=mkB("Senior Pay Act",parse("Pay $100 a year to every senior.",h0()).P,{id:0,p:G.me.p},h0(),G.bid++)`);
  const o = JSON.parse(g.run("JSON.stringify(amendOpts(b1,b1.p).map(a=>[a.l,a.d]))")); assert.ok(o.length > 3); assert.ok(o.some(x => x[0] === "Cut it to half of its size")); assert.ok(o.every(x => !/#\d|\d+% of its size/.test(x.join())), JSON.stringify(o));
  assert.equal(g.run('inQ("“A” is cut.")'), "‘A’ is cut.");
});
test("a long event in the quarter report ends at a sentence", () => {
  const g = game(); g.run(FILE + ";G.dig=[];log(bl,'SH','hearing','Hearing before the committee. Witnesses: '+'a very long name of a witness, '.repeat(5)+'and one more. Objections: Calvin Petrov — it has no audit safeguards and will not pass the way it is written now, say others.')");
  const t = g.run("G.dig[0].t"); assert.doesNotMatch(t, /…/); assert.match(t, /[.]$/); assert.doesNotMatch(t, /Objections/);
});
test("a failed override is told as a sentence", () => {
  const g = game(); assert.equal(g.run('vetoSay("Veto sustained: override failed (State House, Yeas 50, Nays 47; State Senate, Yeas 17, Nays 14; two-thirds of those present and voting needed in each chamber).")'), "It was vetoed, and the override fell short: 50 to 47 in the State House and 17 to 14 in the State Senate"); assert.equal(g.run('vetoSay("Never reached the floor.")'), "Never reached the floor.");
});
test("a dated floor vote is kept while the votes are in hand, a short one is not, and a safe count asks nothing", () => {
  const go = (y, dated) => { const g = game(); g.run(FILE.replace("Grant $10 million to schools over 3 years.", "Spend $60 million on education.") + `;bl.st="calendar";G.n.q=6;bl.fv=${dated ? 6 : 0};bl.att=${dated ? 0 : 1};bl.cos=[];globalThis.M=members("SH").filter(m=>!m.P);globalThis.lead=who(G.ld.SH.lead);lead.rel=0;bl.cmt={};[lead,...M.filter(m=>m!==lead&&m.p===lead.p),...M.filter(m=>m.p!==lead.p)].forEach((m,i)=>{bl.cmt[m.id]=i<${y}?2:-1});delete bl.pq;schedule("SH")`);
    return JSON.parse(g.run(`JSON.stringify([bl.idle,!!bl.fv,(i=>i&&[i.st,i.res])(G.inbox.find(i=>i.k=="floor"&&i.bill==bl.id)),pathOf(bl)])`)); };
  const a = go(95, 0); assert.equal(a[1], true, "a date is set"); assert.equal(a[2][0], "done"); assert.match(a[2][1], /the count is safe/); assert.match(JSON.stringify(a[3]), /Nothing more is needed/);
  assert.equal(go(95, 1)[0], 0, "the date holds"); assert.equal(go(40, 1)[0], 1, "too few votes and nobody pressing");
});
test("only a law of the last year counts for this year's promise: the quarter on the record is read as a number", () => {
  for (const [q, ok] of [["Q2 2028", 1], ["Q1 2027", 0], ["Q4 2032", 0]]) {
    const g = game(); g.run(FILE + `;globalThis.k=[...bx(bl).iss][0];G.plat=[k];G.pls={};G.n.q=7;G.bills=[];G.done=[bl];bl.qn=1;bl.hist=[{q:"${q}",ev:"law"}];platTick()`);
    assert.equal(g.run("G.pls[k]||0"), ok ? 0 : 1, q);
  }
});
test("the card on who carries a bill names each senator once and knows a chair calls the hearing", () => {
  const g = game(); g.run(FILE + `;bl.st="committee";bl.ch="SS";bl.org="SH";delete bl.carry;members("SS").forEach(m=>{(bl.cmt=bl.cmt||{})[m.id]=1});G.inbox=[];globalThis.car=carryPick(bl,"SS");globalThis.it=G.inbox.find(i=>i.k=="carry")`);
  const o = JSON.parse(g.run("JSON.stringify([it.opts.map(x=>x.l.replace(/^Keep /,'').replace(/ \\(committee\\)$/,'')),it.t])")); assert.equal(new Set(o[0]).size, o[0].length); assert.ok(o[0].length > 1); assert.match(o[1], /“School Repair Act”/);
  g.run(`cmte("SS",bl.cm).chair=car.id`); assert.match(g.run('carrySay(it,"staff")'), /chair of the committee, so the hearing is theirs to call/); assert.match(g.run('carryGate(bl,"SS")'), /^They chair the /);
});
test("the People list says a member of Congress held their job before, and a state legislator holds it", () => {
  const g = game(), j = JSON.parse(g.run(`JSON.stringify(["USH","SH"].map(c=>members(c).filter(m=>!m.P).map(m=>[jobSay(m),jobRow(m)])))`));
  assert.ok(j[0].length > 300 && j[1].length > 50); for (const [a, b] of j[0]) if (a) assert.match(b, /^(Former|Retired) /, b);
  const sit = j[1].find(([a]) => a && !/^(former|retired)/.test(a)); assert.equal(sit[1], sit[0][0].toUpperCase() + sit[0].slice(1));
});
test("the People list says the same about a person as the card above it", () => {
  const g = game(), j = JSON.parse(g.run(`(()=>{const h=peopleCoalitionH(members("SH").filter(m=>!m.P));return JSON.stringify([h.replace(/<[^>]+>/g," "),Object.values(PCSAY)])})()`));
  assert.ok(j[1].length >= 3, JSON.stringify(j[1])); for (const [apart, on] of j[1]) assert.ok(j[0].includes((apart ? "You differ on " : "You agree on ") + on), on);
});
test("before the first story the Stories page says so without claiming the desk is empty", () => {
  const src = require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/chamber-ch67.js"), "utf8"), a = src.indexOf("function firstDay()"), f = src.slice(a, src.indexOf("function storiesB"));
  assert.ok(a > 0); assert.match(f, /officeWork\(\)\.total/); assert.match(f, /on your desk/); assert.match(f, /"Office", 1/); assert.doesNotMatch(f, /Nothing is waiting/);
  const g = game(); let q = 0; while (q < 4 && !g.run("G.sx.st.length")) { g.run("tick(1);G.mm=[]"); q++; } assert.ok(q <= 1, "the first story opened after " + q + " quarters, the page says the next one");
});

test("the first step of the People cards: nobody twice, words that fit the views, and a leader where nobody close has a painting", () => {
  let led = 0;
  for (const pt of ["R", "D"]) for (const sd of [41, 7, 11]) {
    const g = game({ sd, pt }), j = JSON.parse(g.run(`(()=>{const M=members("SH").filter(m=>!m.P),h=peopleCoalitionH(M),ids=[...h.matchAll(/openPro\\((\\d+)\\)/g)].map(x=>+x[1]);
      pfPick=m=>{const l=G.ld.SH;return[l.lead,l.min].includes(m.id)};const h2=peopleCoalitionH(M).replace(/<[^>]+>/g," "),lead=[who(G.ld.SH.lead),who(G.ld.SH.min)].find(m=>m&&!m.P&&m.p===G.me.p);
      return JSON.stringify({ids,h:h.replace(/<[^>]+>/g," "),h2,lead:lead&&lead.nm,on:pfOn()})})()`));
    assert.ok(j.ids.length >= 2, j.h); assert.equal(new Set(j.ids).size, j.ids.length, j.h);
    for (const c of j.h.split("Open their file")) if (/Bridge to the|Thinks like you/.test(c)) assert.doesNotMatch(c, /You differ on/, c);
    if (j.on && j.lead) { led++; assert.match(j.h2, new RegExp("(Leads your party here|Thinks like you)\\s+" + j.lead), j.h2); }
  }
  assert.ok(led > 0, "at least one career must reach the leader's card");
});

test("residents who feel the same about an answer are one line, and one who feels otherwise keeps their own", () => {
  const g = game(); g.run(`G.con=[["Ann Lee","nurse"],["Bo Diaz","baker"],["Cy Park","clerk"]].map(([nm,job],i)=>({id:901+i,nm,job}))`);
  const say = L => g.run(`chxTold({sure:${JSON.stringify(L.map(([id, w]) => ({ t: "con", id, w, k: "c" + id })))},may:[]},"").S.map(f=>chxSay(f,0,{brief:1}).h.replace(/<[^>]+>/g,"")).join("|")`);
  assert.equal(say([[901, .3], [902, .3]]), "Ann Lee, nurse, and Bo Diaz, baker, will be a little more satisfied with you.");
  assert.equal(say([[901, .3], [902, .3], [903, .3]]), "Ann Lee, Bo Diaz and Cy Park will be a little more satisfied with you.");
  assert.equal(say([[901, .3], [902, -.3]]).split("|").length, 2);
});

test("People: both first steps stand in the page title at every window, and groups without a view are cards", { skip: (() => { try { require("playwright"); return false; } catch (e) { return "playwright is not installed"; } })(), timeout: 120000 }, async () => {
  const { chromium } = require("playwright"), { openLauncher } = require("./helpers/launcher.js"), l = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await p.goto(l.url); await p.waitForTimeout(1500);
    await p.evaluate(() => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: "office" }); G.intro = 0; MN.on = 0; G.mm = []; QREP = null; tab = "People"; render(); });
    for (const [w, h] of [[1440, 900], [1280, 720], [1138, 613], [1024, 768], [778, 745]]) {
      await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => render()); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const R = e => e.getBoundingClientRect(), hd = R(document.querySelector("header.scene")), B = [...document.querySelectorAll("header.scene .r80-next button")].map(R), T = [...document.querySelectorAll("header.scene h2, header.scene h3, header.scene .pb-bal > span:last-child")].map(e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }).filter(x => x.width); return { n: document.querySelectorAll(".r80-next").length, b: B.filter(x => x.width > 60 && x.right <= hd.right && x.bottom <= hd.bottom + 1).length, hit: B.some(x => T.some(t => t.left < x.right && t.right > x.left && t.top < x.bottom && t.bottom > x.top)), q: document.querySelectorAll(".grp-q").length, rows: document.querySelectorAll(".grp-r").length }; });
      assert.equal(r.n, 1, w + ": one row of first steps"); assert.equal(r.b, 2, w + ": both buttons inside the title"); assert.equal(r.hit, false, w + ": no button on top of words"); assert.ok(r.q >= 3); assert.equal(r.q + r.rows, 8, "every group is shown once");
    }
  } finally { await b.close(); await l.close?.(); }
});

test("words fit the player: resting costs no volunteers nobody has, and an executive signs bills instead of casting votes", () => {
  const V = require("node:vm"), fs = require("node:fs"), path = require("node:path"), src = fs.readFileSync(path.join(__dirname, "../desktop-preview/src/outlook.js"), "utf8"), f = /"out\/0:ign":(\(\)=>.*?),"out\/0:replan"/.exec(src);
  assert.ok(f, "the resting line depends on the volunteers"); const say = org => V.runInNewContext("(" + f[1] + ")()", { oo: () => ({ org }), Math });
  assert.doesNotMatch(say(0), /shrinks/); assert.match(say(6), /volunteer group you have built shrinks/);
  const g = /function grpRows\(\)\{return`<p class="m grp-key">\$\{(.*?)\} <span>/.exec(fs.readFileSync(path.join(__dirname, "../desktop-preview/src/screens.js"), "utf8")); assert.ok(g);
  const w = off => V.runInNewContext(g[1], { G: { off } }); assert.doesNotMatch(w(1), /votes you cast/); assert.match(w(2), /sign/); assert.match(w(0), /votes you cast/); assert.match(w(-1), /once you hold office/);
});

test("History's four first cards keep their words inside at every width of the ledger, and the citizen's Choose button covers no title", { skip: (() => { try { require("playwright"); return false; } catch (e) { return "playwright is not installed"; } })(), timeout: 120000 }, async () => {
  const { chromium } = require("playwright"), { openLauncher } = require("./helpers/launcher.js"), l = await openLauncher(), b = await chromium.launch();
  try {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await p.goto(l.url); await p.waitForTimeout(1500);
    const start = (x = "") => p.evaluate(x => { newGame({ st: "OH", pt: "D", sd: 7, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu"], start: x || "office" }); G.intro = 0; MN.on = 0; G.mm = []; QREP = null; }, x);
    await start(); await p.evaluate(() => { setExec("gov", G.me, "defeated"); G.off = 1; syncSeat(); G.yrs = 5; tab = "History"; render(); }); await p.waitForSelector(".hs-start");
    for (const w of [998, 760, 620, 420]) { const over = await p.evaluate(async w => { document.querySelector(".hs-start").style.setProperty("width", w + "px", "important"); await new Promise(r => setTimeout(r, 200)); return [...document.querySelectorAll(".hs-card")].map(c => { const box = c.getBoundingClientRect(); return Math.max(...[...c.children].map(e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().right; })) - box.right; }); }, w); assert.equal(over.length, 4); assert.ok(Math.max(...over) <= 0, w + ": " + over); }
    assert.ok(await p.evaluate(() => [...document.querySelectorAll(".vrtile-v")].length && [...document.querySelectorAll(".vrtile-v")].every(e => getComputedStyle(e).whiteSpace === "nowrap")), "0 / 0 stays on one line");
    await start("citizen"); await p.evaluate(() => { tab = "Stories"; render(); });
    for (const [w, h] of [[778, 745], [960, 600], [1138, 613], [1280, 720]]) { await p.setViewportSize({ width: w, height: h }); await p.evaluate(() => render()); await p.waitForTimeout(500);
      const gap = await p.evaluate(() => [...document.querySelectorAll(".ox-fit>.chx")].map(c => { const g = document.createRange(), t = [...c.querySelector("button").childNodes].find(n => n.nodeType === 3); g.selectNodeContents(t); const a = getComputedStyle(c, "::after"), left = c.getBoundingClientRect().right - parseFloat(a.right) - parseFloat(a.width) - (a.boxSizing === "border-box" ? 0 : parseFloat(a.paddingLeft) + parseFloat(a.paddingRight)), bottom = c.getBoundingClientRect().top + parseFloat(a.top) + 34; return Math.min(...[...g.getClientRects()].filter(r => r.top < bottom).map(r => left - r.right)); }));
      assert.ok(gap.length >= 4 && Math.min(...gap) >= 0, w + ": " + gap.map(Math.round)); }
  } finally { await b.close(); await l.close?.(); }
});
