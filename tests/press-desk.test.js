"use strict";
// The three newspapers: each has its own lead, its own choice of stories and its own words, and none of them prints anything the game did not record.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path"), test = nodeTest;
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const J = (run, s) => JSON.parse(run(`JSON.stringify(${s})`));
function game(sd, st, pt = "D", n = 0) {
  const run = runtime(ROOT); run(`render=()=>{};startFresh();newGame(${JSON.stringify({ st, pt, sd, nm: "Dana Whitfield", start: "office", age: 40, se: "comp" })});G.intro=0;MN.on=0;G.inbox=[]`);
  // every quarter's reports, kept with the paper that ran them, because the game itself keeps only the newest
  run(`globalThis.DAYS=[];globalThis.take=()=>{const q=G.news[0].q;DAYS.push({q,home:sn(G.home),n:pdNews().filter(x=>x.q===q).length,top:pdNews().some(x=>x.q===q&&pdFront(x)),papers:PDO.map(o=>pdDay(q)[o].map(x=>({k:pdKey(x),in:(x.grp||[x]).map(pdKey),src:x.h+" "+x.b+(x.f?" "+Object.values(x.f).join(" "):""),big:pdBig(x),t:(pdRead(x).R||{t:""}).t,f:framed(x,o),ed:pdEditorial(o,x,nkind(x))})))})}`);
  for (let i = 0; i < n; i++) run("G.mm=[];if(G.en)enClose();G.inbox=[];tick(1);take()");
  return run;
}
const CAREERS = [game(5, "OH", "D", 18), game(9, "TX", "R", 18)], DAYS = CAREERS.flatMap(r => J(r, "DAYS"));

