// The bill drafting desk through the real launcher: ink on paper, buttons that say what they add, and samples the desk really understands.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let GAME = null, B = null;
nodeTest.after(async () => { if (B) await B.close(); if (GAME) { GAME.server.close(); if (GAME.server.closeAllConnections) GAME.server.closeAllConnections(); } });
async function desk(w, h, kind) {
  if (!GAME) { GAME = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30873, desktop: true }); await GAME.listen(); B = await chromium.launch({ args: ["--disable-gpu"] }); }
  const p = await (await B.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(GAME.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
  await p.evaluate(kind => { MN.on = 0; startFresh(); newGame({ st: "AL", pt: "D", sd: 12, ix: -40, se: "comp", nm: "Hugo Murphy", age: 40, bg: "teacher", pri: ["edu", "hlt"], start: kind }); G.intro = 0; tab = "Draft"; render(); }, kind);
  await p.waitForTimeout(700); return p;
}

test("everything on the bill paper is dark ink on paper, readable, inside the page and in tidy rows", async () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [960, 600]]) for (const kind of ["citizen", "office"]) {
    const p = await desk(w, h, kind);
    const r = await p.evaluate(() => {
      const px = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
      const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
      const doc = document.querySelector(".draft-editor"), D = doc.getBoundingClientRect(), paper = { r: 239, g: 232, b: 214, a: 1 }, low = [], dark = [], out = [];
      const back = e => { for (let n = e; n && n !== doc; n = n.parentElement) { const c = px(getComputedStyle(n).backgroundColor); if (c.a > .9) return c; } return paper; };
      doc.querySelectorAll("*").forEach(e => { if (e.closest("svg") || !e.getClientRects().length) return; const b = e.getBoundingClientRect(), c = px(getComputedStyle(e).backgroundColor);
        if (b.right > D.right + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === "visible" && e.clientWidth) out.push(e.className || e.tagName);
        if (c.a > .5 && L(c) < .3 && b.width > D.width * .6) dark.push(e.className || e.tagName);
        if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { const x = L(px(getComputedStyle(e).color)), y = L(back(e)), k = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); if (k < 4.5) low.push(e.textContent.trim().slice(0, 30) + " " + k.toFixed(2)); } });
      const tops = [...doc.querySelectorAll(".draft-actions button")].map(b => { const r = b.getBoundingClientRect(); return Math.round((r.top + r.height / 2) / 8); }), B = [...doc.querySelectorAll("[data-tpl]")].map(b => b.getBoundingClientRect());
      return { low, dark, out, rows: new Set(tops).size, n: B.length, small: B.filter(b => b.height < 40).length, hit: B.some((a, i) => B.slice(i + 1).some(c => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)) };
    });
    const at = `${w} ${kind}`;
    assert.deepEqual(r.low, [], at); assert.deepEqual(r.dark, [], "no dark bars across the paper, " + at); assert.deepEqual(r.out, [], at); assert.equal(r.rows, 1, "Analyze, Save and New sit on one line, " + at); assert.equal(r.n, 10); assert.equal(r.small, 0); assert.equal(r.hit, false, at);
    await p.context().close();
  }
});

test("a sample button shows its sentence, adds exactly that, then says it is in the draft and never adds it twice", async () => {
  const p = await desk(1440, 900, "office"); await p.fill("#tx", "Raise the minimum wage by $2.");
  for (let i = 0; i < 10; i++) {
    const b = p.locator(`[data-tpl="${i}"]`), want = await p.evaluate(i => TPL[i][0], i); assert.ok((await b.innerText()).includes(want), "the sentence is on the button: " + want); assert.match(await b.innerText(), /\bAdd\b/);
    await b.click(); await b.click();
    assert.equal((await p.inputValue("#tx")).split(want).length - 1, 1, want); assert.match(await b.innerText(), /In your draft/); assert.match(await b.getAttribute("aria-label"), /^Show in draft: /);
    assert.equal(await p.evaluate(() => { const t = document.querySelector("#tx"); return t.value.slice(t.selectionStart, t.selectionEnd); }), want, "a second click highlights it");
  }
  await p.getByRole("button", { name: "Analyze bill" }).click(); await p.waitForTimeout(500);
  assert.deepEqual(await p.evaluate(() => [DR.bad.map(b => b.c), DR.P.length >= 9]), [[], true], "the desk understands every sample");
  assert.equal(await p.evaluate(() => { TXT = DFEX; an(); return DR.bad.length + " " + DR.P.length + " " + DR.P.every(x => x.dl === 4); }), "0 3 true", "the opening example works, a year from now");
  assert.doesNotMatch(await p.evaluate(() => document.querySelector("main.view").innerText), /×0\.6|\(-?\d\.\d\d\)|Find Spending/);
  await p.context().close();
});

