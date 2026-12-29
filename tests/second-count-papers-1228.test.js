"use strict";
// A race that nobody wins on the first count is told by three papers. Each must tell it whole and in its own sentences, whatever the office and wherever the player finished.
// The reports are the real ones: raceStory() writes the text, news() files it and framed() prints it, as the Press page does.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const run = runtime(ROOT);
const start = st => run(`render=()=>{};startFresh();newGame({st:"${st}",pt:"D",sd:80,nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.en=null`);
// place: 1 the player wins, 2 loses the last count, 3 finishes third
const race = (st, k, place) => JSON.parse(run(`(()=>{const me=G.me;me.p="D";me.aff="D";const R={id:2,nm:"Ray Ames",p:"R",ideo:.5},I={id:3,nm:"Ivy Lowe",p:"I",ideo:.2},C={st:"${st}",k:"${k}",ch:({seat:"SH",ss:"SS",ush:"USH",uss:"USS"})["${k}"],yr:2030,nom:{D:me,R},ind:I},
  sh=${place}==3?{D:.28,R:.37,I:.35}:{D:.44,R:.41,I:.15},w=${place}==1?"D":"R",l=${place}==1?"R":${place}==2?"D":"I",o=${place}==3?"D":"I",V={...sh,w,ro:{w,l,o,ws:54.2,ls:45.8}},r={V,w,P:[["Partisan lean",${place}==1?4:-4],["Advertising",${place}==1?3:-3],["Local factors",${place}==1?-2:2]]};
  const ro=roOf(C,r),cut=ro&&ro.o==="D";news("You ${place === 1 ? "win" : "lose"} the "+kr("${k}")+" race"+(ro.k=="run"&&!cut?" in a runoff":""),raceStory(C,r,${place === 1},true),undefined,me);const x=G.news[0];return JSON.stringify({raw:x.b,rule:pdRead(x).R.t,kind:pdKind(x),g:pdShareG(pdRead(x).x),t:PDO.map(o=>{const f=framed(x,o);return [f.h,f.b]})})})()`));
const sents = b => b.replace(/\bU\.S\./g, "US").match(/[^.!?]+(?:[.!?](?=\d|\S)[^.!?]*)*[.!?]+/g).map(s => s.trim()), fresh = (T, at) => { const seen = new Map(); T.forEach(([h, b], i) => { for (const s of [h, ...sents(b)]) { assert.ok(!seen.has(s) || seen.get(s) === i, `${at}: two papers print "${s}"`); seen.set(s, i); } }); };

for (const [st, kinds] of [["GA", ["seat", "ss", "ush", "uss", "gov"]], ["MS", ["gov"]], ["ME", ["ush", "uss"]], ["AK", ["uss", "gov"]]]) test(`${st}: a second count is told whole and three ways, won, lost or third`, () => {
  start(st); const runoff = st === "GA" || st === "MS";
  for (const k of kinds) for (const place of [1, 2, 3]) { const at = `${st} ${k} ${place}`, c = race(st, k, place), all = c.t.map(t => t.join(" "));
    if (process.env.SHOW) console.log(at, c.rule, JSON.stringify(c, null, 1));
    fresh(c.t, at); assert.equal(c.kind, "politics", at); assert.equal(c.rule, runoff ? (place === 3 ? "merout" : "mero") : "me", at);
    for (const a of all) { assert.doesNotMatch(a, /undefined|null|NaN|\b[Yy]ou(?:r)?\b/, at); assert.match(a, runoff ? /runoff|second vote/ : /ranked-choice|rank the candidates/, at); assert.match(a, /Whitfield/, at); assert.match(a, place === 1 ? /Whitfield/ : /Ames/, at); }
    if (runoff) assert.match(c.t[1][1], k === "gov" || k === "uss" ? new RegExp(`^The voters of ${st === "GA" ? "Georgia" : "Mississippi"} had`) : /^Voters in the district had/, at);
    if (place === 3 && runoff) for (const a of all) assert.match(a, /third|only the first time/, at);
    assert.match(c.t[0][1], place === 1 ? /carried the campaign/ : /cost .+ the race/, at); assert.match(c.t[1][1], place === 1 ? /What helped Whitfield most: the state’s partisan lean and/ : /What hurt Whitfield most: the state’s partisan lean and/, at);
    assert.ok(c.g[0].includes("54.2%") && c.g[0].includes("45.8%"), at); }
});

test("the reason that decided your race is printed whichever reason comes first", () => {
  start("GA"); const words = JSON.parse(run("JSON.stringify(Object.values(RW_WORD))"));
  for (const w of words) for (const end of ["carried the campaign, while local factors pulled the other way.", "cost you the race, even with local factors on your side."]) { const s = run(`pdThird(${JSON.stringify("Georgia requires a majority. " + w[0].toUpperCase() + w.slice(1) + " and incumbency " + end)})`); assert.match(s, /carried the campaign|cost Dana Whitfield the race/, w); assert.doesNotMatch(s, /\b[Yy]ou(?:r)?\b/, s); }
});

test("a primary runoff, won or lost, gives both shares in every paper and a different sentence in each", () => {
  start("GA");
  for (const [h, b, w, l] of [["Dana Whitfield wins the Democratic runoff", "Dana Whitfield wins a runoff over Lee Moss for the Governor nomination, 54.2% to 45.8%.", "Dana Whitfield", "Lee Moss"], ["Lee Moss defeats Dana Whitfield in the Democratic runoff", "Lee Moss wins the nomination for Governor in a runoff with 54.2%; you finish with 45.8%. Your record weighed against you.", "Lee Moss", "Dana Whitfield"]]) {
    const T = JSON.parse(run(`(()=>{news(${JSON.stringify(h)},${JSON.stringify(b)});const x=G.news[0];return JSON.stringify([pdKind(x),PDO.map(o=>{const w=pdWrite(x,o);return [w.h,pdText(pdRead(x),o,w.b,true)]})])})()`));
    if (process.env.SHOW) console.log(JSON.stringify(T, null, 1));
    assert.equal(T[0], "politics"); fresh(T[1], h); for (const [, t] of T[1]) { assert.match(t, /54\.2%/); assert.ok(t.includes(w), t); assert.doesNotMatch(t, /undefined|\byou\b/); } assert.ok(T[1][2][1].includes(l) && T[1][2][1].includes("8.4 points")); }
});
