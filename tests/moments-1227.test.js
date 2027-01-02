"use strict";
// Big moments: the moment card shows the player's own face and the real lines as tiles, a vote line gets a bar that matches its numbers,
// and election night names a face only for the candidate it actually names.
const test = require("node:test"), assert = require("node:assert/strict");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
function game(seed, q) {
  const run = runtime(ROOT);
  run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st: "OH", pt: "D", sd: seed, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`);
  for (let i = 0; i < q; i++) run("try{G.mm=[];if(G.en)enClose();G.inbox=[];tick(1)}catch(e){}");
  return run;
}
// An election night with the player on the ballot. Which seeds keep an idle member in office until 2030 changes whenever the world's elections change, so the first that does is used.
function ownNight() {
  for (let sd = 5; sd < 25; sd++) {
    const run = runtime(ROOT);
    run(`render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:${sd},ix:-40,se:"comp",nm:"Dana Whitfield",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});G.intro=0;G.inbox=[];for(let i=0;i<13;i++){G.mm=[];tick(1)}G.en=null;MN.on=0;for(let i=0;i<4&&!G.en;i++){tick(1)}`);
    if (run('!!G.en&&G.en.D===G.me.nm&&!!G.en.R')) return run;
  }
  assert.fail("no career in twenty reached an election night of its own");
}
test("the moment card carries the player's face, every line as a tile, and a vote bar that matches the vote", () => {
  const run = game(5, 4);
  const h = run(`(()=>{G.mm=[];moment("law9001","Signed into law","Probe <b>Act</b>",[["What it does:","Lengthens the school year."],["Vote:","Passed 61 to 33."],["Next:","Takes effect next quarter."]]);return momentH()})()`);
  assert.match(h, /data-mood="law"/);
  assert.ok(h.includes(run("portrait(G.me,120,'priority')")), "the player's own portrait is on the card");
  assert.equal((h.match(/class="mmt(?: |")/g) || []).length, 3, "every line is a tile");
  assert.match(h, /<i style="width:65%"><\/i>/, "61 of 94 votes is 65%");
  assert.ok(!h.includes("<b>Act</b>"), "player-typed title is escaped");
  const n = run(`(()=>{G.mm=[];moment("x1","Sworn in","Office",["Plain line with no vote."]);return momentH()})()`);
  assert.ok(!/mmt-bar/.test(n), "no bar where there is no vote");
});
test("election night shows the player's own face and the named opponent's, and the final split bar adds up to the recorded shares", () => {
  const run = ownNight();
  run(`globalThis.__NIGHT_VARIANT__="A"`); // the variant the shipped game starts on (install.js Preview.night)
  const live = run("nightH()");
  assert.ok(live.length > 1000, "election night drew");
  assert.ok([46, 112, 176].some(sz => live.includes(run("portrait(G.me," + sz + ")"))), "the player's own portrait is the face beside the player's name (any of the sizes the desk draws)");
  const opp = run("G.en.R"), oppFace = run(`(()=>{const m=cpNamed(G.en.R);return m?[46,112,176].map(sz=>portrait(m,sz)).join("|||"):""})()`);
  assert.ok(oppFace && oppFace.split("|||").some(f => live.includes(f)), "the named opponent's own face is shown (" + opp + ")");
  assert.equal(run(`faceForProbe=(typeof cpNamed==="function"&&cpNamed("Nobody Atall"))||null`), null, "a name nobody holds gets no face");
  run("enSkip()");
  const fin = run("nightH()");
  const shown = [...fin.matchAll(/nva-split-[dri]" style="flex:([\d.]+)"><b>([\d.]+)%/g)];
  assert.ok(shown.length >= 2, "the final result carries a split bar");
  for (const m of shown) assert.equal(Number(m[1]).toFixed(1), Number(m[2]).toFixed(1), "each segment is sized by the share it prints");
  assert.ok(Math.abs(shown.reduce((a, m) => a + +m[1], 0) - 100) < 0.3, "the segments cover the whole vote");
  const mine = +run("G.en.myShare");
  assert.ok(shown.some(m => Math.abs(+m[1] - mine) < 0.06), "the player's segment is the player's recorded share (" + mine.toFixed(1) + ")");
});
test("every segment of the final split bar names its candidate and party, in races with two or three candidates", () => {
  const run = ownNight();
  run(`globalThis.__NIGHT_VARIANT__="A"`);
  run("enSkip()");
  const two = run("nightH()");
  const segs2 = [...two.matchAll(/<i class="nva-split-[dri]"[^>]*>[\s\S]*?<em>([^<]*)<\/em>/g)].map(m => m[1]);
  assert.equal(segs2.length, 2);
  assert.ok(segs2.some(t => /Dana Whitfield · Democratic/.test(t)) && segs2.some(t => /Republican/.test(t)), "both ends are named with party: " + segs2.join(" | "));
  run(`(()=>{const e=G.en;e.I="Pat Lindqvist";e.shares={D:44.1,R:40.2,I:15.7};e.myShare=44.1})()`);
  const three = run("nightH()");
  const segs3 = [...three.matchAll(/<i class="nva-split-[dri]"[^>]*>[\s\S]*?<em>([^<]*)<\/em>/g)].map(m => m[1]);
  assert.equal(segs3.length, 3, "three candidates, three labelled segments");
  assert.ok(segs3.some(t => /Pat Lindqvist/.test(t)), "the independent is named: " + segs3.join(" | "));
});
