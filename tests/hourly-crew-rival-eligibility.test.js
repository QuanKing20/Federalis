"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { ROOT, runtime } = require("./desktop-runtime.js");
function controlled(f) {
  const pick = (src, a, b) => {
    const i = src.indexOf(a),
      j = src.indexOf(b, i);
    if (i < 0 || j < i) throw Error("missing source " + a);
    return src.slice(i, j);
  };
  const line = (src, a) => {
    const x = src.split("\n").find((l) => l.startsWith(a));
    if (!x) throw Error("missing " + a);
    return x;
  };
  return new Function(
    line(f.util, "let R=") +
      "\n" +
      line(f.util, "function rnd(") +
      "\n" +
      line(f.campaign, "const COMEBACK_AGE=") +
      "\n" +
      line(f.campaign, "const MINAGE=") +
      "\n" +
      pick(f.campaign, "function eligible(", "const yNow=") +
      "\n" +
      pick(f.contest, "function contestOffice(", "// Real-dollar") +
      "\n" +
      line(f.contest, "function regCand(") +
      "\n" +
      line(f.crew, "const crewRivalLive=") +
      "\n" +
      pick(f.crew, "function crewRivalEnter(", "// ---- events") +
      "\n" +
      "const ageOf=m=>m.age,chOf=()=>'',pool=()=>G.pool,alog=(kind,t,x)=>G.audit.push({kind,t,x});\nreturn (" +
      scenarios.toString() +
      ")()",
  )();
}
function scenarios() {
  const results = [],
    controls = [];
  const eq = (a, b) => {
    if (JSON.stringify(a) !== JSON.stringify(b))
      throw Error(JSON.stringify(a) + " != " + JSON.stringify(b));
  };
  for (const [home, p, seed] of [
    ["OH", "D", 42],
    ["TX", "R", 43],
  ])
    for (const [ch, min] of [
      ["SH", 21],
      ["SS", 25],
      ["USH", 25],
      ["USS", 30],
    ]) {
      for (const [name, age, mut, allowed] of [
        ["below age", min - 1, () => {}, false],
        ["minimum age", min, () => {}, true],
        ["older eligible", min + 8, () => {}, true],
        ["deceased", min + 8, (m) => (m.out = { q: 10, how: "died" }), false],
        ["judge", min + 8, (m) => (m.jlv = "state"), false],
        ["older outsider", 79, () => {}, false],
        ["other party", min + 8, (m) => (m.p = p === "D" ? "R" : "D"), false],
        ["retired rival", min + 8, (m, r) => (r.gone = 12), false],
        ["general phase", min + 8, (m, r, C) => (C.ph = "gen"), false],
        ["independent player", min + 8, (m, r, C) => (G.me.aff = "I"), false],
      ]) {
        try {
          R = seed;
          G = {
            home,
            n: { q: 24 },
            pool: {},
            audit: [],
            me: {
              id: 0,
              nm: "Player",
              p,
              aff: p,
              crew: {
                riv: {
                  m: {
                    id: 50001,
                    nm: "Organizer",
                    job: "local organizer",
                    p,
                    age,
                    hi: 0,
                    cash: 10,
                  },
                  str: 7 + rnd(),
                  run: 0,
                },
              },
            },
          };
          let C = {
              k: "seat",
              ch,
              yr: 2034,
              ph: "prim",
              hop: { D: [], R: [] },
              log: [],
            },
            r = G.me.crew.riv;
          mut(r.m, r, C);
          // Model a persisted career/contest round trip; native saveText/loadText is tested separately.
          const restored = JSON.parse(JSON.stringify({ G, C, R }));
          G = restored.G;
          C = restored.C;
          R = restored.R;
          r = G.me.crew.riv;
          const before = JSON.stringify({ G, C, R }),
            rng = R,
            ret = crewRivalEnter(C);
          if (allowed) {
            eq(ret, r.m);
            eq(C.hop[p], [r.m]);
            eq(G.pool[r.m.id], r.m);
            eq(r.run, C.yr);
            eq(C.log.length, 1);
            eq(G.audit.length, 1);
            eq(R, rng);
            const after = JSON.stringify({ G, C, R });
            eq(crewRivalEnter(C), null);
            eq(JSON.stringify({ G, C, R }), after);
            controls.push(after);
          } else {
            eq(ret, null);
            eq(JSON.stringify({ G, C, R }), before);
            if (
              name === "other party" ||
              name === "retired rival" ||
              name === "general phase" ||
              name === "independent player"
            )
              controls.push(before);
          }
          results.push([home, ch, name, true]);
        } catch (e) {
          results.push([home, ch, name, false, String(e)]);
        }
      }
    }
  return { results, controls };
}
const read = (m) => fs.readFileSync(path.join(ROOT, "src", m + ".js"), "utf8");
const results = controlled(
  Object.fromEntries(
    ["crew", "campaign", "contest", "util"].map((m) => [m, read(m)]),
  ),
);
for (const [home, ch, name, ok, err] of results.results)
  test(home + " " + ch + " organizer filing: " + name, () =>
    assert.ok(ok, err),
  );
for (const [st, pt, sd] of [
  ["OH", "D", 42],
  ["TX", "R", 43],
])
  test("native " + st + " rival Senate filing after save/reload", () => {
    const run = runtime(ROOT);
    run("render=()=>{};startFresh();newGame(__qaData);MN.on=0;G.intro=0", {
      st,
      pt,
      sd,
      nm: "Rival Eligibility QA",
      start: "office",
      age: 45,
      se: "comp",
    });
    // Native career plus a controlled held-seat contest; no election is rerolled.
    run(
      "G.me.crew=null;const qaR=crewRival();qaR.str=8;qaR.m.p=G.me.p;bornAt(qaR.m,29)",
    );
    const save = run("saveText()");
    assert.equal(run("loadText(__qaData)", save), true);
    assert.equal(run("ageOf(G.me.crew.riv.m)"), 29);
    const before = run("saveText()"),
      rng = run("R");
    run(
      "var qaC={k:'seat',ch:'USS',yr:Y0()+2,ph:'prim',hop:{D:[],R:[]},log:[]}",
    );
    assert.equal(run("crewRivalEnter(qaC)===null"), true);
    assert.equal(run("qaC.hop[G.me.p].length"), 0);
    assert.equal(run("saveText()"), before);
    assert.equal(run("R"), rng);
    run("bornAt(G.me.crew.riv.m,30)");
    assert.equal(run("crewRivalEnter(qaC)===G.me.crew.riv.m"), true);
    assert.equal(run("qaC.hop[G.me.p].length"), 1);
    assert.equal(run("R"), rng);
    const after = run("saveText()");
    assert.equal(run("crewRivalEnter(qaC)===null"), true);
    assert.equal(run("saveText()"), after);
  });
