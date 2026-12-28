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
  for (const sd of [3, 4, 5, 8]) for (const v of ["y", "n"]) {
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
  const h = g.run(`chxBodyH(${F},"")`); assert.match(h, /Voters<\/b> will hold it against you, strongly/); assert.match(h, /2 more effects/);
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
