"use strict";
// Justice, "Your state": the counted hundred equals the game's own figure, and the bills it puts first are the ones that help most.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
function game(st) {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt: "D", sd: 5, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`);
  for (let i = 0; i < 4; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1);G.mm=[];if(G.en)enClose()}catch(e){}");
  return run;
}
// Each strain, made on the live state, and the field and direction that relieves it.
const CASES = [
  ["Back within 3 years", "", "x.jx.rr", -1],
  ["In prison", "J.rr=.4;J.cap*=.8;J.oc/=.8;", "x.jx.oc", -1],
  ["Convicted", "J.rr=.4;J.bl=.4;J.A0*=.7;", "x.jx.cf", 1],
  ["Cleared by police", "J.rr=.4;J.clr.v=.3;", "x.jx.clr.v", 1],
  ["Offenses", "J.rr=.4;J.O.v=J.V0*1.2;", "x.jx.O.v", -1]];
for (const st of ["OH", "CA", "AL"]) for (const [name, js, field, dir] of CASES) test(`${st}, ${name}: the picture counts the real figure and the first bills are the strongest`, () => {
  const run = game(st); run(`{const J=G.S[G.home].jx;${js}}`);
  const before = run("JSON.stringify(G)"), html = run("cpInsert('Justice',vJust())");
  assert.equal(run("cpJustWeak(G.S[G.home].jx)"), name);
  const n = run(`(()=>{const J=G.S[G.home].jx;return Math.round(100*({"Offenses":J.O.v/J.V0,"Cleared by police":J.clr.v,"Convicted":J.cf!=null?J.cf:J.cr,"In prison":J.oc}[${JSON.stringify(name)}]??J.rr))})()`);
  const fig = html.match(/<figure class="cpj-hundred">.*?<\/figure>/s)[0], c = k => (fig.match(new RegExp(`class="${k}"`, "g")) || []).length;
  assert.equal(c("on") + c("over"), n); assert.equal(c("on") + c("off"), 100); assert.ok(fig.includes(`<b>${n}</b>`));
  const list = html.slice(html.indexOf('<div class="jb-lead">')), head = [...html.match(/<div class="cpj-do".*?<\/div>/s)[0].matchAll(/jDraft\((\d)\)/g)].map(m => +m[1]);
  const ids = [...list.matchAll(/jDraft\((\d)\)/g)].map(m => +m[1]); assert.deepEqual(ids.slice().sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8], "every bill once");
  const lead = [...html.match(/<div class="jb-lead">.*?<div class="jb-rest">/s)[0].matchAll(/jDraft\((\d)\)/g)].map(m => +m[1]);
  const gain = JSON.parse(run(`JSON.stringify(jTpl(G.S[G.home]).map(t=>{const s=G.S[G.home],r=parse("Title: "+t[1]+"\\n"+t[2],s,false),{A,B}=proj(s,r.P,r.dl,r.title,false),f=x=>${field};return (f(B)-f(A))*${dir}}))`));
  assert.deepEqual(head, lead, "the buttons by the headline are the same bills");
  const best = gain.map((g, i) => [g, i]).sort((a, b) => b[0] - a[0]).slice(0, lead.length).map(x => x[1]);
  assert.deepEqual(lead.slice().sort(), best.sort(), "projected gains " + gain.map(g => g.toFixed(3)));
  assert.equal(run("JSON.stringify(G)"), before, "drawing changes nothing");
});
test("a crime rate that hardly moved is drawn flat", () => {
  const run = game("OH"), r = JSON.parse(run("JSON.stringify(jRange([320,321,321]))"));
  assert.ok(1 / (r.max - r.min) < .05, JSON.stringify(r));
});
