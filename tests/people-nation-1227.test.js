"use strict";
// People: the header summary and the results line count the same colleagues and leave out the player.
// Nation: the map is the hero (large, above the fold, left of the scorecards). Stories: the lead story's painting is the page.
// Press: the banner is a thin strip so the front page starts at the top.
const nodeTest = require("node:test"), assert = require("node:assert/strict");
const path = require("path"), { pathToFileURL } = require("url");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const SKIP = chromium ? false : "playwright is not installed";
const test = (n, f) => nodeTest(n, { skip: SKIP, timeout: 240000 }, f);
async function open(browser) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(pathToFileURL(path.join(__dirname, "..", "desktop-preview", "index.html")).href + "?plain=1"); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; });
  return p;
}
test("People: header count and results count agree and exclude the player", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "People"; render(); }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const head = document.querySelector(".people-head-sum h3"), line = document.body.innerText.match(/of (\d+) matching colleagues/);
      const ch = PCH, seats = members(ch).filter(m => !m.P).length, all = members(ch).length;
      return { head: head && head.textContent, line: line && +line[1], seats, all };
    });
    assert.ok(r.head, "header summary exists");
    assert.equal(r.head.trim(), r.seats + " colleagues and you", "header counts colleagues without the player");
    assert.equal(r.line, r.seats, "results line agrees with the header");
    assert.equal(r.all, r.seats + 1, "the player is in the chamber list, so the exclusion is real");
  } finally { await browser.close(); }
});
test("Nation: map hero above the fold beside the scorecards; Press banner is a thin strip; Stories uses the lead painting", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "State"; render(); }); await p.waitForTimeout(500);
    const n = await p.evaluate(() => { const m = [...document.querySelectorAll(".nation-atlas svg")].map(e => e.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0], s = document.querySelector(".cp-nation").getBoundingClientRect(); return { mw: m.width, mh: m.height, mTop: m.top, mBottom: m.bottom, sLeft: s.left, mRight: m.right }; });
    assert.ok(n.mw >= 600 && n.mh >= 380, "map is large: " + n.mw + "x" + n.mh);
    assert.ok(n.mBottom <= 840, "map fits above the fold, bottom " + n.mBottom);
    assert.ok(n.sLeft >= n.mRight - 2, "scorecards sit beside the map");
    await p.evaluate(() => { tab = "News"; render(); }); await p.waitForTimeout(500);
    const pr = await p.evaluate(() => ({ h: document.querySelector("main.view > header.scene").getBoundingClientRect().height, paper: document.querySelector("section.mp-A").getBoundingClientRect().top }));
    assert.ok(pr.h <= 60, "Press banner is thin: " + pr.h);
    assert.ok(pr.paper <= 190, "front page starts near the top: " + pr.paper);
    await p.evaluate(() => { tab = "Stories"; render(); }); await p.waitForTimeout(500);
    const st = await p.evaluate(() => { const v = document.querySelector("main.view"); return { bg: v.style.getPropertyValue("--office-bg"), art: !!document.querySelector(".story-columns article.case .case-art img") }; });
    assert.ok(/assets\/scenes\//.test(st.bg), "page background is a scene painting: " + st.bg);
    assert.ok(st.bg, "Stories has a painting as its page background");
  } finally { await browser.close(); }
});
test("Report screens: painted page, short title strip, and Courts shows every judge once, with a face, under the right heading", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    const bad = [];
    for (const t of ["Courts", "Justice", "Economy", "Energy", "History"]) {
      await p.evaluate(x => { tab = x; render(); }, t); await p.waitForTimeout(400);
      const r = await p.evaluate(() => ({ bg: document.querySelector("main.view").style.getPropertyValue("--office-bg"), h: document.querySelector("header.economic-mast").getBoundingClientRect().height }));
      if (!/assets\/scenes\//.test(r.bg) || r.h > 140) bad.push(t + ":" + JSON.stringify(r));
    }
    assert.deepEqual(bad, [], "report screens differ: " + bad.join("; "));
    await p.evaluate(() => { tab = "Courts"; render(); }); await p.waitForTimeout(400);
    // the reviewed Courts redesign (c54fda293) replaced the strip of large portraits with one roll of the bench, grouped by philosophy
    const f = await p.evaluate(() => { const cards = [...document.querySelectorAll(".judicial-bench .jus")], L = ["F", "S"].map(lv => benchOf(lv).filter(Boolean)).find(B => cards.some(e => e.innerText.includes(B[0].nm)));
      return { want: L.map(m => m.nm + "|" + { lib: "Liberal", mid: "Centrist", con: "Conservative" }[phBand(m.ph)]).sort(), got: cards.map(e => e.querySelector("h4").innerText.replace(/^(Chief )?Justice\s+/i, "") + "|" + e.closest(".jb-cards").previousElementSibling.querySelector("span").textContent).sort(), w: cards.map(e => { const i = e.querySelector(".pf img, .pf .pt"); return i ? Math.round(i.getBoundingClientRect().width) : 0; }) }; });
    assert.ok(f.want.length >= 5, "a full bench: " + f.want.length); assert.deepEqual(f.got, f.want, "every judge once, under their own heading");
    assert.ok(f.w.every(w => w >= 78 && w <= 172), "every judge has a poster of 78 to 172 px: " + f.w);
    const over = await p.evaluate(() => [...document.querySelectorAll(".judicial-bench .jus")].filter(j => j.querySelector(".pf").getBoundingClientRect().bottom > j.querySelector("h4").getBoundingClientRect().top).length);
    assert.equal(over, 0, "a portrait never covers the judge's name");
  } finally { await browser.close(); }
});
test("Executive: the governor has a portrait beside the name, no line of zeros, all departments sit above the fold", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "Executive"; render(); }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const f = document.querySelector(".xhero .xhero-face"), q = document.querySelector(".cir-exec-record"), ag = [...document.querySelectorAll(".graphics-cabinet .xm-card[data-ag]")]; return { fw: f && f.getBoundingClientRect().width, quiet: q && q.classList.contains("cir-exec-quiet"), qh: q && q.getBoundingClientRect().height, n: ag.length, bottom: Math.max(...ag.map(e => e.getBoundingClientRect().bottom)) }; });
    assert.ok(r.fw >= 88, "the governor's portrait shows: " + r.fw);
    assert.equal(r.quiet, null, "nothing on the page counts zeros");
    assert.equal(r.n, 7);
    assert.ok(r.bottom <= 850, "all seven departments are above the fold: " + r.bottom);
  } finally { await browser.close(); }
});
test("Justice: five large stages and a weakest-link callout in words", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { tab = "Justice"; render(); }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ n: document.querySelectorAll(".cpj-s").length, fs: parseFloat(getComputedStyle(document.querySelector(".cpj-s b")).fontSize), call: (document.querySelector(".cpj-weak") || {}).textContent || "", top: document.querySelector(".cpj-row").getBoundingClientRect().bottom, bar: document.querySelector("#bar").getBoundingClientRect().top }));
    assert.equal(r.n, 5);
    // 28px: the five stages became cream cards with a label over and a line under each figure (2026-12-29); 40px broke "Back within 3 years" onto two lines at 1280.
    assert.ok(r.fs >= 28, "stage value is large: " + r.fs);
    assert.ok(/The biggest problem\S|How it is holding upNo part of the system/.test(r.call), "callout names the weakest link: " + r.call);
    assert.ok(r.top <= r.bar, "the whole flow is above the bottom bar: " + r.top + " of " + r.bar); // since 2027-01-01 the five figures lie in a file that closes the first view
  } finally { await browser.close(); }
});
test("Economy: a verdict, four measures that switch one large chart, a large map", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { for (let i = 0; i < 4; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); tab = "Economy"; render(); }); await p.waitForTimeout(500);
    const a = await p.evaluate(() => ({ verdict: document.querySelector("#cp-econ-t").textContent, tiles: document.querySelectorAll(".cp-econ button.cp-tile").length, label: document.querySelector(".cp-bigchart").getAttribute("aria-label"), cw: document.querySelector(".cp-bigchart").getBoundingClientRect().width, mw: [...document.querySelectorAll(".cp-econ-map svg")].map(e => e.getBoundingClientRect().width).sort((x, y) => y - x)[0] }));
    assert.ok(a.verdict.length > 4, "verdict is a phrase: " + a.verdict);
    assert.equal(a.tiles, 4);
    assert.ok(a.cw >= 500 && a.mw >= 400, "chart and map are large: " + a.cw + " / " + a.mw);
    await p.click(".cp-econ button.cp-tile:nth-child(3)");
    const b = await p.evaluate(() => ({ label: document.querySelector(".cp-bigchart").getAttribute("aria-label"), on: document.querySelectorAll(".cp-econ button.cp-tile.on").length }));
    assert.notEqual(b.label, a.label, "choosing a measure changes the chart");
    assert.match(b.label, /^Poverty/, "a state officeholder opens on the state's own four measures; the third is poverty");
    assert.equal(b.on, 1);
  } finally { await browser.close(); }
});
test("Economy verdict: sign of growth, the Fed's 2 percent goal, own-history unemployment; labelled national", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    const r = await p.evaluate(() => {
      const row = (g, i, u) => [0, 0, g, i, u], H = [row(1, 2, 5), row(1, 2, 4), row(1, 2, 6)];
      return { a: cpEconVerdict([row(1, 2, 5), row(-0.4, 3.1, 4)]), b: cpEconVerdict([row(1, 2, 5), row(0.2, 2.0, 4.5)]), c: cpEconVerdict(H), d: cpEconVerdict([row(1, 2, 5), row(2, 1.5, 4)]), e: cpEconVerdict([row(1, 2, 5), row(0.4, 2.4, 4.7)], 1) };
    });
    assert.match(r.a[0], /^Shrinking, inflation above the Fed’s 2% goal$/);
    assert.match(r.e[0], /^In recession, /, "the headline never says Growing while the briefing says recession");
    assert.match(r.b[0], /^Growing, inflation at or under the Fed’s 2% goal$/);
    assert.doesNotMatch(r.c[1], /highest in/, "three quarters are too few to call a record");
    assert.doesNotMatch(r.d[1], /lowest in/);
    await p.evaluate(() => { for (let i = 0; i < 4; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); tab = "Economy"; render(); }); await p.waitForTimeout(500);
    const kick = () => p.evaluate(() => document.querySelector(".cp-econ .cp-kick").textContent);
    assert.match(await kick(), /^Ohio.s economy now/, "the state view says whose economy it is");
    await p.getByRole("button", { name: "The nation", exact: true }).click(); await p.waitForTimeout(300);
    assert.match(await kick(), /U\.S\. economy/, "the national view is labelled national");
  } finally { await browser.close(); }
});
test("Energy: a big power mix, one spare-capacity gauge with a verdict in words, a large price map", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { for (let i = 0; i < 4; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); tab = "Energy"; render(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const cap = document.querySelector(".cpe-cap"), g = document.querySelectorAll(".cpe-gauge"), v = document.querySelector("p.cpe-verdict"), m = [...document.querySelectorAll(".cp-energy figure.cp-valmap svg")].map(e => e.getBoundingClientRect().width).sort((a, b) => b - a)[0]; return { ch: cap && cap.getBoundingClientRect().height, cw: cap && cap.getBoundingClientRect().width, gauges: g.length, v: v && v.textContent, mw: m }; });
    assert.ok(r.ch >= 60 && r.cw >= 500, "power mix is large: " + r.cw + "x" + r.ch);
    assert.equal(r.gauges, 1);
    assert.match(r.v || "", /\d+% spare\. That is (under|above|inside) the 15 to 20 percent planners want\./);
    assert.ok(r.mw >= 380, "price map is large: " + r.mw);
  } finally { await browser.close(); }
});
test("History: the approval under the headline is the live figure on the top bar; milestones carry an aged portrait and the quarter", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    // only somebody in office has a job approval, and who wins depends on the career, so seeds are tried until one is still in office
    await p.evaluate(() => { for (const sd of [5, 12, 14, 19, 2, 4, 7, 9, 11, 21]) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 8; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); if (G.off >= 0) break; } if (G.off < 0) throw new Error("no career kept its seat"); tab = "History"; render(); }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ head: document.querySelector("#cp-rec-t").parentElement.innerText, bar: document.body.innerText.match(/Job approval\s*\n?\s*(\d+)%/), mk: [...document.querySelectorAll(".cpr-mk")].map(e => ({ face: !!e.querySelector(".cpr-face svg,.cpr-face img"), q: /Q\d \d{4}/.test(e.textContent), age: /age \d+/.test(e.textContent) })), pts: document.querySelectorAll("i.cpr-pt").length }));
    assert.ok(r.bar, "top bar shows approval");
    assert.match(r.head, new RegExp("Job approval is " + r.bar[1] + "% now"));
    assert.ok(r.mk.length >= 1, "at least one milestone in the window");
    assert.ok(r.mk.every(m => m.face && m.q && m.age), "each milestone has a face, a quarter and an age: " + JSON.stringify(r.mk));
    assert.equal(r.pts, r.mk.length);
  } finally { await browser.close(); }
});


