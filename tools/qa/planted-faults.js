"use strict";
// Plants one mistake at a time in the shipped rules and checks that a test notices. A mistake nobody notices means a test is missing.
//   node tools/qa/planted-faults.js            all of them (about a minute)
//   node tools/qa/planted-faults.js governor   only those whose name holds "governor"
// Nothing on disk is changed: each test run reads the broken rule from memory (this file is preloaded and answers readFileSync for the one file).
// The idea is mutation testing (Trail of Bits, https://github.com/trailofbits/skills, read 2027-01-01). To add one: name, file, the exact text to find, the broken text, the test that should fail.
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "../..");
const CAMPAIGN = "desktop-preview/src/campaign.js", TERMS = "tests/term-rules-live-0101.test.js";
const FAULTS = [
  ["a former President may win a third term", CAMPAIGN, 'if(k=="pres"&&presTerms(me)>=2)return"the Twenty', 'if(k=="pres"&&presTerms(me)>=3)return"the Twenty', TERMS],
  ["a former President who is not the player may win a third term", CAMPAIGN, "if(presTerms(m)>=2||", "if(presTerms(m)>=3||", TERMS],
  ["a sitting President may run for a third term", CAMPAIGN, 'if(k=="pres"&&G.off==2&&(me.tm||1)>=2)return"you', 'if(k=="pres"&&G.off==2&&(me.tm||1)>=3)return"you', TERMS],
  ["a sitting governor gets one term too many", CAMPAIGN, 'if(k=="gov"&&G.off==1&&(me.tm||1)>=govCap(G.home))return', 'if(k=="gov"&&G.off==1&&(me.tm||1)>govCap(G.home))return', TERMS],
  ["a governor's lifetime limit is gone", CAMPAIGN, 'if(k=="gov"&&govLife(G.home)&&(me.gn||0)>=2)return', "if(false)return", TERMS],
  ["a former governor does not wait", CAMPAIGN, 'if(k=="gov"&&G.off!=1&&govGapLeft(me,G.home))return', "if(false)return", TERMS],
  ["a former governor who is not the player does not wait", CAMPAIGN, "if(govGapLeft(m,G.home))return false", "", TERMS],
  ["a former governor waits one race too long", CAMPAIGN, "if(y-left>=g)return 0", "if(y-left>g)return 0", TERMS],
  ["Indiana and Oregon make a governor wait one race too long", CAMPAIGN, "IN:4,OR:4", "IN:5,OR:5", TERMS],
  ["the age check is off by a year", CAMPAIGN, "ageAt(k)<plMin(k)", "ageAt(k)<plMin(k)-1", "tests/congress-age.test.js"],
  ["age for Congress is counted on election day", CAMPAIGN, "agIn(k)?yr+1-careerYear():0", "agIn(k)?yr-careerYear():0", "tests/congress-age.test.js"],
  ["the state legislature's term limit is gone", CAMPAIGN, "if(T&&T.bar)return`", "if(false)return`", "tests/term-limits.test.js"],
];
if (process.env.PLANTED_FAULT) { // preloaded inside a test run
  const [, file, from, to] = FAULTS[+process.env.PLANTED_FAULT], target = path.join(ROOT, file), real = fs.readFileSync;
  fs.readFileSync = function (f, ...a) { const r = real.call(this, f, ...a); return typeof f === "string" && typeof r === "string" && path.resolve(f) === target ? r.replace(from, () => to) : r; };
} else if (require.main === module) {
  const { spawn } = require("child_process"), want = process.argv[2] || "", list = FAULTS.map((f, i) => [i, ...f]).filter(f => f[1].includes(want));
  const run = (file, i) => new Promise(done => { const env = { ...process.env }; delete env.NODE_TEST_CONTEXT; if (i != null) { env.PLANTED_FAULT = String(i); env.NODE_OPTIONS = `--require ${JSON.stringify(__filename)}`; }
    const p = spawn(process.execPath, ["--test", "--test-reporter=tap", file], { cwd: ROOT, env }); let out = ""; p.stdout.on("data", d => out += d); p.on("close", code => done({ code, asserted: /ERR_ASSERTION/.test(out) })); });
  (async () => {
    let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log((ok ? "ok      " : "PROBLEM ") + t); };
    for (const f of list) if (fs.readFileSync(path.join(ROOT, f[2]), "utf8").split(f[3]).length !== 2) { say(false, `${f[1]}: the text to break is not in ${f[2]} exactly once; update this list`); f.skip = 1; }
    const jobs = [...[...new Set(list.map(f => f[5]))].map(t => async () => say((await run(t)).code === 0, `${t} passes with nothing planted`)),
      ...list.filter(f => !f.skip).map(f => async () => { const r = await run(f[5], f[0]); say(r.code !== 0 && r.asserted, `${f[1]}: ${r.code === 0 ? "NOBODY NOTICED" : r.asserted ? "noticed by " + f[5] : "the test crashed instead of noticing"}`); })];
    await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()(); }));
    console.log(bad ? `${bad} problem(s).` : `All ${list.length} planted mistakes were noticed.`); process.exit(bad || !list.length ? 1 : 0);
  })();
}
module.exports = { FAULTS };
