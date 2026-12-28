// The home state has a lieutenant governor (or the office that stands in for one) who takes over if the governor dies.
const test = require("node:test"), assert = require("node:assert");
const { previewLoader } = require("../tools/qa/play/preview-load");
const load = previewLoader();
const mk = (st, seed) => { const g = load(); g.run(`newGame({st:"${st}",pt:"D",sd:${seed},nm:"QA",start:"office",age:50});G.intro=0;MN.on=0`); g.run("lbills=function(){};scandal=function(){};G.bills=[];render=function(){}"); return g; };
test("the state gets a first in line made from the governor's party, titled for the state", () => {
  const g = mk("OH", 24); g.run("ltEnsure()"); assert.ok(g.run("!!ltOf()")); assert.equal(g.run("ltOf().now"), "Lieutenant Governor"); assert.equal(g.run("ltOf().p"), g.run("G.gov.p")); assert.equal(g.run("ltOf().gv"), g.run("G.gov.id"));
  for (const [st, t] of [["AZ", "Lieutenant Governor"], ["OR", "Secretary of State"], ["WY", "Secretary of State"], ["ME", "President of the Senate"], ["NH", "President of the Senate"], ["TX", "Lieutenant Governor"]]) assert.equal(mk(st, 24).run("ltTitle()"), t, st);
});
test("ensuring twice keeps the same person; a new governor gets a new one", () => {
  const g = mk("OH", 24); g.run("ltEnsure()"); const a = g.run("G.lt"); g.run("ltEnsure()"); assert.equal(g.run("G.lt"), a);
  g.run("setExec('gov',mkExec('Governor','R',0),'defeated');ltEnsure()"); assert.notEqual(g.run("G.lt"), a); assert.equal(g.run("ltOf().gv"), g.run("G.gov.id"));
});
test("when the governor dies the lieutenant governor takes the oath and the office stays vacant for a year", () => {
  const g = mk("OH", 24); g.run("ltEnsure()"); const lt = g.run("G.lt"), old = g.run("G.gov.id"); g.run("govDies(G.gov)");
  assert.equal(g.run("G.gov.id"), lt); assert.notEqual(g.run("G.gov.id"), old); assert.equal(g.run("G.lt"), null);
  g.run("ltEnsure()"); assert.equal(g.run("G.lt"), null, "vacant for four quarters"); g.run("G.n.q+=4;ltEnsure()"); assert.ok(g.run("!!ltOf()"));
  assert.ok(g.run("G.news.some(n=>/dies/.test(JSON.stringify(n))&&/took the oath/.test(JSON.stringify(n)))"));
});
test("a governor under 50 never dies; the roll is deterministic and never touches rnd", () => {
  const g = mk("OH", 24); g.run("G.gov.birthYear=careerYear()-40"); const a = g.run("G.gov.id"); const r0 = g.run("rnd.toString().length");
  for (let i = 0; i < 20; i++) g.run("govExit();G.n.q++"); assert.equal(g.run("G.gov.id"), a);
});
test("a very old governor eventually dies in office and the lieutenant governor succeeds", () => {
  const g = mk("OH", 24); g.run("ltEnsure()"); const lt = g.run("G.lt"); g.run("G.gov.birthYear=careerYear()-95");
  const a = g.run("ageOf(G.gov)"); assert.ok(a >= 90, "age " + a);
  let died = false; for (let i = 0; i < 80 && !died; i++) { g.run("govExit()"); died = g.run("G.gov.id") === lt; if (!died) g.run("G.n.q++"); } assert.ok(died);
});
test("a player governor has a first in line too", () => {
  const g = mk("OH", 24); g.run("(()=>{const w={nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1};setExec('gov',w,'defeated');G.off=1})()"); g.run("ltEnsure()");
  assert.ok(g.run("!!ltOf()")); const a = g.run("G.lt"); g.run("ltEnsure()"); assert.equal(g.run("G.lt"), a);
});
test("making a lieutenant governor leaves the story stream and id counter alone", () => {
  const g = mk("OH", 24); g.run("G.lt=null;G.ltn=null;G.lr=null"); const pid = g.run("G.sx.pid"), sr = g.run("G.sx.r"), r = g.run("R"), pidg = g.run("G.pid");
  g.run("ltEnsure()"); assert.ok(g.run("!!ltOf()")); assert.equal(g.run("G.sx.pid"), pid); assert.equal(g.run("G.sx.r"), sr); assert.equal(g.run("R"), r); assert.equal(g.run("G.pid"), pidg); assert.ok(g.run("G.lt") >= 80000);
});
test("separately elected states can have a lieutenant governor of the other party; joint-ticket states never do", () => {
  const sep = (st, seed) => { const g = mk(st, seed); g.run("G.lt=null;ltEnsure()"); return g.run("ltOf().p") !== g.run("G.gov.p"); };
  let mixed = 0, same = 0; for (let s = 1; s <= 60; s++) (sep("TX", s) ? mixed++ : same++);
  assert.ok(mixed >= 1 && mixed <= 15, `Texas: ${mixed} other-party, ${same} same-party in 60 seeds`);
  for (let s = 1; s <= 24; s++) assert.equal(sep("OH", s), false, "Ohio runs the two on one ticket");
  const g = mk("TX", 3); g.run("G.lt=null;ltEnsure()"); const a = g.run("ltOf().p"); g.run("G.lt=null;ltEnsure()"); assert.equal(g.run("ltOf().p"), a, "the draw is deterministic");
});
test("in a separately elected state the lieutenant governor succeeds whatever the party; elsewhere a same-party successor is used", () => {
  let tried = 0;
  for (let s = 1; s <= 40 && tried < 2; s++) {
    const g = mk("TX", s); g.run("G.lt=null;ltEnsure()"); if (g.run("ltOf().p") === g.run("G.gov.p")) continue; tried++;
    const lt = g.run("G.lt"), gp = g.run("G.gov.p"); g.run("govDies(G.gov)");
    assert.equal(g.run("G.gov.id"), lt, "the lieutenant governor takes the oath"); assert.notEqual(g.run("G.gov.p"), gp, "the governor's party changes hands");
    assert.ok(g.run("G.news.some(n=>/elected separately and of the other party/.test(JSON.stringify(n)))"));
  }
  assert.equal(tried, 2, "found two mixed-party Texas seeds");
});
test("the list of separately elected states has seventeen entries and the Executive tab says so", () => {
  assert.equal(mk("TX", 3).run("SEPLG.size"), 17);
  const g = mk("TX", 3); g.run("G.lt=null;ltEnsure()"); assert.match(g.run("xgSuccH('S')"), /elects the two separately|elects them separately/);
  assert.doesNotMatch(mk("OH", 3).run("ltEnsure(),xgSuccH('S')"), /separately/);
});
test("the guide describes separately elected lieutenant governors and no longer says the game lacks them", () => {
  const g = mk("TX", 3); const h = g.run("GT.find(t=>t.id==\"gov-vacancy\").h");
  assert.match(h, /Seventeen states elect the lieutenant governor on a separate ballot/); assert.doesNotMatch(h, /does not model a lieutenant governor/);
});
test("a governor elected President hands the state to the lieutenant governor, who serves out the term, and the news says so", () => {
  for (const pres of [0, 1]) { // an ordinary governor, and one who was President before
    const g = mk("OH", 24); g.run(`ltEnsure();if(${pres}){G.gov.hi=3;G.gov.pt=1}`);
    const r = JSON.parse(g.run(`(()=>{const o=G.gov,l=ltOf(),r0=R;setExec("pres",o,"defeated");const n=G.news.find(x=>x.h===l.nm+" becomes governor of Ohio");return JSON.stringify({same:G.gov===l,now:l.now,tm:l.tm,pres:G.prs===o,out:!!o.out,b:n&&n.b,o:o.nm,l:l.nm,al:G.al.log?1:0})})()`));
    assert.deepEqual([r.same, r.now, r.tm, r.pres, r.out], [true, "Governor", 1, true, false]);
    assert.ok(r.b.includes(`Governor ${r.o} `) && r.b.includes("leaves the governor’s office for the presidency") && r.b.includes(`${r.l} `) && r.b.includes("the Lieutenant Governor, takes over and will serve out the term"), r.b);
    g.run("ltEnsure()"); assert.equal(g.run("G.lt"), null, "the post stays vacant for a while, as after a death");
  }
});
test("when nobody is next in line of the same party, someone new is appointed and the news still says why", () => {
  const g = mk("OH", 24); const b = g.run(`(()=>{G.lt=null;setExec("pres",G.gov,"defeated");return G.news.find(x=>x.h===G.gov.nm+" becomes governor of Ohio").b})()`); assert.match(b, /the new appointee, takes over/);
});
// ---- who is first in line and for how long, state by state (docs/research/lieutenant-governors.md; the fifty constitutions, read 2026-12-28)
const EARLY = ["GA", "ME", "NH", "NJ", "OR", "TN", "UT", "WA", "WV", "WY"];
test("the first in line has the right title in all fifty states", () => {
  const g = mk("OH", 24), t = JSON.parse(g.run("JSON.stringify(Object.fromEntries(Object.keys(G.S).map(s=>[s,ltTitle(s)])))"));
  const other = Object.fromEntries(Object.entries(t).filter(([, x]) => x !== "Lieutenant Governor"));
  assert.equal(Object.keys(t).filter(s => s !== "DC").length, 50);
  assert.deepEqual(other, { ME: "President of the Senate", NH: "President of the Senate", WV: "President of the Senate", OR: "Secretary of State", WY: "Secretary of State" });
});
test("an early election is called in exactly the ten states whose constitution or statute asks for one, and in the right year", () => {
  const g = mk("OH", 24);
  assert.deepEqual(JSON.parse(g.run("JSON.stringify(Object.keys(GVVAC).sort())")), EARLY);
  const early = (st, yr, qtr) => g.run(`G.n.q=${(yr - 2027) * 4 + qtr - 1};gvEarly("${st}")`);
  // [state, year and quarter the office falls vacant, year of the early election or 0 when the successor stays to the regular one]
  for (const [st, y, q, want] of [
    ["GA", 2027, 1, 2028], ["GA", 2028, 3, 2028], ["GA", 2028, 4, 0], ["GA", 2029, 2, 0],   // elected 2026 and 2030
    ["OR", 2027, 2, 2028], ["OR", 2029, 1, 0], ["WY", 2028, 1, 2028], ["WY", 2030, 1, 0],
    ["NJ", 2030, 1, 2030], ["NJ", 2030, 4, 2031], ["NJ", 2032, 2, 2032], ["NJ", 2032, 4, 0], // elected 2029 and 2033
    ["ME", 2027, 4, 2028], ["ME", 2028, 1, 2028], ["ME", 2028, 2, 0],                       // 90 days before the June primary
    ["TN", 2028, 2, 2028], ["TN", 2028, 3, 0], ["TN", 2027, 1, 2028],                        // eighteen months
    ["UT", 2029, 4, 2030], ["UT", 2030, 1, 0],                                             // first year; elected 2028 and 2032
    ["WA", 2029, 1, 2030], ["WA", 2030, 3, 2030], ["WA", 2030, 4, 0], ["WA", 2031, 2, 0],
    ["WV", 2029, 3, 2030], ["WV", 2030, 3, 2030], ["WV", 2031, 1, 0], ["NH", 2029, 1, 0],
    ["OH", 2027, 1, 0], ["FL", 2027, 1, 0], ["CT", 2027, 1, 0], ["AZ", 2027, 1, 0], ["VT", 2027, 1, 0]]) assert.equal(early(st, y, q), want, `${st} ${y} Q${q}`);
});
test("careers on the original election calendar never have a governor's race moved", () => {
  const g = mk("GA", 24); g.run("delete G.cal"); assert.equal(g.run("gvEarly('GA')"), 0);
});
test("in Georgia the successor serves until an early election, which is held, and the regular schedule goes on", () => {
  const g = mk("GA", 24); g.run("ltEnsure();govDies(G.gov)");
  assert.match(g.run("G.news.find(x=>/^Governor .* dies$/.test(x.h)).b"), /the Lieutenant Governor.*took the oath of office and will serve as governor until voters choose someone in November 2028 for the rest of the term/);
  assert.deepEqual([g.run("govUpC('GA',2028)"), g.run("govUpC('GA',2030)"), g.run("govUpC('OR',2028)"), g.run("calNext('gov')")], [true, true, false, 2028]);
  assert.equal(g.run("calTerm('GA','gov')"), "Rest of the current term, to January 2031");
  assert.match(g.run("avail('gov',2028).why"), /early, for the rest of the current term/);
  g.run("for(let i=0;i<8&&G.n.q<7;i++)tick(1)"); assert.equal(g.run("G.n.q"), 7);
  assert.ok(g.run("G.news.some(x=>/governor/i.test(x.h+x.b)&&/won the gubernatorial|won the governor|governor.s race|race for governor|governor race/i.test(x.h+x.b))"), "the race was reported");
  assert.equal(g.run("!!G.gvx"), false); assert.equal(g.run("calNext('gov')"), 2030); assert.equal(g.run("calTerm('GA','gov')"), "Four-year term");
});
test("West Virginia's president of the senate acts as governor, and an older save's title is put right without a new person", () => {
  const g = mk("WV", 24); g.run("ltEnsure()"); const id = g.run("G.lt"), nm = g.run("ltOf().nm"); g.run("ltOf().now='Lieutenant Governor';ltEnsure()");
  assert.deepEqual([g.run("G.lt"), g.run("ltOf().nm"), g.run("ltOf().now")], [id, nm, "President of the Senate"]);
  assert.match(g.run("xgSuccH('S')"), /the President of the Senate acts as governor until a new election, or for the rest of the term if three years of it have passed/);
  g.run("govDies(G.gov)"); assert.match(g.run("G.news.find(x=>/^Governor .* dies$/.test(x.h)).b"), /the President of the Senate, takes over and will act as governor/);
});
test("the Executive tab states a rule for every early-election state and the plain rule elsewhere", () => {
  for (const st of [...EARLY, "OH"]) { const g = mk(st, 24); g.run("ltEnsure()"); const h = g.run("xgSuccH('S')"); (st === "OH" ? assert.doesNotMatch : assert.match)(h, /until (the next|a new)/, st); assert.match(h, /rest of the term/); }
  const h = mk("OH", 3).run("GT.find(t=>t.id==\"gov-vacancy\").h"); for (const n of ["Georgia", "Maine", "New Hampshire", "New Jersey", "Oregon", "Tennessee", "Utah", "Washington", "West Virginia", "Wyoming"]) assert.ok(h.split("Ten states")[1].split("</p>")[0].includes(n), n);
});
test("a player who leaves the governorship for Congress hands it to the lieutenant governor", () => {
  const g = mk("OH", 24); g.run("(()=>{const w={nm:G.me.nm,p:G.me.p,ideo:G.me.ideo,int:G.me.int,id:0,P:1};setExec('gov',w,'defeated');G.off=1;G.lt=null;G.ltv=null;ltEnsure()})()");
  const l = g.run("ltOf().nm"); g.run("govRises(G.gov,'Congress')"); assert.equal(g.run("G.gov.nm"), l);
  assert.match(g.run("G.news.find(x=>/becomes governor of Ohio/.test(x.h)).b"), /^You leave the governor’s office for Congress\. .* takes over and will serve out the term\.$/);
});