test("save messages are in plain words and never claim more than is true", async () => {
  const p = await desk(1440, 900, "office");
  const t = await p.evaluate(() => { const E = SB.errors, o = [saveBrowserPendingText(0), saveBrowserPendingText(1), saveBrowserPendingText(2)]; SB.errors = { A: "disk full" }; o.push(saveBrowserPendingText(0)); SB.errors = E; return o; });
  for (const x of t) assert.doesNotMatch(x, /IndexedDB|storage preview|pending|writes/i); assert.match(t[1], /1 save to finish/); assert.match(t[2], /2 saves to finish/); assert.match(t[3], /could not be saved/);
  await p.context().close();
});

test("the analysis says the cost, who gains and the vote once each, with the model's own figures, and keeps the last answer on screen when the draft changes", async () => {
  for (const [w, h, kind] of [[1440, 900, "office"], [1440, 900, "citizen"], [960, 600, "office"]]) {
    const p = await desk(w, h, kind); await p.fill("#tx", "Raise the minimum wage by $2. Spend $400 million on education. Create a $1,000 child tax credit.");
    await p.getByRole("button", { name: /^Analyze bill/ }).first().click(); await p.waitForTimeout(500);
    const read = () => p.evaluate(() => {
      const t = [".draft-analysis", ".draft-columns > .stack"].map(q => document.querySelector(q).innerText).join("\n"), n = re => (t.match(re) || []).length, fin = provFin(DR.P, h0(), DR.fed), net = fin.reduce((a, x) => a + x.v, 0), VER = {}; VER[DR.ch] = DR.P;
      const W = whip({ id: DR.bid, p: DR.P, sp: { id: 0, p: G.me.p }, i: bi(DR.P), def: stat(h0(), DR.P) / rev(h0()), ver: VER }, DR.ch);
      return { cost: document.querySelector(".cpd-cost b").textContent, want: "Costs " + usdM(net), costs: t.split(usdM(net)).length - 1, votes: n(/would vote Yea/g), vote: document.querySelector(".cpd-vote > b").textContent, wantV: `${W.yy} of ${W.tot} would vote Yea`, fifths: n(/Lowest fifth/g), cuts: n(/program cuts/g), jargon: n(/partially supported|fully supported|Provision \d|[+−]\$0\b/g),
        parts: [...document.querySelectorAll(".draft-costs .row")].map(r => r.innerText.replace(/\s+/g, " ")), wantP: fin.map(x => x.v ? (x.v > 0 ? "Costs " : "Raises ") + usdM(Math.abs(x.v)) : "No budget cost"), edge: [...document.querySelectorAll(".draft-costs .row > span:last-child b")].every(b => { const c = b.closest(".draft-costs"), z = getComputedStyle(c), q = document.createRange(); q.selectNodeContents(b); return q.getBoundingClientRect().right <= c.getBoundingClientRect().right - parseFloat(z.paddingRight) + 1; }), split: document.querySelectorAll(".splitnote").length, wantS: splitNoteH({ id: DR.bid, p: DR.P, sp: { id: 0, p: G.me.p }, i: bi(DR.P), def: stat(h0(), DR.P) / rev(h0()), ver: VER }, DR.ch, DR.P) ? 1 : 0, groups: /Better off:|Worse off:/.test(t), proj: !!document.querySelector("details.draft-proj table"), wide: document.documentElement.scrollWidth <= innerWidth, stale: /This analysis is out of date/.test(t) };
    });
    const r = await read(), at = `${w} ${kind}`;
    assert.equal(r.cost, r.want, at); assert.equal(r.costs, 1, "the total is printed once, " + at); assert.equal(r.vote, r.wantV, at); assert.equal(r.votes, 1, "votes " + at); assert.equal(r.fifths, 1, "fifths " + at); assert.equal(r.cuts, 1, "cuts " + at); assert.equal(r.jargon, 0, "jargon " + at);
    assert.equal(r.parts.length, 3); r.wantP.forEach((x, i) => assert.ok(r.parts[i].includes(x), r.parts[i] + " / " + x)); assert.ok(r.groups, "groups are named in words"); assert.ok(r.proj, "the full projection is one click away"); assert.ok(r.wide, at); assert.equal(r.split, r.wantS, "which part costs votes is still said, once, " + at); assert.ok(r.edge, "costs line up inside the card, " + at); assert.equal(r.stale, false);
    await p.evaluate(() => { TXT += " Raise sales tax by 0.5 points."; render(); }); const s = await read(); assert.equal(s.stale, true); assert.equal(s.cost, r.cost, "the old answer stays, marked as out of date");
    await p.context().close();
  }
});
