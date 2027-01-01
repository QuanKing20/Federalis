"use strict";
// Found while playing the whole game for the review of January 1, 2027: the new name, and what a played Michigan career showed.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { newGame } = require("./desktop-hourly-harness.js");
const { runtime, ROOT } = require("./lib/desktop-runtime.js"), FLAGS = require("../tools/casting/flags.js"); // the launcher's own settings
const P = f => path.join(__dirname, "../desktop-preview", f), read = f => fs.readFileSync(P(f), "utf8");

test("the game calls itself Federalis wherever a player reads its name", () => {
  for (const f of ["index.html", "READ-ME.txt", "HOW_TO_PLAY.txt"]) { assert.match(read(f), /federalis: political sandbox/i, f); assert.doesNotMatch(read(f), /\bRepublic\b/, f); }
  for (const f of fs.readdirSync(P("src")).filter(f => f.endsWith(".js"))) read("src/" + f).split("\n").forEach((l, i) => {
    if (/^\s*\/\//.test(l) || /xp-D-name">The Republic</.test(l)) return; // a comment; the masthead of an invented newspaper
    assert.doesNotMatch(l, /\bRepublic\b/, f + ":" + (i + 1)); });
  assert.ok(fs.existsSync(P("PLAY-FEDERALIS.cmd")));
});
test("careers saved under the old name still open, and keep the mark older copies look for", () => {
  const { run } = newGame("MI", "D", 5);
  assert.equal(run("saveSnap().app"), "republic");
  assert.match(read("src/save-store.js"), /name="republic-careers-v1"/);
  assert.equal(run("(()=>{const t=saveText(),n=G.me.nm;loadText(t);return G.me.nm===n})()"), true);
});
test("a Michigan place reads as a place inside a sentence", () => {
  const { run } = newGame("MI", "D", 5), say = n => run(`distSay({nm:${JSON.stringify(n)},miSite:${JSON.stringify(n)}})+" "+distVerb({nm:${JSON.stringify(n)},miSite:${JSON.stringify(n)}})`);
  assert.equal(say("Oakland County suburbs"), "the Oakland County suburbs lie");
  assert.equal(say("Dearborn area"), "the Dearborn area lies");
  assert.equal(say("Wyoming near Grand Rapids"), "Wyoming near Grand Rapids lies");
  assert.equal(run(`distSay({nm:"Maple Heights"})+" "+distVerb({nm:"Maple Heights"})`), "Maple Heights lies");
});
test("nobody can call for an official to step aside and stand by them in the same breath", () => {
  const { run } = newGame("MI", "D", 5);
  run(`{const a=G.ex.ag.S.find(a=>headOf(a)),h=headOf(a),j=G.sx.jr[0];globalThis.CS=sxMake("cor",G.home,{a:{k:"a",id:a.id,l:"S"},o:{k:"p",id:h.id},j:{k:"j",id:j.id}},{l:"S",aid:a.id,guilty:1,loss:2},"x",{})}`);
  const lock = id => run(`(STY.cor.ask(CS).opts.find(o=>o.id===${JSON.stringify(id)})||{}).lock||""`);
  assert.equal(lock("call"), ""); assert.equal(lock("def"), "");
  run("CS.d.call=1"); assert.match(lock("def"), /already called for them/);
  run("CS.d.call=0;CS.d.def=1"); assert.match(lock("call"), /wait for the facts/);
  run("CS.stg=1"); assert.equal(lock("call"), "", "once papers leak, a defender may change their mind");
});
test("a card that asks you to choose between two people gives both a face", () => {
  let seen = 0;
  for (const sd of [5, 8, 13, 21]) { const run = runtime(ROOT, FLAGS);
    run(`render=()=>{};startFresh();newGame({st:"MI",pt:"D",sd:${sd},nm:"Dana Whitfield",start:"office",age:40,se:"comp"});G.intro=0;MN.on=0;G.inbox=[];tick(1);pid75Sync("test")`);
    const ids = JSON.parse(run(`JSON.stringify(G.inbox.filter(i=>i.st==="open").flatMap(i=>(i.opts||[]).map(o=>o.pick&&o.pick.mid).filter(castReal)))`));
    for (const id of ids) { seen++; assert.ok(run(`castKnown().has(${id})&&G.cast.f[${id}]!=null`), "seed " + sd + " person " + id); } }
  assert.ok(seen >= 2, "at least one such card was read");
});
test("a law held back by its limit says so beside the smaller sum, and a tiny cost is not called $0", () => {
  assert.match(read("src/chamber-ch67.js"), /the law asked for \$\$\{/);
  const { run } = newGame("MI", "D", 5);
  const say = run(`(()=>{const b={id:1,ch:"SH",p:parse("Grant $10 million to schools over 3 years.",h0()).p||[],ver:{}};return witCands(b,b.p).find(w=>w.id==="lbo").say})()`);
  assert.doesNotMatch(say, /\$0 per person/); assert.match(say, /less than \$1 per person a year/);
});
test("the Elections page never says both \"well ahead\" and \"either of you could be ahead\", and gives one figure for the change in the poll", () => {
  const { run } = newGame("MI", "D", 5); run("for(let i=0;i<2;i++)tick(1)");
  run("globalThis.rvShare=shareOf;globalThis.rvPoll=pollAsMe");
  const say = (gap, lead) => { run(`shareOf=(C,o)=>({...rvShare(C,o),sh:G.me.p==="D"?50+${gap}/2:50-${gap}/2});pollAsMe=(C,o)=>({...rvPoll(C,o),sh:G.me.p==="D"?50+${lead}/2:50-${lead}/2})`); return run("campaignBriefH(G.camp,\"\",[],[])"); };
let met = 0; // the line gives way to a debate or a filing date in some quarters, so read every quarter of the campaign
  for (let i = 0; i < 4; i++) { const sure = say(16, 15); assert.doesNotMatch(say(16, 8.6), /well ahead/); if (/well ahead/.test(sure)) met++; run("shareOf=rvShare;pollAsMe=rvPoll;tick(1);if(G.en)enClose()"); }
  assert.ok(met, "the line was read at least once");
  run("shareOf=rvShare;pollAsMe=(C,o)=>({...rvPoll(C,o),sh:54.3});G.camp.hist=[[4,57.9],[5,54.47]]");
  assert.match(run("rkStill(G.camp)"), /moved 3\.6 points/);
});
