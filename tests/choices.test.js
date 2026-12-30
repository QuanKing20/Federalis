"use strict";
// Choices (desktop-preview/src/choices.js): what a card says an answer will do must be what happens, and looking must change nothing.
const test = require("node:test"), assert = require("node:assert/strict");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
const HELP = `
var chxKeys=()=>{const out=[];for(const it of G.inbox){if(it.st!="open"||it.k=="sx")continue;for(const o of it.opts)if(!CXNAV.has(o.id))out.push("i:"+it.id+":"+o.id)}
 for(const s of sxOpen()){const a=sxStatus(s).a;if(a)for(const o of a.opts)if(!o.lock)out.push("s:"+s.id+":"+o.id)}return out};
var chxDo=k=>{const m=/^([is]):(\\d+):(.+)$/.exec(k);CXR=null;m[1]=="s"?sxDo(+m[2],m[3]):inboxAct(+m[2],m[3]);return CXR};
var chxStart=(st,pt,sd,off)=>{MN.on=0;newGame({st,pt,sd,nm:"QA",start:"office",age:44});G.intro=0;if(off){G.off=off;syncSeat();setExec(off==1?"gov":"pres",G.me);G.bud=OFFB[off]||0;G.me.held=1}};
var chxAll=()=>JSON.stringify([G,R]);`;
const start = (st, pt, sd, off = 0) => { const g = load(); g.run(HELP + `chxStart("${st}","${pt}",${sd},${off})`); return g; };
const CAREERS = [["OH", "R", 3, 0], ["TX", "D", 9, 0], ["NC", "R", 5, 1], ["OH", "R", 6, 2]];

test("reading what every answer would do changes neither the game nor its dice", () => {
  for (const c of CAREERS) {
    const g = start(...c), h = start(...c); let read = 0;
    for (let q = 0; q < 4; q++) {
      const r = J(g, `(()=>{const a=chxAll(),K=chxKeys(),t=[tab,msg];for(const k of K){chxNow(k);chxNow(k.replace(/:[^:]+$/,":~"))}return{same:a===chxAll(),n:K.length,view:tab===t[0]&&msg===t[1],hooks:[hnK,rndB,CXDRY,CXW]}})()`);
      assert.ok(r.same, `${c} quarter ${q}: the game changed`); assert.ok(r.view); assert.deepEqual(r.hooks, [0, 0, 0, null]); read += r.n;
      for (const x of [g, h]) x.run("tick();if(G.en)G.en.seen=1");
    }
    assert.ok(read > 20, `only ${read} answers read`);
    assert.equal(g.run("chxAll()"), h.run("chxAll()"), `${c}: a career that looked ended up different`);
  }
});