test("three papers, three front pages: different leads unless the day has one story nobody can ignore", () => {
  let three = 0, top = 0;
  for (const d of DAYS) {
    const lead = d.papers.map(p => p[0] && p[0].k), n = new Set(lead.filter(Boolean)).size;
    if (d.top) { top++; assert.equal(n, 1, d.q + ": a landmark story leads everywhere"); } else if (d.n >= 3) { three++; assert.equal(n, 3, d.q + ": three different leads"); }
  }
  assert.ok(three >= 20 && top >= 1, `both kinds of day were played: ${three} ordinary, ${top} landmark`);
});
test("each paper leaves stories out, every report is carried somewhere, and all three run the biggest", () => {
  let runs = 0, shared = 0;
  for (const d of DAYS) {
    const sets = d.papers.map(p => new Set(p.map(x => x.k))), all = new Set(sets.flatMap(s => [...s])), told = new Set(d.papers.flatMap(p => p.flatMap(x => x.in))); assert.equal(told.size, d.n, d.q + ": every report is in at least one paper");
    if (d.n >= 6) for (const s of sets) assert.ok(s.size < d.n, d.q + ": no paper runs everything");
    for (const p of d.papers) for (const x of p) if (x.big) for (const s of sets) assert.ok(s.has(x.k), d.q + ": " + x.src.slice(0, 60) + " is in all three");
    for (const k of all) { runs++; if (sets.every(s => s.has(k))) shared++; }
  }
  assert.ok(runs > 150, "enough reports: " + runs); assert.ok(shared / runs < 0.25, `few stories are in all three papers: ${shared} of ${runs}`);
});
test("when papers do share a story they do not print the same headline, or for a law the same report", () => {
  let n = 0; const same = [];
  for (const d of DAYS) for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) for (const a of d.papers[i]) { const b = d.papers[j].find(x => x.k === a.k); if (!b || !a.t) continue; n++; if (a.f.h === b.f.h) same.push(a.f.h); if (a.t === "law") assert.notEqual(a.f.b, b.f.b, a.f.h); }
  assert.ok(n > 40, "shared stories: " + n); assert.ok(same.length <= n * 0.05, `same headline ${same.length} of ${n}: ${same.slice(0, 5).join(" / ")}`);
});
test("no paper prints a figure or a name the record does not hold", () => {
  const states = CAREERS.map(r => J(r, "Object.values(STN).join(' ')+' '+G.me.nm")).join(" "); let n = 0;
  // the sums the papers do: 53 and 47 seats are 100 and a majority of 6, 54.0% beats 46.0% by 8.0 points, $3091 million is $3.1 billion, three quarters are nine months, and the years of members who retire together are added up
  const known = (d, src, t = "") => src.includes(d) || (src.match(/\$(\d{4,}) million/g) || []).some(m => (m.match(/\d+/)[0] / 1000).toFixed(1) === d) || (src.match(/D (\d+), R (\d+)/g) || []).some(m => { const [a, b] = m.match(/\d+/g); return [+a + +b, Math.abs(a - b)].map(String).includes(d); }) || (src.match(/[\d.]+(?=%)/g) || []).some((a, i, L) => L.some(b => (a - b).toFixed(1) === d)) || (src.match(/(\d) quarters/g) || []).some(m => String(parseInt(m) * 3) === d) || /spent \d+ years in office/.test(t) && String((src.match(/, (\d+) years/g) || []).reduce((a, m) => a + parseInt(m.slice(2)), 0)) === d;
  for (const d of DAYS) for (const p of d.papers) for (const x of p) {
    n++; for (const t of [x.f.h, x.f.b, x.ed]) {
      for (const f of t.match(/\d[\d,.]*\d|\d/g) || []) assert.ok(known(f, x.src, t), `${f} in "${t}" is not in the record "${x.src}"`);
      for (const m of t.match(/(?:Gov\.|Justice|Judge|President) (?:[A-Z][\w’-]+ )?[A-Z][\w’-]+/g) || []) { const last = m.split(" ").pop().replace(/’s$/, ""); assert.ok((x.src + states).includes(last), `${m} in "${t}" is not in the record "${x.src}"`); }
    }
  }
  assert.ok(n > 200, "stories read: " + n);
});
test("plain newspaper wording: no notes to the player, codes, labels or repeated words", () => {
  for (const d of DAYS) for (const p of d.papers) for (const x of p) {
    assert.doesNotMatch(x.f.h, /^(?:State|Federal) law:|\[Federal\]|Lawmakers deliver|distinct retained|undefined|null|NaN/, x.f.h);
    for (const t of [x.f.h, x.f.b]) assert.doesNotMatch(t, /\bNaN\b/, t), assert.doesNotMatch(t, /undefined|\{|\}|the game|the player|\/100\)|\b(\w{3,}) \1\b/i, t);
    assert.doesNotMatch(x.f.h.replace(/on to your wallet|Watch your wallet|Where your money goes/, ""), /\byou(?:r|rs)?\b/i, x.f.h); assert.doesNotMatch(x.f.h, /\b(?:in|to|across) [A-Z]{2}$/, x.f.h);
  }
});
test("the player reads about the player in the third person", () => {
  const r = J(CAREERS[0], `(()=>{G.news.unshift({q:dt(),h:"You win the governor’s race",b:"You won the governor’s race with 53.1% of the vote, ahead of Beth Nakamura (R) at 46.9%. How closely your views match the voters’ carried the campaign."});const L=PDO.map(o=>framed(pressOf(o).lead,o));G.news.shift();return L})()`);
  assert.equal(new Set(r.map(x => x.h)).size, 3); for (const x of r) { assert.match(x.h + x.b, /Whitfield/); assert.match(x.b, /53\.1%/); assert.doesNotMatch(x.h + " " + x.b, /\byour?\b/i, x.b); }
});
test("a face is printed only for a story about that person; other stories get a drawing, a map or a scene", () => {
  const r = J(CAREERS[0], `(()=>{const m=G.leg.find(m=>!m.P),n=(h,b,p)=>{news(h,b,undefined,p);const x=G.news.shift();return {face:!!pdFace(x),pic:pdPicture(x,"led")}};return{
    person:n(m.nm+" cleared by ethics panel","The investigators found no violation.",m),law:n("State law: Jobs Act","Sponsor "+m.nm+" ("+m.p+"). Raise minimum wage by $1.50. Passed the State House on third reading: Yeas 60, Nays 39 (D 50–2, R 10–37).",m),
    storm:n("Hurricane hits OH","Damage follows."),jobs:n("Layoffs hit construction in OH","Employment in Construction fell 5.1% over the past year as demand slumped and 2.0 of every 100 firms closed. Weak demand."),empty:n("Something else","It happened.")}})()`);
  assert.equal(r.person.face, true); for (const k of ["law", "storm", "jobs", "empty"]) { assert.equal(r[k].face, false, k); assert.doesNotMatch(r[k].pic, /pd-face/, k); assert.match(r[k].pic, /pd-chart|pd-scene/, k); }
  assert.match(r.law.pic, /50 Yea · 2 Nay/); assert.match(r.law.pic, /10 Yea · 37 Nay/); assert.match(r.jobs.pic, /−5\.1%/);
});
test("text a player typed stays text in the drawings", () => {
  const r = J(CAREERS[1], `(()=>{const a=G.me.nm;G.me.nm="Al <img src=x onerror=1> Bo";const x={q:dt(),h:"You win the governor’s race",b:"You won the governor’s race with 53.1% of the vote, ahead of Beth Nakamura (R) at 46.9%."};const o=PDO.map(k=>pdPicture(x,k)).join("");G.me.nm=a;return o})()`);
  assert.doesNotMatch(r, /<img src=x/); assert.match(r, /&lt;img|Bo/);
});
test("reading all three papers changes nothing in the career, and a saved career opens with the same papers", () => {
  const run = CAREERS[1], r = J(run, `(()=>{const a=saveText(),r0=JSON.stringify(R);const read=()=>PDO.map(o=>{const p=pressOf(o);return[p.lead,...p.rest].map(x=>{pdPicture(x,o);pdIcon(x,o);opinion(o,x);return framed(x,o)})});const one=read(),same=saveText()===a&&JSON.stringify(R)===r0;PDD.clear();PDC.clear();const ok=loadText(a);return{same,ok,one,two:read()}})()`);
  assert.equal(r.same, true, "the save and the dice are untouched"); assert.notEqual(r.ok, false); assert.deepEqual(r.two, r.one);
});
test("stories in an older save read normally: no person stored, no running-story notes", () => {
  const r = J(CAREERS[0], `(()=>{const n=G.news,pr=G.sx.pr;G.news=n.map(({pid,rk,...x})=>x);delete G.sx.pr;PDD.clear();PDC.clear();const L=PDO.map(o=>{const p=pressOf(o);return[p.lead,...p.rest].map(x=>framed(x,o).h)});G.news=n;G.sx.pr=pr;PDD.clear();PDC.clear();return L})()`);
  for (const L of r) { assert.ok(L.length >= 3, "stories: " + L.length); for (const h of L) assert.ok(h && h.length > 5); }
});