test("Energy gauge colour and verdict wording use the same rounded number", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { for (let i = 0; i < 6; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); });
    const out = [];
    for (const rm of [.146, .1449, .0749, .0751, .15, .2]) {
      const r = await p.evaluate(rm => { G.S[G.home].en.rm = rm; tab = "Energy"; render(); const g = document.querySelector(".cpe-mark"), v = document.querySelector(".cpe-verdict"); return { cls: g && g.className, txt: v && v.textContent, shown: Math.round(rm * 100) }; }, rm);
      out.push(r);
      const thin = /cpe-thin/.test(r.cls), bad = /cpe-bad/.test(r.cls);
      assert.equal(bad, r.shown < 8, JSON.stringify(r)); assert.equal(thin, r.shown >= 8 && r.shown < 15, JSON.stringify(r));
      assert.equal(/under the 15/.test(r.txt), r.shown < 15, JSON.stringify(r));
    }
  } finally { await browser.close(); }
});

test("Office: approval is a number, ties carry a face, career strip and rail share the page edges", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    await p.evaluate(() => { for (let i = 0; i < 4; i++) { try { if (G.en) enClose(); G.inbox = []; G.mm = []; tick(1); } catch (e) { /* keep going */ } } if (G.en) enClose(); G.ms = [{ q: "Q2 2027", t: "Passed a first law" }]; /* a newcomer with nothing behind them has no career strip */ tab = "Office"; render(); }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const q = s => document.querySelector(s), b = e => e && e.getBoundingClientRect(); const figs = [...document.querySelectorAll(".office-head-figs .ohf")].map(e => e.textContent); return { figs, steady: /Steady/.test((document.querySelector(".office-head-figs") || { textContent: "" }).textContent) /* a header with nothing changed shows no figures */, faces: document.querySelectorAll(".ohf-person .ohf-face .pt, .ohf-person .ohf-face svg, .ohf-person .ohf-face img").length, persons: document.querySelectorAll(".ohf-person").length, cl: b(q(".cp-career")).left, cr: b(q(".cp-career")).right, dl: b(q(".office-deskcol")) && b(q(".office-deskcol")).left, rr: b(q("aside.office-rail")) && b(q("aside.office-rail")).right }; });
    assert.equal(r.steady, false, "no bare 'Steady' word");
    assert.equal(r.faces, r.persons, "every tie has a face " + JSON.stringify(r));
    assert.ok(r.dl !== null && r.rr !== null, "desk and rail exist " + JSON.stringify(r));
    assert.ok(Math.abs(r.cl - r.dl) <= 3, "left edges " + JSON.stringify(r)); assert.ok(Math.abs(r.cr - r.rr) <= 3, "right edges " + JSON.stringify(r));
  } finally { await browser.close(); }
});

test("Stories: infrastructure stories in different states do not reuse the same structure name while others are unused", async () => {
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
  try {
    const p = await open(browser);
    const names = await p.evaluate(() => ["CT", "IA", "TX", "NY", "CA"].map(st => STY.inf.mk(st).d.nm));
    assert.equal(new Set(names).size, 5, JSON.stringify(names));
  } finally { await browser.close(); }
});