const SIGNED = [];
// Once, drawing a bill-signing card signed and then vetoed the real bill (GA governor, 2026-12-28), because one lookup reached the real game. Every answer of every kind of card, the save compared after each card.
const VIEW = `JSON.stringify([tab,msg,DR,TTL,TXT,DFID,DRC,ICH,CHV,CHVO,STC,CD,SXV,PRO,TTLX,HM,DKS,HSUB,XSEL,CTV,CTC,CTA,NWS,RKS,ESUB,ENSUB,JSUB,SVWARN,SVFAIL,ADV,ST,sxActing,hnK,rndB,rndN,CXDRY,CXW])`;
for (const c of [["GA", "R", 21, 1], ["OH", "R", 4, 2], ["TX", "D", 9, 0], ["PA", "D", 11, 0]]) test(`drawing any card, with every answer tried, leaves the save and the desk as they were: ${c.join(" ")}`, () => {
  const g = start(...c), kinds = new Set(), bad = []; let n = 0;
  for (let q = 0; q < 22; q++) {
    g.run("tick();if(G.en)G.en.seen=1");
    const rows = J(g, `(()=>{const out=[],by={};for(const k of chxKeys()){const c=k.match(/^.:\\d+/)[0];(by[c]=by[c]||[]).push(k)}for(const c in by){const it=c[0]=="i"?G.inbox.find(x=>"i:"+x.id==c):null,s=c[0]=="s"?G.sx.st.find(x=>"s:"+x.id==c):null,kd=it?it.k+"/"+(it.sub||""):s.k+"/"+s.stg;
      const a=saveText(),v=${VIEW};for(const k of by[c].concat(c+":~"))chxNow(k);out.push([kd,a===saveText(),v===${VIEW},by[c].length])}return out})()`);
    for (const [k, same, view, m] of rows) { kinds.add(k); n += m; if (!same) bad.push(`${k} changed the career in quarter ${q}`); if (!view) bad.push(`${k} changed what another screen shows in quarter ${q}`); }
    g.run(`(()=>{const seen=new Set();for(const k of chxKeys()){const c=k.match(/^.:\\d+/)[0];if(seen.has(c))continue;seen.add(c);const L=chxKeys().filter(x=>x.startsWith(c+":"));if(L.length&&(G.n.q+seen.size)%3)chxDo(L[(G.n.q*7+seen.size*3)%L.length])}})()`);
  }
  assert.deepEqual([...new Set(bad)], []); assert.ok(n > 60 && kinds.size >= 8, `${n} answers, ${[...kinds]}`);
  if ([...kinds].some(k => k.startsWith("pvs/"))) SIGNED.push(c.join(" "));
});
// Not every executive is sent a bill in five years, so the careers are taken together, and more are tried if these had none.
test("drawing a bill-signing card, with every answer tried, leaves the save as it was", () => {
  let n = SIGNED.length;
  for (const c of [["OH", "R", 6, 2], ["PA", "D", 11, 1], ["TX", "R", 3, 1], ["OH", "D", 5, 2]]) { if (n) break; const g = start(...c);
    for (let q = 0; q < 22; q++) { g.run("tick();if(G.en)G.en.seen=1"); const r = J(g, `(()=>{const K=chxKeys().filter(k=>k[0]=="s"&&(G.sx.st.find(x=>x.id==+k.split(":")[1])||{}).k=="pvs"),a=saveText();K.forEach(k=>chxNow(k));return{n:K.length,same:a===saveText()}})()`); assert.ok(r.same); n += r.n; } }
  assert.ok(n > 0, "no bill came up for signature in any career");
});
test("an attempt is never given away: a vote trade and the talking points can go either way on the card", () => {
  const g = start("OH", "R", 3);
  const r = J(g, `(()=>{G.n.q=5;const M=members("SH").filter(m=>!m.P),out=[];const mk=(sp,id)=>{const b=JSON.parse(JSON.stringify(G.bills.find(x=>x.ch=="SH")));b.id=id;b.sp=sp;b.st="calendar";b.ch="SH";G.bills.push(b);return b};
    const mine=mk({id:0,p:"R",nm:"QA"},990001),T=M.slice().sort((a,b)=>V(a,bv(mine,mine.p))-V(b,bv(mine,mine.p)));
    for(const m of [T[0],T[T.length-1]]){const b=mk({id:m.id,p:m.p,nm:m.nm},990002+out.length);const it=post("ask",{key:"t"+b.id,sub:"trade",mid:m.id,bill:b.id,ch:"SH",t:"A trade",body:"x",dl:1,opts:[{id:"yes",l:"Promise"},{id:"swap",l:"Agree if they back your bill"},{id:"no",l:"Decline"}]});G.cap=3;const o=chxNow("i:"+it.id+":swap");out.push({sure:(o.sure||[]).map(f=>f.t+(f.by||"")),h:chxBodyH(o,"")})}
    for(const skep of [.05,.99]){const j=G.sx.jr[0];j.skep=skep;G.me.acc=[];const s=sxMake("int",G.home,{j:{k:"j",id:j.id}},{j:j.id},"x",{});sxAsk(s,0);const o=chxNow("s:"+s.id+":spin");out.push({sure:(o.sure||[]).filter(f=>f.t!="cap"&&f.t!="set").map(f=>f.t),h:chxBodyH(o,"")});sxEnd(s,"x")}return out})()`);
  assert.equal(r.length, 4);
  for (const x of r) { assert.match(x.h, /Not certain:/, JSON.stringify(x)); assert.ok(!x.sure.includes("dealthem") && !x.sure.includes("who") && !x.sure.includes("pub"), JSON.stringify(x)); }
});

