"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();
function newGame(st, pt, sd) {
  const g = load();
  g.run("render=()=>{};startFresh();newGame(__qaData);G.intro=0;MN.on=0", {
    st,
    pt,
    sd,
    nm: "Tester",
    ix: pt === "D" ? -45 : 45,
    start: "office",
    age: 40,
  });
  return g;
}
function prep(g) {
  g.run(
    "lbills=function(){};scandal=function(){};G.bills=[];render=function(){}",
  );
}

function earn(g) {
  g.run(`(()=>{const me=G.me;me.acc=[1,2,3,4,5].map(i=>({q:0,t:"Law "+i,iss:["edu"],ch:"SH"}));G.yrs=12;me.hi=2;me.nid=60;
    CHALL.flatMap(members).filter(m=>!m.P&&m.p==me.p).slice(0,20).forEach(m=>remember(m,"help",90,"t",0));
    CHALL.forEach(c=>{const l=G.ld[c];if(!l)return;[l.lead,l.min].forEach(id=>{const m=who(id);if(m&&!m.P)remember(m,"help",90,"t",0)})})})()`);
}

// Start a real campaign for the requested office. Returns the actual kind the game built.
function start(g, office) {
  if (office !== "seat") earn(g);
  g.run(`G.run=${JSON.stringify(office)};G.camp=null;ensureCamp()`);
  return g.run("G.camp&&G.camp.k");
}

function contested() {
  const g = newGame("OH", "D", 1);
  prep(g);
  assert.equal(start(g, "pres"), "pres");
  assert.ok(
    g.run("G.camp.hop[G.me.p].filter(c=>!c.P).length") >= 2,
    "must exercise a contested primary",
  );
  return g;
}

function legacySave() {
  const g = contested();
  g.run("for(const t of endTargets())who(t.id).rel=35;askEnd(1117)");
  assert.equal(g.run("cs(G.camp,G.me).end"), 0.8);
  assert.deepEqual(JSON.parse(g.run("JSON.stringify(cs(G.camp,G.me).el)")), [
    1117,
  ]);
  // Before the endorsement-market feature, saves had s.el and s.end but no C.en.
  g.run("delete G.camp.en");
  return g.run("saveText()");
}

test("legacy campaign endorsement survives reload and is not credited twice", () => {
  const g = contested();
  assert.ok(g.run("loadText(__qaData)", legacySave()));
  assert.equal(
    g.run("(()=>{const r=R;endMarket(G.camp);return R===r})()"),
    true,
    "market preserves RNG",
  );
  const a = JSON.parse(
    g.run(
      "JSON.stringify({ledger:G.camp.en,el:cs(G.camp,G.me).el,end:cs(G.camp,G.me).end})",
    ),
  );
  assert.equal(
    a.ledger[1117],
    0,
    "existing endorsement is recorded as the player's",
  );
  assert.equal(
    a.el.filter((id) => id === 1117).length,
    1,
    "credit an old endorser exactly once",
  );
  assert.equal(new Set(a.el).size, a.el.length);
  assert.deepEqual(a.el, [1117, 1263, 12, 26]);
  assert.ok(
    Math.abs(a.end - 1.6) < 1e-9,
    "the original 0.8 and three new supporters add up to 1.6 without duplicate credit",
  );
  g.run("endMarket(G.camp)");
  assert.deepEqual(
    JSON.parse(
      g.run(
        "JSON.stringify({ledger:G.camp.en,el:cs(G.camp,G.me).el,end:cs(G.camp,G.me).end})",
      ),
    ),
    a,
  );
  const save = g.run("saveText()");
  assert.ok(g.run("loadText(__qaData)", save));
  assert.deepEqual(
    JSON.parse(
      g.run(
        "JSON.stringify({ledger:G.camp.en,el:cs(G.camp,G.me).el,end:cs(G.camp,G.me).end})",
      ),
    ),
    a,
  );
});

test("legacy endorsement ledger is restored even after the primary", () => {
  const g = contested();
  assert.ok(g.run("loadText(__qaData)", legacySave()));
  g.run('G.camp.ph="gen";endMarket(G.camp)');
  assert.equal(g.run("G.camp.en[1117]"), 0);
  assert.equal(g.run("cs(G.camp,G.me).end"), 0.8);
  assert.deepEqual(JSON.parse(g.run("JSON.stringify(cs(G.camp,G.me).el)")), [
    1117,
  ]);
});

test("direct settlement of a legacy campaign remembers the existing endorser", () => {
  const g = contested();
  assert.ok(g.run("loadText(__qaData)", legacySave()));
  const memories = g.run("who(1117).mem.length");
  g.run("endSettle(G.camp,G.me)");
  assert.equal(g.run("G.camp.en[1117]"), 0);
  assert.equal(g.run("who(1117).mem.length"), memories + 1);
  assert.equal(
    g.run("who(1117).mem.at(-1).t"),
    "your win vindicated their endorsement",
  );
  assert.equal(g.run("cs(G.camp,G.me).end"), 0.8);
});

test("rival endorsement refusal actually executes in a contested primary", () => {
  const g = contested();
  const r = JSON.parse(
    g.run(`(()=>{const C=G.camp,me=G.me,rv=C.hop[me.p].find(c=>!c.P);
    endMarket(C);const rivalBacked=Object.values(C.en).some(id=>id===rv.id);
    const t=endTargets()[0];if(!t)throw Error("no target");C.en[t.id]=rv.id;
    const s=cs(C,me),before=s.end,cap=G.cap;askEnd(t.id);
    return JSON.stringify({rivalBacked,before,after:s.end,cap,capAfter:G.cap,refused:/already endorsed/.test(msg),added:(s.el||[]).includes(t.id)})})()`),
  );
  assert.equal(r.rivalBacked, false);
  assert.equal(r.before, r.after);
  assert.equal(r.cap, r.capAfter);
  assert.equal(r.refused, true);
  assert.equal(r.added, false);
});