// ---- on the page, through the real launcher
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
nodeTest("the page shows the paper's own stories, what the rivals lead with, and who left a story out", { skip: chromium ? false : "playwright is not installed", timeout: 200000 }, async () => {
  const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs"), G1 = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30941, desktop: true }); await G1.listen(); const B = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await B.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), err = []; p.on("pageerror", e => err.push(e.message));
    await p.goto(G1.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(500);
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 12, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 6; i++) { tick(); if (G.en) G.en.seen = 1; } G.mm = []; NWS = "led"; PWV = 0; tab = "News"; render(); });
    const read = () => p.evaluate(() => ({ lead: document.querySelector("#mp-headline").textContent, list: [...document.querySelectorAll('[data-mp="story"] strong')].map(e => e.textContent), rivals: [...document.querySelectorAll(".pd-others button strong")].map(e => e.textContent), faces: document.querySelectorAll('[data-mp="story"] img').length, fig: document.querySelectorAll(".mp-lead .pd-fig").length, top: document.querySelector("#mp-headline").getBoundingClientRect().top - document.querySelector(".mp-mast").getBoundingClientRect().bottom, count: document.querySelector(".c105-count").textContent }));
    const led = await read(); await p.click('.pd-others [data-value="her"]'); await p.waitForTimeout(300); const her = await read(); await p.click('.mp-nav [data-value="dis"]'); await p.waitForTimeout(300); const dis = await read();
    assert.equal(new Set([led.lead, her.lead, dis.lead]).size, 3, [led.lead, her.lead, dis.lead].join(" / "));
    for (const x of [led, her, dis]) { assert.equal(x.list[0], x.lead); assert.equal(x.rivals.length, 2); assert.equal(x.faces, 0, "no faces in the list"); assert.equal(x.fig, 1, "one graphic beside the lead"); assert.ok(x.top < 160, "the story follows the masthead: " + x.top); assert.match(x.count, /^\d+ stor(?:y|ies) in this edition\. The archive holds \d+ reports? you can search\.$/); }
    assert.deepEqual(her.rivals, [led.lead, dis.lead]);
    const cmp = await p.$eval(".c105-compare", e => { e.open = true; return { t: e.querySelector("summary").textContent, skipped: e.querySelectorAll(".c105-skipped").length }; }); assert.equal(+cmp.t.match(/(\d) of 3/)[1], 3 - cmp.skipped);
    await p.click('[data-mp="filter"][data-value="all"]'); await p.waitForTimeout(300); const all = await p.evaluate(() => ({ n: +document.querySelector(".c105-count").textContent.match(/^\d+/)[0], news: pdNews().length })); assert.equal(all.n, all.news, "the archive still holds every report");
    assert.deepEqual(err, []);
  } finally { await B.close(); G1.server.close(); if (G1.server.closeAllConnections) G1.server.closeAllConnections(); }
});

