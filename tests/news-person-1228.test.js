"use strict";
// A story keeps the person it is about, so a namesake never gets their face; and new people do not take a full name already in the game.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
function game(sd, st = "OH", nm = "Dana Whitfield") { const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt: "D", sd, nm, start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`); return run; }
const step = (run, n) => { for (let i = 0; i < n; i++) run("G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)"); };
test("a story shows the person it was written about, even when somebody else has the same name", () => {
  const r = J(game(7), `(()=>{const [a,b]=G.leg.filter(m=>!m.P).slice(3,5),c=G.USH[9];b.nm=a.nm;c.nm=a.nm;const o=[];for(const m of[a,b,c]){news(m.nm+" cleared by ethics panel","The investigators found no violation.",undefined,m);o.push([m.id,G.news[0].pid,actorOf(G.news[0]).id])}
    const old={h:a.nm+" cleared by ethics panel",b:"The investigators found no violation."},single={h:G.leg[9].nm+" cleared by ethics panel",b:""};
    news(old.h,old.b);const vague=G.news[0].pid==null;b.nm="Zed Zimmer";c.nm="Yan Yarrow";return{o,vague,after:actorOf({...old}).id===a.id,single:(actorOf(single)||{}).id===G.leg[9].id,clash:(b.nm=a.nm,actorOf(old))}})()`);
  for (const [id, pid, shown] of r.o) { assert.equal(pid, id); assert.equal(shown, id); }
  assert.equal(r.vague, true, "a story that could mean two people stores nobody"); assert.equal(r.after, true); assert.equal(r.single, true); assert.equal(r.clash, null, "an old story with two possible people shows no face");
});
test("the player's stories stay the player's, and a person without a portrait never borrows one", () => {
  const r = J(game(4), `(()=>{const m=G.leg.find(m=>!m.P);news("You win the seat","It was close.");const me=actorOf(G.news[0])===G.me;news(m.nm+" reappointed to chair the Federal Reserve","x",undefined,{nm:m.nm});return{me,fed:actorOf(G.news[0])}})()`);
  assert.equal(r.me, true); assert.equal(r.fed, null);
});
test("real stories in a running career carry an id, and saving and loading keeps the face", () => {
  const run = game(5); step(run, 10);
  const r = J(run, `(()=>{const f=()=>G.news.map(x=>{const a=actorOf(x);return a?a.id||0:null}),a=f(),n=G.news.filter(x=>x.pid!=null).length,t=saveText();loadText(t);return{n,a,b:f()}})()`);
  assert.ok(r.n >= 5, "stories with a stored person: " + r.n); assert.deepEqual(r.b, r.a);
});
test("no two people share a full name in a new career, at the start and six years on", () => {
  const names = `(()=>{const P=CHALL.flatMap(c=>members(c)).concat(Object.values(G.pool||{}),G.con||[]),by=new Map();for(const m of new Set(P)){if(!m.nm)continue;by.set(m.nm,(by.get(m.nm)||new Set()).add(m.id!=null&&!m.town?m.id:"c"+m.id))}return{n:P.length,dup:[...by].filter(([,s])=>s.size>1).map(([k])=>k)}})()`;
  for (const [sd, st] of [[1, "OH"], [2, "TX"]]) {
    const run = game(sd, st), a = J(run, names); assert.ok(a.n > 600); assert.deepEqual(a.dup, [], "start");
    step(run, 24); const b = J(run, names); assert.ok(b.n > a.n, "new people arrived"); assert.deepEqual(b.dup, [], "six years on");
  }
});
test("nobody in a save is renamed, and a newcomer avoids the names in it", () => {
  const r = J(game(3), `(()=>{const [a,b]=G.leg.filter(m=>!m.P);b.nm=a.nm;const before=CHALL.flatMap(c=>members(c)).map(m=>m.nm),t=saveText();loadText(t);const after=CHALL.flatMap(c=>members(c)).map(m=>m.nm);
    const w=G.leg[5].nm.split(" "),R0=R;return{same:JSON.stringify(before)===JSON.stringify(after),fresh:freeName(w[0],w[1])!==G.leg[5].nm&&freeName(w[0],w[1]).startsWith(w[0]+" "),free:freeName("Zebulon","Hart"),draws:R===R0}})()`);
  assert.equal(r.same, true); assert.equal(r.fresh, true); assert.equal(r.free, "Zebulon Hart"); assert.equal(r.draws, true);
});
test("an old save that already has two people of the same name: the front page shows the right one or nobody, before and after more quarters", () => {
  const run = game(6); step(run, 6);
  const r = J(run, `(()=>{const [a,b]=G.leg.filter(m=>!m.P).slice(2,4),c=G.USH.find(m=>!m.P);b.nm=a.nm;c.nm=a.nm;G.news=G.news.map(({pid,...x})=>x); // as an older version saved it
    G.news.unshift({q:dt(),h:"Ethics probe targets "+a.nm+" ("+a.p+")",b:"Reports allege undisclosed donor ties."});const ids=[a.id,b.id,c.id],nm=a.nm,t=saveText();loadText(t);
    const lead=PDO.flatMap(o=>{const p=pressOf(o);return[p.lead,...p.rest]}).find(x=>x&&x.h.includes(nm)),old={isIt:!!lead,face:lead&&(pdFace(lead)||actorOf(lead))}; // papers choose their own leads now, so look in every edition
    const names=ids.map(i=>who(i).nm);let bad=[],fresh=0;
    const x=who(ids[1]);news("Ethics probe targets "+x.nm+" ("+x.p+")","A second story.",undefined,x);const now=actorOf(G.news[0]).id===ids[1];
    for(let i=0;i<8;i++){G.mm=[];if(G.en)enClose();G.inbox=[];tick(1);for(const n of G.news){const f=actorOf(n);if(n.pid!=null)fresh++;else if(f&&String(n.h).includes(nm))bad.push(n.h)}
      const all=CHALL.flatMap(c=>members(c)).concat(Object.values(G.pool)).filter(m=>m.nm===nm);if(new Set(all.map(m=>m.id)).size>3)bad.push("a newcomer took the name")}
    return{old,names,nm,now,bad,fresh}})()`);
  assert.equal(r.old.isIt, true, "the ambiguous story is in one of the papers"); assert.equal(r.old.face, null, "nobody rather than the wrong person"); assert.deepEqual(r.names, [r.nm, r.nm, r.nm], "loading renames nobody");
  assert.equal(r.now, true, "a story written after loading has the right person"); assert.deepEqual(r.bad, []); assert.ok(r.fresh > 10);
});