for (const c of CAREERS) test(`everything stated as fact happens: ${c.join(" ")}`, () => {
  const g = start(...c); let checked = 0, facts = 0; const bad = [], kinds = new Set();
  for (let q = 0; q < 16; q++) {
    g.run("tick();if(G.en)G.en.seen=1");
    const rows = J(g, `(()=>{const out=[],seen=new Set();for(let i=0;i<5;i++){const K=chxKeys().filter(k=>!seen.has(k.replace(/:[^:]+$/,"")));if(!K.length)break;const k=K[(G.n.q*7+i*3)%K.length];seen.add(k.replace(/:[^:]+$/,""));
      const it=k[0]=="i"?G.inbox.find(x=>x.id==+k.split(":")[1]):null,kind=it?it.k+"/"+(it.sub||""):G.sx.st.find(x=>x.id==+k.split(":")[1]).k,o=chxNow(k);if(o.none||o.roll){out.push({k,kind,skip:1});chxDo(k);continue}
      const r=chxDo(k),stay=o.sure.some(f=>f.t=="open");if(stay)continue;out.push({k,kind,got:!!r,n:o.sure.length,miss:r?o.sure.filter(f=>!r.facts.some(x=>x.k===f.k&&chxSg(x)===chxSg(f)&&(!f.txt||f.t!="who"||x.txt===f.txt))).map(f=>f.k+(f.txt?" "+f.txt:"")):[],extra:r?r.facts.filter(f=>!o.sure.concat(o.may).some(x=>x.k===f.k)).map(f=>f.k):[]})}return out})()`);
    for (const r of rows) { kinds.add(r.kind); if (r.skip) continue; checked++; facts += r.n; if (!r.got) bad.push(`${r.kind} ${r.k}: no receipt`); if (r.miss.length) bad.push(`${r.kind} ${r.k}: said but did not happen: ${r.miss}`); if (r.extra.length) bad.push(`${r.kind} ${r.k}: happened but was not said: ${r.extra}`); }
  }
  assert.deepEqual(bad, []); assert.ok(checked >= 20 && facts >= 30 && kinds.size >= 6, `${checked} answers, ${facts} facts, ${kinds.size} kinds`);
});

test("a vote card says how the sponsor will remember each vote, and that is what the roll call leaves behind", () => {
  let seen = 0;
  /* how many cards name the sponsor depends on the career, so several are read */ for (const sd of [3, 4, 5, 8, 9, 11]) for (const v of ["y", "n"]) {
    const g = start("OH", "R", sd); let it = null;
    for (let q = 0; q < 14 && !it; q++) { g.run("tick();if(G.en)G.en.seen=1"); it = J(g, `G.inbox.find(i=>i.st=="open"&&i.k=="vote")||null`); }
    if (!it) continue;
    const f = J(g, `(()=>{const b=G.bills.find(x=>x.id==${it.bill}),o=chxNow("i:${it.id}:${v}");return{sp:b.sp.id,roll:o.roll,f:(o.sure||[]).find(x=>x.t=="who"&&x.id==b.sp.id&&x.txt)||null}})()`);
    assert.equal(f.roll, "When the roll is called");
    g.run(`inboxAct(${it.id},"${v}")`);
    assert.match(g.run("chxReceiptH()"), /When the roll is called/);
    if (!f.f) continue;
    const bill = `(G.bills.concat(G.done).find(x=>x.id==${it.bill}))`, n = J(g, `(${bill}.rc||[]).length`);
    g.run("tick()"); if (J(g, `(${bill}.rc||[]).length`) === n) continue;
    seen++; assert.ok(J(g, `(who(${f.sp}).mem||[]).some(m=>m.t===${JSON.stringify(f.f.txt)})`), `${f.f.txt} was not remembered`);
  }
  assert.ok(seen >= 3, `only ${seen} roll calls compared`);
});

test("an uncertain answer is called uncertain: an interview on talking points can go either way", () => {
  let either = 0;
  for (const sd of [3, 7]) {
    const g = start("OH", "R", sd); let s = null;
    for (let q = 0; q < 40 && !s; q++) { g.run("tick();if(G.en)G.en.seen=1"); s = J(g, `(()=>{const s=sxOpen().find(s=>s.k=="int"&&sxStatus(s).a&&sxStatus(s).a.opts.some(o=>/talking points/.test(o.l)&&!o.lock));return s?{id:s.id,o:sxStatus(s).a.opts.find(o=>/talking points/.test(o.l)).id}:null})()`); }
    assert.ok(s, "no interview came up");
    g.run("for(const j of G.sx.jr)j.skep=.4"); // a reporter who sometimes checks; one with skep above .75 always does, and then the card says so
    const h = g.run(`chxBodyH(chxNow("s:${s.id}:${s.o}"),"")`);
    if (/Not certain:.*could go either way/.test(h)) either++; assert.doesNotMatch(h, /%|chance|odds/i);
  }
  assert.ok(either >= 1);
});

test("putting a decision off never spends a schedule slot or puts words in the player's mouth", () => {
  let n = 0;
  for (const c of CAREERS) { const g = start(...c);
    for (let q = 0; q < 18; q++) { g.run("tick();if(G.en)G.en.seen=1");
      for (const r of J(g, `chxKeys().filter(k=>/^s:.*:ign$/.test(k)).map(k=>{const o=chxNow(k),s=G.sx.st.find(x=>x.id==+k.split(":")[1]);return{k:s.k,none:!!o.none,f:(o.sure||[]).filter(f=>f.t=="cap"||f.t=="pub"&&/You (made|explained|took|met)/.test(f.txt||"")).map(f=>f.k)}})`)) { n++; assert.ok(!r.none, `${r.k}: the button does nothing`); assert.deepEqual(r.f, [], r.k); } } }
  assert.ok(n > 30, `${n} seen`);
});

