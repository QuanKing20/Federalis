"use strict";
// In confidence (src/confide.js): a few times in a career someone the player has known for years tells them something outside politics.
const test = require("node:test"), assert = require("node:assert/strict"), load = require("../tools/qa/play/preview-load").previewLoader(), J = (g, s) => JSON.parse(g.run(`JSON.stringify(${s})`));
function game(sd = 11, st = "OH") {
  const g = load();
  g.run(`newGame({st:"${st}",pt:"D",sd:${sd},nm:"QA",start:"office",age:40,se:"safe"});G.intro=0;MN.on=0;tick(1);G.inbox=[];G.mm=[];G.dl=[];G.ob=[];G.cap=3;G.n.q=28;G.cn=undefined;CHALL.flatMap(members).forEach(m=>{if(!m.P){m.mem=[];m.rel=0;m.rv=0}});
   globalThis.P=members(pch()).filter(m=>!m.P);
   globalThis.bond=(m,k="keeper",q0=6)=>{m.chr=k;m.mem=[{q:q0,k:"help",w:9,t:"you agreed to back their Rail Act",b:91,h:3},{q:q0+6,k:"kept",w:9,t:"you kept your word: vote for Clean Water Act",b:92,h:3},{q:q0+9,k:"help",w:7,t:"you signed their School Act",b:93,h:3}];relOf(m);return m};
   globalThis.tell=(m,k)=>{G.cn=G.cn||{L:[],off:G.off};return cnTell(m,k)};`);
  return g;
}
const KINDS = ["keeper", "dealer", "fighter", "loyalist", "climber", "crusader", "homebody"], MATTERS = ["parent", "ill", "divorce", "grad"];
test("only someone with years of good history confides: not a stranger, a newcomer, or a rival", () => {
  const r = J(game(), `(()=>{const n0=cnClose().length;bond(P[0]);bond(P[1],"keeper",20);bond(P[2]);P[2].rv=1;bond(P[3]);P[3].mem.length=2;relOf(P[3]);return{n0,ids:cnClose().map(m=>m.id),want:P[0].id}})()`);
  assert.equal(r.n0, 0); assert.deepEqual(r.ids, [r.want]);
});
test("it is rare: one matter a person, two years apart, four in a career, and the same on every run", () => {
  const run = () => J(game(), `(()=>{P.slice(0,12).forEach((m,i)=>{bond(m,Object.keys(CHT)[i%7]);m.mem.forEach(e=>e.h=50)});const out=[];const r0=R;for(let i=0;i<200;i++){G.n.q++;cnTick();for(const it of G.inbox.filter(x=>x.k=="priv"&&x.st=="open")){out.push([G.n.q,it.mid]);G.cap=1;inboxAct(it.id,"go")}}return{out,rnd:R===r0}})()`), a = run();
  assert.equal(a.out.length, 4); assert.equal(new Set(a.out.map(x => x[1])).size, 4); assert.ok(a.rnd, "no random numbers were used");
  a.out.slice(1).forEach((x, i) => assert.ok(x[0] - a.out[i][0] >= 8)); assert.deepEqual(run().out, a.out);
});
test("nothing the player does moves Trust, a vote, a price, an endorsement or the press", () => {
  for (const [k, matter] of [["dealer", "parent"], ["climber", "ill"], ["keeper", "grad"]]) for (const act of ["go", "listen", "carry", "other", "none"]) {
    const r = J(game(), `(()=>{const m=bond(P[0],"${k}"),b=mkB("School Aid Act",[{t:"sp",k:"edu",d:2}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);const snap=()=>JSON.stringify([m.rel,relOf(m),V(m,bv(b,b.ver[b.ch]||b.p)),JSON.stringify(m.mem),G.pub,G.news.length,G.al.log&&G.al.log.length,P.map(x=>x.rel),G.dl,G.ob]);const s0=snap(),it=tell(m,"${matter}");if("${act}"!="none")inboxAct(it.id,"${act}");else{it.st="expired";it.res=cnExpire(it,m)}return{same:snap()===s0,a:cnOf(m.id).a,res:it.res}})()`);
    assert.equal(r.same, true, `${k} ${matter} ${act}`); assert.ok(r.a && r.res);
  }
});
test("being there costs one slot, and a full schedule still leaves something to say", () => {
  const r = J(game(), `(()=>{const m=bond(P[0]),it=tell(m,"parent");G.cap=0;inboxAct(it.id,"go");const st=it.st,cap=G.cap,full=msg;inboxAct(it.id,"listen");const n=bond(P[1]),j=tell(n,"ill");G.cap=2;inboxAct(j.id,"go");return{st,cap,full,after:it.st,a:cnOf(m.id).a,left:G.cap,due:j.due-j.q,labels:j.opts.map(o=>o.l)}})()`);
  assert.deepEqual([r.st, r.cap, r.after, r.a, r.left, r.due], ["open", 0, "done", "yes", 1, 1]); assert.match(r.full, /schedule is full/); assert.match(r.labels[0], /\(1 slot\)$/); r.labels.slice(1).forEach(l => assert.doesNotMatch(l, /slot/));
});
test("the right word depends on the person, and exactly one of the three is right for each kind", () => {
  const r = J(game(), `Object.keys(CHT).map((k,i)=>["listen","carry","other"].map((o,j)=>{const m=bond(P[i*3+j],k),it=tell(m,"parent");inboxAct(it.id,o);return[cnOf(m.id).a,it.res]}))`);
  r.forEach((row, i) => { assert.deepEqual(row.map(x => x[0]).sort(), ["off", "off", "yes"], KINDS[i]); row.forEach(x => { if (x[0] === "off") assert.match(x[1], /You meant it well/); }); });
  assert.deepEqual(new Set(r.map(row => row.findIndex(x => x[0] === "yes"))).size, 3, "no single answer suits everybody");
});
test("every kind has its own words for every matter and moment, in plain and careful language", () => {
  const r = J(game(), `Object.keys(CHT).map((k,i)=>{const m=bond(P[i],k);return{k,L:Object.keys(CNM).flatMap(w=>["go","yes","off","offset","open","cold","back"].map(f=>cnSay(m,f,w)).concat(cnSay(m,w,w),(()=>{G.cn={L:[{id:m.id,q:3,k:w,a:"go"}]};return cnBye(m)})()))}})`);
  assert.deepEqual(r.map(x => x.k).sort(), KINDS.slice().sort());
  for (const f of [0, 1, 2, 4, 5, 6, 7, 8]) for (let w = 0; w < 4; w++) assert.equal(new Set(r.map(x => x.L[w * 9 + f])).size, 7, `moment ${f} of matter ${w}`);
  for (const x of r) for (const t of x.L) { assert.ok(t && t.length > 5); assert.doesNotMatch(t, /undefined|null|NaN|%|—|\butilize\b/, x.k); }
  r.find(x => x.k === "keeper").L.forEach(t => assert.doesNotMatch(t, /[a-z]’(s|t|re|ll|ve|d|m)\b/, "a careful speaker does not clip words"));
});
test("a matter fits the person's age, and a career does not repeat one while another fits", () => {
  const r = J(game(), `(()=>{const m=P[0],at=a=>{m.birthYear=careerYear()-a;return Array.from({length:60},(_,i)=>{const id=m.id;m.id=5000+i;const k=cnMatter(m);m.id=id;return k})};G.cn={L:[]};const o={a30:[...new Set(at(30))],a45:[...new Set(at(45))].sort(),a75:[...new Set(at(75))]};G.cn={L:[{id:-1,q:1,k:"parent",a:"go"},{id:-2,q:9,k:"grad",a:"go"}]};o.next=[...new Set(at(45))];return o})()`);
  assert.deepEqual(r.a30, [""]); assert.deepEqual(r.a45, ["divorce", "grad", "parent"]); assert.deepEqual(r.a75, ["ill"]); assert.deepEqual(r.next, ["divorce"]);
});
test("the next meeting opens with it once: warmly for someone who was there, quietly after silence", () => {
  for (const [act, re] of [["go", /^Before we begin\. I have not forgotten that you were there when my mother died\./], ["none", /^I told you something private when my mother died, and you did not answer\./]]) {
    const r = J(game(), `(()=>{const m=bond(P[0]);m.mt=1;m.mq=G.n.q;const it=tell(m,"parent");if("${act}"=="go")inboxAct(it.id,"go");else{it.st="expired";cnExpire(it,m)}const now=chOpen(m);G.n.q+=2;const one=chOpen(m),b=mkB("School Aid Act",[{t:"sp",k:"edu",d:2}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,pch(),false);G.cap=3;talk(m.id,b.id);const said=G.cv.lines.join(" ");G.cv=null;return{now,one,said,two:chOpen(m)}})()`);
    assert.doesNotMatch(r.now, re, "not in the same quarter"); assert.match(r.one, re); assert.ok(r.said.includes(r.one), r.said); assert.doesNotMatch(r.two, re, "said once");
  }
});
test("when the player loses office, someone they were there for comes to the door; nobody comes after silence", () => {
  const r = a => J(game(), `(()=>{const m=bond(P[0],"homebody");G.cn={L:[{id:m.id,q:20,k:"parent",a:"${a}"}],off:G.off};G.off=-1;cnTick();const L=G.inbox.filter(i=>i.k=="priv");if(L[0])inboxAct(L[0].id,"in");cnTick();return{n:L.length,b:L[0]&&L[0].body,res:L[0]&&L[0].res,again:G.inbox.filter(i=>i.k=="priv").length}})()`);
  const y = r("go"); assert.equal(y.n, 1); assert.equal(y.again, 1); assert.match(y.b, /I made too much soup, so open the door\. You were good to me when my father died\./); assert.match(y.res, /stayed until it was dark/); assert.equal(r("no").n, 0);
});
test("on their last day they say so, and the profile keeps it between the two of you", () => {
  const r = J(game(), `(()=>{const m=bond(P[0]);const it=tell(m,"grad");const none=cnPersonH(m);inboxAct(it.id,"go");const before=JSON.stringify(G),H=cnPersonH(m);const pure=JSON.stringify(G)===before;retire(m,"retired","Retired");gbTick();const v=G.inbox.find(i=>i.k=="bye"&&i.mid==m.id);return{none,H,pure,b:v&&v.body}})()`);
  assert.equal(r.none, ""); assert.ok(r.pure); assert.match(r.H, /when their daughter graduated, you were there\. Nobody else here knows\./); assert.match(r.b, /And when my daughter graduated, you came\. I have not forgotten it\./);
});
test("advancing with it unanswered names the person, and silence ends the confidences without a penalty", () => {
  const r = J(game(), `(()=>{const m=bond(P[0]);tell(m,"divorce");const w=advBrief(1),stop=nqStop();G.n.q++;expireInbox();return{w:w&&w.txt,stop:!!stop,nm:m.nm,a:cnOf(m.id).a,again:cnClose().some(x=>x.id==m.id)}})()`);
  assert.ok(r.w.includes(`${r.nm}, who told you something in confidence, will hear nothing from you`)); assert.deepEqual([r.stop, r.a, r.again], [true, "no", false]);
});
test("a career saved before this feature, and one saved with a matter open, load and go on", () => {
  const r = J(game(), `(()=>{delete G.cn;cnTick();const old=G.cn.L.length;const m=bond(P[0]);const it=tell(m,"ill");const t=JSON.stringify(G);G=JSON.parse(t);const n=who(m.id);inboxAct(G.inbox.find(i=>i.id==it.id).id,"go");G.n.q+=3;cnTick();return{old,a:cnOf(n.id).a,dig:G.dig.some(d=>d.t.startsWith(n.nm+" stopped you in the hallway. The doctors are pleased"))}})()`);
  assert.deepEqual(r, { old: 0, a: "go", dig: true });
});
test("the card says why they came and when, leaves the rest to be found out, and marks no answer as the right one", () => {
  const r = J(game(), `(()=>{const it=tell(bond(P[0]),"parent"),h=itemH(it),other=itemH(post("ask",{key:"z",mid:P[1].id,sub:"hello",t:"x",body:"y",opts:[{id:"a",l:"A"},{id:"b",l:"B"}]}));const cls=t=>[...t.matchAll(/<button class="([^"]*)" *(?:disabled)? onclick="inboxAct/g)].map(x=>x[1]);return{why:it.why,c:cls(h),n:it.opts.length,o:cls(other)}})()`);
  assert.equal(r.why, "They told you because of the years behind you, and nobody else here needs to know. It has to be this quarter.");
  assert.equal(r.c.length, 4); assert.equal(r.n, 4); assert.equal(new Set(r.c).size, 1); assert.match(require("node:fs").readFileSync(require("node:path").join(__dirname, "../desktop-preview/src/ui4.css"), "utf8"), /\.it\.even button\{background:#fff9ea !important/, "the desk colors the first answer unless the card is marked even"); assert.deepEqual(r.o, ["", "s"], "an ordinary request still has a main answer");
});