// Every place in the source that prints a news report, turned into sample headlines (tests/lib/news-sites.js).
const { sites, samples, withTitle } = require("./lib/news-sites.js"), EX = require("./lib/news-examples.js"), SITES = sites(path.join(ROOT, "src")), HOW = "Add a pdRule for it in desktop-preview/src/pressdesk.js, or all three papers tell it in nearly the same words.";
const examplesOf = s => EX[s.file + ":" + s.h] || EX[s.h] || (samples(s.h) || []).map(h => [h, (samples(s.b) || ["The report follows."])[0]]);
const plain = (h, b) => JSON.parse(CAREERS[0](`(()=>{const x=${JSON.stringify({ q: "Q1 2041", h, b })};return JSON.stringify({t:(pdRead(x).R||{}).t||"",p:PDO.map(o=>pdWrite(x,o))})})()`));
test("every headline the game can print has its own coverage in the three papers", () => {
  assert.ok(SITES.length >= 230, "places that print news were found: " + SITES.length); const bad = []; let n = 0;
  for (const s of SITES) {
    const L = examplesOf(s), at = `${s.file}:${s.line}`; if (!L.length) { bad.push(`${at} prints a headline this test cannot read (${s.h.slice(0, 60)}). Add an example of it to tests/lib/news-examples.js.`); continue; }
    for (const [h, b] of L) { n++; const r = plain(h, b); if (!r.t) bad.push(`${at} “${h}” has no rule. ${HOW}`); else if (new Set(r.p.map(x => x.h)).size < 3 && r.t !== "cham") bad.push(`${at} “${h}”: two papers print the same headline (rule ${r.t}).`);
      for (const p of r.p) if (/undefined|\bNaN\b|\bnull\b|\$\{|\b(\w{3,}) \1\b|\byour?\b/i.test(p.h.replace(/Watch your wallet|your own money|Where your money goes/, ""))) bad.push(`${at} “${h}” comes out as “${p.h}”.`); }
  }
  assert.ok(n >= 290, "headlines tried: " + n); assert.deepEqual([...new Set(bad)], [], "\n" + [...new Set(bad)].join("\n") + "\n");
});
// Two rules that both know a headline are a trap: the first one wins, and "Court ruling leaves Relief for Families in limbo" is told as a plant that moved away.
const rulesFor = (run, L) => JSON.parse(run(`JSON.stringify(${JSON.stringify(L)}.map(([h,b])=>{const y={q:"Q1 2041",h:pdTidy(h,1),b:pdTidy(b)};y.raw=y;return PDR.filter(R=>{const m=R.re.exec(R.on==="h"?y.h:y.b);return m&&(R.read?R.read(m,{...y}):true)}).map(R=>R.t)}))`));
test("no rule catches a headline that belongs to another, whatever words a law or an order has in its title", () => {
  const bad = new Set(); let n = 0; const base = new Map();
  for (const T of ["Clean Water Act", "Road Projects for Ohio Act", "Relief for Families in Need Act", "Fast-track permits for construction and housing", "Fairness and Growth on the Job Act"]) withTitle(T, () => { const L = SITES.flatMap(s => examplesOf(s).map((x, i) => ({ at: s.file + ":" + s.line, k: s.file + s.line + "|" + s.h.slice(0, 40) + i, x }))), r = rulesFor(CAREERS[0], L.map(z => z.x));
    L.forEach((z, i) => { n++; if (r[i].length > 1) bad.add(`${z.at} “${z.x[0]}” is caught by more than one rule: ${r[i].join(", ")}.`); if (!base.has(z.k)) base.set(z.k, r[i][0]); else if (base.get(z.k) !== r[i][0]) bad.add(`${z.at} “${z.x[0]}” changes from rule ${base.get(z.k)} to ${r[i][0]} with the title “${T}”.`); }); });
  for (const run of CAREERS) { const L = J(run, "G.news.map(x=>[x.h,x.b])"), r = rulesFor(run, L); L.forEach((x, i) => { n++; if (r[i].length > 1) bad.add(`played: “${x[0]}” is caught by more than one rule: ${r[i].join(", ")}.`); }); }
  assert.ok(n > 1500, "headlines tried: " + n); assert.deepEqual([...bad], [], "\n" + [...bad].join("\n") + "\n");
});
test("court limbo, prosecutions, a budget without changes, postal codes and the state of Washington read correctly", () => {
  const H = (h, b) => plain(h, b).p.map(x => x.h).join(" | "), why = "Parts of it may no longer be enforced.";
  const limbo = plain("Court ruling leaves Tax relief for road projects in limbo", why); assert.equal(limbo.t, "limbo"); assert.doesNotMatch(H("Court ruling leaves Tax relief for road projects in limbo", why), /better deal|pay the price/);
  for (const o of ["wage theft at a chain of warehouses", "dumping by a manufacturer"]) assert.doesNotMatch(H("Prosecutors win: " + o, "A court ordered $4 million in penalties.") + H("Prosecutors lose: " + o, "The case collapsed for lack of evidence."), /is made to pay|walks away|(?:warehouses|manufacturer) to pay|against (?:wage|dumping)/);
  assert.match(H("FY31 budget passes", "Governor Silas Keane’s budget: no changes."), /holds the line/);
  for (const [h, b] of [["Audit finds waste in FL disaster aid", "Inspectors say money was lost."], ["NV still recovering after the flood", "The governor says Washington left the state to cope alone."], ["Disaster aid to PA is judged well spent", "Inspectors found the money reached people."], ["Rebuilding is on schedule after the flood in FL", "Three quarters on."], ["Washington denies NV request", "President Hugo Murphy turned down the request."]]) { const r = H(h, b); assert.doesNotMatch(r, /\b(?:FL|NV|PA)\b/, r); assert.match(r, /Florida|Nevada|Pennsylvania/); }
  const wa = CAREERS[0], W = J(wa, `(()=>{const hm=G.home;G.home="WA";PDC.clear();const out=[["“Growth Act” becomes law in Washington","Sponsor Hugo Murphy (R). Raises the income tax by 1 point. Passed the State House on third reading: Yeas 61, Nays 38 (D 40–2, R 21–36)."],["Washington loses residents","People are leaving."],["WA budget shortfall forces cuts","The reserve is empty."],["Washington approves disaster aid for WA","President Hugo Murphy signed the declaration."],["Governor Silas Keane unveils a budget for FY31","The Republican governor asks the legislature for restraint and lower taxes."]].map(([h,b])=>PDO.map(o=>pdWrite({q:"Q1 2041",h,b},o).h));G.home=hm;PDC.clear();return out})()`);
  for (const L of W) for (const h of L) assert.doesNotMatch(h.replace("Washington approves", "").replace(/^Federal|Washington pays/, ""), /Washington(?! state)/, h); assert.match(W[3].join(" | "), /Washington state/);
});
test("a paper never prints the same headline twice in one edition", () => {
  for (const d of DAYS) for (const p of d.papers) assert.equal(new Set(p.map(x => x.f.h)).size, p.length, d.q + ": " + p.map(x => x.f.h).join(" / "));
  const r = J(CAREERS[0], `(()=>{const n=G.news,q="Q3 2041",b="An auditor obtained invoices showing overbilling at the Department of Health.";G.news=["Kofi Yoder","Beth Yoder","Jo Yoder"].map(a=>({q,h:a+" steered $46 million to favored firms, records show",b}));PDD.clear();PDC.clear();const r=PDO.map(o=>pdDay(q)[o].map(x=>pdWrite(x,o).h)),e=PDO.map(o=>{const p=pressOf(o);return[p.lead,...p.rest].map(x=>framed(x,o).h)});G.news=n;PDD.clear();PDC.clear();return{r,e}})()`);
  for (const L of r.e) assert.equal(new Set(L).size, L.length, L.join(" / "));
});
test("a yearly review saved by an older build reads like a new one", () => {
  const r = plain("2031 in review: Ohio", "Unemployment 2.8% to 3.4%, pay $66.0k to $68.8k (inflation 2.7%), poverty 11.4% to 11.8%, housing ratio 3.41 to 3.40. Target 3.8% = structural 4.8 (jobs demanded are 98.2% of baseline across 9 industries; regulation 3.0/10) −0.2 from weak investment (index 1.06).");
  assert.equal(r.t, "year"); for (const p of r.p) { assert.doesNotMatch(p.b, /structural|ratio|baseline/); assert.match(p.b, /3\.4%/); }
});
test("the coverage check notices a headline nobody wrote a rule for", () => {
  const dir = require("fs").mkdtempSync(path.join(require("os").tmpdir(), "news-")); require("fs").writeFileSync(path.join(dir, "new.js"), 'function f(m){news(`${m.nm} opens a lemonade stand in ${sn(m.st)}`,"It sells lemonade.");news(zz,"x")}');
  const S = sites(dir); assert.equal(S.length, 2); const [h] = examplesOf(S[0])[0]; assert.match(h, /^[A-Z]\w+ [A-Z]\w+ opens a lemonade stand in Ohio$/); assert.equal(plain(h, "It sells lemonade.").t, ""); assert.equal(examplesOf(S[1]).length, 0, "a bare variable asks for an example");
});
test("the impeachment of a president leads every paper, and a failed push does not have to", () => {
  const top = (h, b) => J(CAREERS[1], `(()=>{const n=G.news;G.news=[${JSON.stringify({ h, b })},...n].map(x=>x.q?x:{...x,q:n[0].q});PDD.clear();const r=PDO.map(o=>pdDay(n[0].q)[o][0].h);G.news=n;PDD.clear();return r})()`);
  const h = "House impeaches President Kofi Ulrich"; assert.deepEqual(top(h, "The articles passed 241–190. The Senate will hold the trial; two thirds are needed to convict."), [h, h, h]);
  assert.equal(J(CAREERS[1], `pdFront({q:"Q1 2041",h:"President survives an impeachment push",b:"The House voted 190–241 and declined to impeach Kofi Ulrich."})`), false);
});
test("an editorial on a death, a trial or an emergency is about that and not about taxes", () => {
  for (const [h, b, re] of [["Governor Silas Keane dies", "Governor Silas Keane (R) died in office at 71.", /family|loss|condolences/], ["President Hugo Murphy dies", "President Hugo Murphy (D) died in office at 70.", /family|loss|condolences/], ["House impeaches President Hugo Murphy", "The articles passed 241–190.", /votes|trial|proof/]])
    for (const o of ["led", "her", "dis"]) assert.match(J(CAREERS[0], `pdEditorial(${JSON.stringify(o)},${JSON.stringify({ q: "Q1 2041", h, b })},"politics")`), re, o + " on " + h);
});
test("a story without a rule still prints properly in all three papers", () => {
  const L = [["Maria Alvarez opens a lemonade stand in Ohio", "The stand opened on Monday morning in Columbus. Neighbors bought 40 cups by noon. It closes in October."], ["State fair breaks a record", "It drew 90,000 visitors."], ["You win a pie contest", "You baked an apple pie. Judges gave the pie 9 points out of 10 at the fair."], ["A quiet week", ""]];
  for (const [h, b] of L) { const r = plain(h, b); assert.equal(r.t, "", h); assert.equal(new Set(r.p.map(x => x.h)).size, 3, h + ": " + r.p.map(x => x.h).join(" / "));
    for (const p of r.p) { assert.equal(p.wire, true); assert.doesNotMatch(p.h + " " + p.b, /undefined|\byour?\b|\.\./i); assert.ok(p.h.length > 5 && !/[.:]$/.test(p.h), p.h); for (const f of (p.h + " " + p.b).match(/\d[\d,]*/g) || []) assert.ok((h + b).includes(f), f); } }
});
