"use strict";
// The last months in office: the chapter opens only for a player who is leaving, offers three real choices, and each choice changes the game.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const J = (g, code) => JSON.parse(g.run(`JSON.stringify(${code})`));
function setup(sit) {
  const g = load();
  g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Lt QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  g.run(`(()=>{const c=pch(),src=G.bills.find(x=>x.p&&x.p.length&&x.lvl=="S");const b=mkB("Last Act",JSON.parse(JSON.stringify(src.p)),{id:0,p:G.me.p},h0(),G.bid++);fileBill(b,c,false);G.ltT=b.id;
   const ms=members(c).filter(m=>!m.P&&m.p==G.me.p);b.cos=[ms[0].id,ms[1].id];G.me.nr={yr:seatYr(),q:G.n.q}})()`);
  return g;
}
const CARDS = (g, sub) => J(g, `G.inbox.filter(i=>i.sub=="${sub}").map(i=>({id:i.id,st:i.st,t:i.t,body:i.body,opts:i.opts.map(o=>o.id)}))`);
const toWindow = g => g.run(`(()=>{let n=0;while(!ltOn()&&n++<20)tick();return !!ltOn()})()`);

test("a player who is running again gets no last-months cards", () => {
  const g = load();
  g.run('newGame({st:"PA",pt:"D",sd:23,nm:"Lt QA",start:"office",age:40});G.intro=0;MN.on=0;render=function(){}');
  for (let i = 0; i < 12; i++) g.run("tick()");
  assert.equal(J(g, "ltOn()"), null);
  assert.equal(CARDS(g, "ltbill").length + CARDS(g, "ltfare").length, 0);
});
test("the chapter opens for a player sitting out, once, and the last bill names its carrier", () => {
  const g = setup(); assert.equal(toWindow(g), true, "the window opens before the election");
  g.run("ltTick();ltTick()");
  const c = CARDS(g, "ltbill"); assert.equal(c.length, 1, "exactly one last-bill card");
  assert.ok(c[0].t.includes("Last Act") || c[0].body.length > 40, c[0].t);
  assert.ok(c[0].opts.includes("ltpress") && c[0].opts.includes("ltride"));
  assert.ok(c[0].opts.includes("ltcarry"), "a co-sponsor exists, so handing it on is offered");
});
test("handing the bill on moves its sponsor and the new carrier remembers", () => {
  const g = setup(); toWindow(g); g.run("ltTick()");
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltbill");const b=G.bills.find(x=>x.id==it.bill);const was=b.sp.id;const t=ltAct(it,"ltcarry");return{was,now:b.sp.id,t,m:(who(b.sp.id).mem||[]).some(x=>/last bill/.test(x.t||""))}})()`);
  assert.equal(r.was, 0); assert.notEqual(r.now, 0, "the bill has a new sponsor"); assert.ok(r.m, "the new carrier remembers the trust: " + r.t);
});
test("pressing costs a slot and refuses at zero", () => {
  const g = setup(); toWindow(g); g.run("ltTick()");
  const r = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltbill");G.cap=0;const a=ltAct(it,"ltpress");G.cap=2;const b=ltAct(it,"ltpress");return{a,b,cap:G.cap}})()`);
  assert.match(r.a, /schedule is full/); assert.equal(r.cap, 1); assert.match(r.b, /pressed/);
});
test("the farewell choices differ in what the chamber remembers, and the first story after leaving mentions it", () => {
  const out = {};
  for (const o of ["ltspeech", "ltquiet", "ltscore"]) {
    const g = setup(); toWindow(g);
    g.run(`(()=>{G.n.q=ltOn().eq-1;ltTick()})()`);
    const c = CARDS(g, "ltfare"); assert.equal(c.length, 1, "farewell card for " + o);
    out[o] = J(g, `(()=>{const it=G.inbox.find(i=>i.sub=="ltfare");const t=ltAct(it,"${o}");return{t,p:G.pub[0].w,fw:G.me.lt.fw,after:ltAfter(),mm:G.mm.some(x=>x.k=="lt"+ltOn().yr)}})()`);
    assert.ok(out[o].mm, "a moment is recorded for " + o);
  }
  assert.ok(out.ltspeech.p > 0 && out.ltscore.p < 0, "a speech helps and an attack hurts public standing");
  assert.notEqual(out.ltspeech.after, out.ltscore.after);
  assert.match(out.ltscore.after, /attack/); assert.match(out.ltquiet.after, /quietly/);
});
test("shipped: script tag, inventory entry and research note exist", () => {
  assert.match(fs.readFileSync("desktop-preview/index.html", "utf8"), /src\/lastterm\.js/);
  assert.ok(JSON.parse(fs.readFileSync("desktop-preview/tools/runtime-profile/inventory.json", "utf8"))["src/lastterm.js"]);
  assert.ok(fs.existsSync("docs/research/last-months.md"));
});
