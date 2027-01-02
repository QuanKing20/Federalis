"use strict";
// The people on the Office card: what they remember most, how they deal, what they share with the player and what they hold against the player's bill (docs/research/npc-character.md).
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
const start = () => { const run = runtime(ROOT, FLAGS); run(`render=()=>{};startFresh();newGame({st:"PA",pt:"D",sd:14,nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.inbox=[];globalThis.cards=()=>officePeopleH().split('class="office-person"').slice(1).map(x=>x.replace(/<[^>]*>/g," ").replace(/\\s+/g," "))`); return run };

test("the Office card tells the story that weighs most, not the newest courtesy", () => {
  const r = J(start(), `(()=>{const m=who(G.ld.SH.lead);m.mem=[];remember(m,"help",8,"your vote passed their act",0);G.n.q++;remember(m,"slight",-2,"you missed their hearing",0);remember(m,"ally",2,"you called to stay in touch",0);const up=cards().find(x=>x.includes(m.nm));
    remember(m,"slight",-30,"you called them a coward on the floor",0);const down=cards().find(x=>x.includes(m.nm));m.mem=m.mem.filter(e=>/stay in touch/.test(e.t));m.rel=2;const only=cards().find(x=>x.includes(m.nm));return{up,down,only}})()`);
  assert.match(r.up, /your vote passed (?:his|her) act/); assert.doesNotMatch(r.up, /stay in touch|hearing/); assert.match(r.down, /coward/); assert.match(r.only, /stay in touch/, "a courtesy is still better than nothing");
});
test("the Speaker and the member carrying the player's bill are people: what they share with the player, and how they deal once that is known", () => {
  const run = start(), r = J(run, `(()=>{const sp=who(G.ld.SH.lead),ca=members("SS").find(m=>!m.P);sp.mem=[];sp.chk=0;sp.tip=0;const b=mkB("Small Clinics Act",[{t:"sp",k:"hlt",d:.4}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,"SH",false);b.org="SH";b.ch="SS";b.st="committee";b.ver.SS=b.ver.SH||b.p;b.pass=b.pass||{};b.carry=ca.id;G.bills=[b];
    const agree=m=>chShared(m),before=JSON.stringify(G),a=cards(),same=before===JSON.stringify(G),note=fbLine(b).body;sp.tip=ca.tip=1;const k=cards(),L=members("SH").filter(m=>!m.P),lines=L.map(m=>[chShared(m),chShared(m,1)]);castSync("test");
    return{sp:sp.nm,ca:ca.nm,a,k,note,same,s1:agree(sp),s2:agree(ca),say:[CHSAY[chType(sp)](sp.nm.split(" ")[0]),CHSAY[chType(ca)](ca.nm.split(" ")[0])],lines,truth:L.map(m=>{const t=chShared(m),i=POL.findIndex((p,i)=>t.includes("agree on "+p[1].toLowerCase()+":"));return i<0||stanceOf(posOf(m)[i])===stanceOf(posOf(G.me)[i])}),face:G.cast.f[ca.id]!=null}})()`);
  assert.ok(r.same, "drawing the card changes nothing"); const find = (L, n) => L.find(x => x.includes(n));
  assert.ok(r.s1 && r.s2); assert.ok(find(r.a, r.sp).includes(r.s1)); assert.match(find(r.a, r.ca), /Senator ·/); assert.match(find(r.a, r.ca), /Carrying your Small Clinics Act in the State Senate/); assert.ok(find(r.a, r.ca).includes(r.s2)); assert.ok(r.note.includes(r.s2), r.note);
  assert.ok(!find(r.a, r.sp).includes(r.say[0]), "how they deal is learned, not given"); assert.ok(find(r.k, r.sp).includes(r.say[0])); assert.ok(find(r.k, r.ca).includes(r.say[1]));
  assert.ok(r.truth.every(Boolean), "an agreement is a real one"); assert.ok(r.lines.filter(x => x[0]).length > r.lines.length * .9); assert.ok(new Set(r.lines.map(x => x[0])).size > 20); assert.ok(!r.lines.flat().some(t => /undefined|NaN/.test(t)));
  assert.ok(r.face, "the person carrying the bill has a face");
});
test("the coolest colleague says what is wrong with the player's bill, and without a bill the card says what keeps the two apart", () => {
  const r = J(start(), `(()=>{const M=members("SH").filter(m=>!m.P&&m.id!==G.ld.SH.lead);M.forEach(m=>{m.rel=0;m.rv=0});const mk=()=>{const b=mkB("Big Housing Act",[{t:"sp",k:"hou",d:40}],{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,"SH",false);return b};G.bills=[];const b=mk();
    const m=M.map(x=>[V(x,dlBv(b)),x]).sort((a,c)=>a[0]-c[0])[0][1];m.mem=[];m.rel=-9;const before=JSON.stringify(G),L=cards(),same=before===JSON.stringify(G),o=objOf(m,b,b.ver.SH||b.p).txt;const f=M.map(x=>[V(x,dlBv(b)),x]).sort((a,c)=>c[0]-a[0])[0][1];m.rel=0;f.rel=-9;f.mem=[];const forIt=cards().pop();G.bills=[];const none=cards().pop();return{nm:m.nm,v:V(m,dlBv(b)),L,o,same,forIt,f:f.nm,none,apart:chShared(f,1)}})()`);
  assert.ok(r.v < 0 && r.same); const c = r.L.pop(); assert.ok(c.includes(r.nm)); assert.ok(c.includes(`On your Big Housing Act: “${r.o}”`), c); assert.ok(r.o.length > 10); assert.ok(!r.L.some(x => /On your Big/.test(x)), "only the coolest one");
  assert.ok(r.forIt.includes(r.f)); assert.doesNotMatch(r.forIt, /On your Big/, "somebody who is for it raises nothing"); assert.ok(r.apart && r.none.includes(r.apart), r.none);
});
test("somebody who broke a promise to the player is not called betrayed, and the card brings up something else each year", () => {
  const r = J(start(), `(()=>{const m=members("SH").find(x=>!x.P);m.mem=[];m.bt=0;m.rel=0;remember(m,"betray",-8,"broke their promise on your Clinic Act",0);const a=[relLbl(m),relSent(m),m.bt,m.rel];remember(m,"betray",-9,"you broke your word: vote for Rail Act",0);const b=[relLbl(m),relSent(m)];m.mem=[];m.rel=-9;const old=relLbl(m);const f=[];for(let i=0;i<12;i+=2){f.push([chShared(m,1),chShared(m)]);G.n.q+=2}return{a,b,old,f}})()`);
  assert.deepEqual(r.a.slice(0, 3), ["uneasy after breaking a promise to you", "is uneasy after breaking a promise to you", 1]); assert.ok(r.a[3] < 0, "the rules are unchanged: only the words are"); assert.deepEqual(r.b, ["feels betrayed by you", "feels betrayed by you"]); assert.equal(r.old, "feels betrayed by you");
  assert.ok(new Set(r.f.map(x => x[0])).size >= 2); assert.equal(r.f[0][0], r.f[1][0], "steady within a year");
});