test("the receipt is shown once, belongs to this game and quarter, and is never saved", () => {
  const g = start("OH", "R", 3); g.run("tick();tick()");
  const k = J(g, `chxKeys().find(k=>k[0]=="i")`); g.run(`chxDo("${k}")`);
  assert.match(g.run("chxReceiptH()"), /Decided · Q\d 20\d\d/); assert.equal(g.run(`Object.keys(G).some(k=>/^C[HX]R|facts/.test(k))||JSON.stringify(G).includes('"facts"')`), false);
  g.run("tick()"); assert.equal(g.run("chxReceiptH()"), "");
});
test("a strong effect on voters is never folded away as a lesser one", () => {
  const g = start("OH", "R", 3), F = `{sure:[{t:"word",k:"w",w:-1,by:"me",ok:false,txt:"a"},{t:"grp",k:"g1",g:"tpa",w:-20},{t:"who",k:"p",nm:"Al",w:1.5},{t:"grp",k:"g2",g:"cha",w:-2},{t:"pub",k:"pub",w:-3,txt:"You broke your word"}],may:[]}`;
  const h = g.run(`chxBodyH(${F},"")`); assert.match(h, /Voters<\/b> will hold it against you, strongly/); assert.match(h, /3 more effects/);
});
test("another panel can join: forecast, real choice, receipt, and a refusal leaves none", () => {
  const g = start("OH", "R", 3); g.run(`CXP.plan=r=>()=>{if(r=="no")return false;pub("press",1,"You knocked on doors");msg="You knocked on doors."}`);
  const before = g.run("chxAll()"); assert.match(g.run(`chxBodyH(chxNow("plan:1"),"")`), /Voters<\/b> will hold it in your favor/); assert.equal(g.run("chxAll()"), before);
  g.run(`chxAct("plan:1","Knock on doors","This quarter")`); assert.ok(g.run(`chxHas("x")`)); assert.match(g.run("chxReceiptH()"), /Knock on doors[\s\S]*You knocked on doors\.[\s\S]*hold it in your favor/);
  g.run(`chxAct("plan:no","No","This quarter")`); assert.equal(g.run(`chxHas("x")`), false);
});
test("text a player typed is escaped in the forecast and the receipt", () => {
  const g = start("OH", "R", 3);
  for (const t of ["deal", "cmt", "law", "ord", "news", "word"]) assert.doesNotMatch(g.run(`[0,1].map(p=>chxSay({t:"${t}",by:"me",txt:"<img src=x>",w:1,id:0},p).h).join("")`), /<img/);
});
test("money from the state reserve is the amount the story names, not the amount per resident", () => {
  const g = start("NC", "R", 5, 1); g.run("for(let i=0;i<5;i++){tick();if(G.en)G.en.seen=1}");
  const r = J(g, `(()=>{G.S[G.home].res=1000;let s;sxRng(()=>{s=STY.grid.mk()});sxAsk(s,0);const o=chxNow("s:"+s.id+":imp");return{cost:s.d.cost,res:((o.sure||[]).find(f=>f.t=="res")||{}).w}})()`);
  assert.ok(r.cost > 20 && Math.abs(-r.res - r.cost) <= 1, JSON.stringify(r));
});
test("a campaign plan says what it does to the organization, the name and the debate practice, and only that", () => {
  const g = start("OH", "R", 7); g.run("while(!filingOpen()||G.n.q<4){tick();if(G.en)G.en.seen=1}setRun('seat');G.cap=4;G.cash=5000"); assert.ok(g.run("!!(G.camp&&!G.camp.dead&&G.camp.cs[G.me.id])"));
  g.run(`CXP.camp=r=>()=>{const s=cs(G.camp,G.me);if(r=="org")s.gnd+=6;if(r=="name")s.nid+=4;if(r=="prep")s.prep++;if(r=="class")G.camp.vl=(G.camp.vl||0)+1;CXREV++}`);
  const all = g.run("saveText()"), say = r => g.run(`chxBodyH(chxNow("camp:${r}"),"")`).replace(/<[^>]+>/g, "");
  assert.match(say("org"), /Your campaign organization grows\./); assert.match(say("name"), /More voters in this race will know your name\./); assert.match(say("prep"), /Debate practice: 1 of 2 sessions done\./); assert.match(say("class"), /A class of volunteer leaders will be trained\./);
  assert.doesNotMatch(say("org"), /know your name|Debate|class/); assert.equal(g.run("saveText()"), all);
});
