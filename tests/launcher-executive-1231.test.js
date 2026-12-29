// The signing sheet, the matters that open on Executive and the executive's own record, as a governor or President sees them in the packaged game.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skipped below, as in the other browser tests */ }
const SKIP = chromium ? false : "playwright is not installed", test = (name, run) => nodeTest(name, { skip: SKIP }, run);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const ROOT = path.join(__dirname, "../desktop-preview");
let game, browser;
nodeTest.before(async () => { if (SKIP) return; game = start(ROOT, { testPort: 30894, desktop: true }); await game.listen(); browser = await chromium.launch(); });
nodeTest.after(async () => { await browser?.close(); game?.server.close(); });
// A governor or President with two bills that really passed both chambers by a recorded vote (moved to the desk by the test, decided by the shipped buttons).
async function exec(off, viewport = { width: 1706, height: 919 }) {
  const p = await browser.newPage({ viewport }), errs = []; p.on("pageerror", e => errs.push(e.message)); p.errs = errs;
  await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof signH === "function");
  await p.evaluate(off => {
    startFresh(); newGame({ seed: 7, st: "OH" }); G.intro = 0; MN.on = 0; setExec(off === 1 ? "gov" : "pres", G.me, "defeated"); G.off = off; syncSeat(); exStale();
    const f = off === 2, cs = f ? ["USH", "USS"] : ["SH", "SS"], sp = members(cs[0]).find(m => !m.P);
    for (const [i, t] of ["Spend $200 million on education. Raise sales tax by 0.5 points.", "Raise the minimum wage by $1."].entries()) {
      const pr = parse(t, h0(), f); const b = { id: 9000 + i, t: "Test Act <b>" + i, p: pr.P, sp: { id: sp.id, p: sp.p, ideo: sp.ideo }, ch: cs[1], org: cs[0], lvl: f ? "F" : "S", st: "exec", ver: {}, pass: { [cs[0]]: 1, [cs[1]]: 1 }, hist: [], rc: [], q0: G.n.q };
      b.fin = b.p; for (const c of cs) { const n = members(c).length; b.rc.push({ ch: c, kind: "passage", y: Math.floor(n * .55), n: n - Math.floor(n * .55), p: 0, nv: 0, q: dt() }); } G.bills.push(b);
    }
    tab = "Executive"; render();
  }, off);
  return p;
}
const go = (p, t) => p.evaluate(t => { tab = t; render(); }, t);
for (const [off, name] of [[1, "governor"], [2, "President"]]) test(`a ${name} reads and decides a bill on one sheet`, async () => {
  const p = await exec(off);
  assert.equal(await p.locator(".xg-sign .sgn").count(), 2);
  const r = await p.evaluate(() => { const b = G.bills.find(x => x.id === 9000), V = deskVotes(b), e = document.querySelector('.sgn[data-bill="9000"]'); return { V, txt: e.innerText, h: e.querySelector("h4").innerHTML, bars: e.querySelectorAll(".sgn-b").length, old: deskH(b), li: e.querySelectorAll(".sgn-p li").length, np: b.p.length }; });
  assert.equal(r.h, "Test Act &lt;b&gt;0", "a title is never read as markup"); assert.equal(r.bars, r.V.length); assert.equal(r.li, r.np); assert.equal(r.V.length, 2);
  for (const v of r.V) { assert.match(r.txt, new RegExp(`${v.y} Yea, ${v.n} Nay`)); assert.ok(!v.ok); assert.match(r.txt, new RegExp(`${v.need - v.y} short of overriding a veto`)); assert.match(r.old, new RegExp(`${v.need - v.y} short of overriding a veto`), "the sheet and the text version agree"); }
  if (off === 2) for (const v of r.V) assert.equal(v.need, Math.ceil((v.y + v.n) * 2 / 3), "two thirds of those voting in Congress");
  await p.click('.sgn[data-bill="9000"] .sgn-c button >> nth=0'); await p.click('.sgn[data-bill="9001"] .sgn-c button >> nth=1');
  assert.deepEqual(await p.evaluate(() => [G.act.x9000, G.act.x9001]), [1, 0]);
  assert.equal(await p.getAttribute('.sgn[data-bill="9001"] .sgn-c button >> nth=1', "aria-pressed"), "true");
  await p.evaluate(() => { for (const b of G.bills.filter(x => x.id >= 9000)) execStep(b); });
  const xr = await p.evaluate(() => G.me.xr); assert.equal(xr.length, 2); assert.equal(xr[0].k, "s"); assert.ok("vw".includes(xr[1].k));
  await p.evaluate(() => { G.mm = []; tab = "History"; render(); });
  const h = await p.locator("#main-content").innerText();
  assert.match(h, /You signed it into law/); assert.match(h, /You vetoed it/); assert.match(h, /1\s*bills signed into law/); assert.doesNotMatch(h, /Your record starts with your first act/);
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll(".ch70-ev")].filter(e => /^You (signed|vetoed)/.test((e.querySelector("small") || {}).textContent || "")).map(e => e.querySelector(".ch70-badge").textContent).sort()), ["Law", "Veto"], "a vetoed bill is not labeled a law");
  assert.deepEqual(p.errs, []); await p.close();
});
test("the Chamber shows the same sheets above the seating plan, and drawing them changes nothing", async () => {
  const p = await exec(1); const a = await p.evaluate(() => { const s = JSON.stringify(G); tab = "Legislature"; render(); return s === JSON.stringify(G); }); assert.ok(a);
  assert.equal(await p.locator(".lgx-sign .sgn").count(), 2);
  assert.ok(await p.evaluate(() => document.querySelector(".lgx-sign").getBoundingClientRect().bottom <= document.querySelector(".lgx-seating").getBoundingClientRect().top + 1));
  await go(p, "Office"); await p.evaluate(() => { const b = [...document.querySelectorAll("button[onclick^=dkSel]")].find(x => /Signature/i.test(x.textContent)); b.click(); }); assert.equal(await p.locator(".dk-read .sgn").count(), 1); await p.close();
});
test("each other matter is a row: one opens at a time, by mouse and by keyboard, and its answers work", async () => {
  const p = await exec(1);
  await p.evaluate(() => { G.bills = G.bills.filter(b => b.id < 9000); xNomAll("S"); G.inbox = []; const two = ags("S").filter(x => headOf(x)); /* two officials: when one leaves, their own other matters close with them */ for (const i of [1, 2]) post("exec", { key: "t" + i, sub: "res", ag: two[i - 1].id, l: "S", mid: headOf(two[i - 1]).id, t: "Matter " + i, body: "Body text " + i, why: "Reason " + i, opts: [{ id: "talk", l: "Talk (1 slot)" }, { id: "let", l: "Let them go" }] }); render(); });
  const n = await p.locator(".xg-r > details").count(); assert.ok(n >= 2); assert.equal(await p.locator(".xg-r > details[open]").count(), 1);
  const s = p.locator(".xg-r summary", { hasText: "Matter 2" }); if (await p.locator(".xg-r > details[open]", { hasText: "Matter 2" }).count()) await s.click();
  await s.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
  assert.equal(await p.locator(".xg-r > details[open]").count(), 1); assert.match(await p.locator(".xg-r > details[open]").innerText(), /Body text 2[\s\S]*Reason 2/);
  assert.ok(await p.evaluate(() => document.activeElement.matches(".xg-r summary")), "focus stays on the row");
  await p.locator(".xg-r > details[open] button", { hasText: "Let them go" }).click(); assert.notEqual(await p.evaluate(() => G.inbox.find(i => i.key === "t2").st), "open"); assert.equal(await p.evaluate(() => G.inbox.find(i => i.key === "t1").st), "open"); assert.deepEqual(p.errs, []); await p.close();
});
for (const [w, h] of [[1706, 919], [1038, 993], [778, 745]]) test(`Executive and Chamber are readable and fit at ${w}×${h}`, async () => {
  for (const off of [1, 2]) { const p = await exec(off, { width: w, height: h });
    for (const t of ["Executive", "Legislature"]) { await go(p, t); await p.waitForTimeout(500);
      const bad = await p.evaluate(() => {
        const rgb = s => (s.match(/[\d.]+/g) || []).map(Number), lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
        const bg = e => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] >= .85) return c; } return [10, 17, 26]; }, out = [];
        for (const e of document.querySelectorAll(".sgn *, .xg-rows *")) { if (!e.offsetParent || ![...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim())) continue; const a = lum(rgb(getComputedStyle(e).color)), z = lum(bg(e)), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (r < 4.5) out.push(`${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 30)}" ${r.toFixed(2)}`); }
        for (const e of document.querySelectorAll(".sgn, .sgn *")) if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== "inline") out.push("wide " + e.className);
        if (document.documentElement.scrollWidth > innerWidth + 1) out.push("page is wider than the window"); return out.slice(0, 8); });
      assert.deepEqual(bad, [], `${t} as ${off === 1 ? "governor" : "President"}`); }
    await p.close(); }
});
