// The Laws page through the real launcher: a true headline, only filters that hold something, and what a law changed, taken from the game's own review.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let GAME = null, B = null, SAVE = null;
nodeTest.after(async () => { if (B) await B.close(); if (GAME) { GAME.server.close(); if (GAME.server.closeAllConnections) GAME.server.closeAllConnections(); } });
// Twelve quarters of a real career, so the legislature has passed laws and the game has reviewed some of them.
async function laws(w, h) {
  if (!GAME) { GAME = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30877, desktop: true }); await GAME.listen(); B = await chromium.launch({ args: ["--disable-gpu"] }); }
  const p = await (await B.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(GAME.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
  if (!SAVE) SAVE = await p.evaluate(() => { /* laws, a lawsuit and a tax law, as the tests below read; the first career that has them all */ for (let sd = 12; sd < 24; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "safe", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 14; i++) tick(1);
    const L = h0().laws; if (L.length >= 5 && L.some(l => l.items.length === 1 && l.items[0].p.t === "tax") && L.some(l => G.ct.cs.some(c => c.st !== "closed" && c.refs.some(x => x[0] === G.home && x[1] === l.id)))) break; } return saveText(); });
  await p.evaluate(s => { MN.on = 0; if (!loadText(s)) throw Error("load"); G.intro = 0; QREP = null; if (G.en) G.en.seen = 1; G.mm = []; tab = "Laws"; render(); }, SAVE); await p.waitForTimeout(700); return p;
}
const pick = (p, id) => p.locator(`.ch67-row[data-law="${id}"]`).click();

test("the headline and the filters agree with the lawbook, and no filter is empty", async () => {
  const p = await laws(1440, 900);
  const r = await p.evaluate(() => { const L = h0().laws, on = L.filter(l => lawRecordCounts(l).inforce).length, cased = l => G.ct.cs.some(c => c.st !== "closed" && c.refs.some(x => x[0] === G.home && x[1] === l.id)), sue = L.filter(cased).length, live = L.filter(l => cased(l) && lawRecordCounts(l).inforce).length; return { n: L.length, on, sue, live, off: (document.querySelector(".ch67-lead + p.m") || {}).textContent || "", first: document.querySelector(".ch67-row").textContent, fed: L.filter(l => l.fed && lawRecordCounts(l).inforce).length, head: document.querySelector(".ch67-lead").textContent, F: [...document.querySelectorAll(".ch67-fc")].map(b => [b.dataset.f, +b.querySelector("b").textContent, b.disabled]), court: [...document.querySelectorAll(".ch67-row")].filter(x => /In court/.test(x.textContent)).length, gist: [...document.querySelectorAll(".ch67-gist")].filter(x => x.textContent.trim().length > 8).length }; });
  assert.ok(r.n >= 5 && r.sue >= 1, "the career has laws and a lawsuit: " + JSON.stringify(r));
  assert.equal(r.head, `${r.on} laws are in force in Ohio${r.fed ? `: ${r.on - r.fed} state and ${r.fed} federal` : ""}${r.live ? `; ${r.live === 1 ? "one is" : r.live + " are"} being challenged in court` : ""}`);
  if (r.sue > r.live) assert.match(r.off, /still in court/, "a law already struck down is not counted among those in force"); if (r.on) assert.doesNotMatch(r.first, /Struck down/, "what binds nobody does not lead the list");
  assert.equal(r.court, r.sue, "each challenged law is marked in the list"); assert.equal(r.gist, r.n, "each law says what it does in the list");
  assert.deepEqual(r.F[0], ["all", r.n, false]); assert.ok(r.F.length >= 2); for (const f of r.F) assert.ok(f[1] > 0 && !f[2], "an empty filter: " + f);
  await p.context().close();
});

test("what happened since a law is the game's own review: its verdict first, same figure, same side, and inside the full normal swing it claims nothing", async () => {
  const p = await laws(1440, 900);
  // whether a review finds a clear change depends on the career, so one review is given clear figures in both directions
  const T = await p.evaluate(() => { const o = [], R = G.nlaws.filter(s => policyLaw(s, h0()) && s.lg && s.lg[2])[0]; Object.assign(R.lg[[2, 6, 12].filter(k => R.lg[k]).pop()], { du: -.6, dp: .5, dh: .3, bd: { u: .4, p: .4, h: .4 } }); tab = "Laws"; render(); for (const s of G.nlaws) { const L = policyLaw(s, h0()), k = [2, 6, 12].filter(k => s.lg && s.lg[k]).pop(); if (L && k) o.push({ id: L.id, k, e: s.lg[k], v: lgStory(s).v }); } return o; });
  assert.ok(T.length >= 2, "reviewed laws: " + T.length); let seen = 0;
  for (const t of T) {
    await pick(p, t.id); const d = await p.evaluate(() => ({ say: document.querySelector(".lc-say").textContent, v: document.querySelector(".lc-verdict > b").textContent, first: !!(document.querySelector(".lc-verdict").compareDocumentPosition(document.querySelector(".lc")) & 4), heads: [...document.querySelectorAll(".ch67-detail h3")].map(h => h.textContent), li: [...document.querySelectorAll(".lc li")].map(l => { const k = l.querySelector(".lc-track").getBoundingClientRect(), x = l.querySelector(".lc-dot").getBoundingClientRect(), b = l.querySelector(".lc-band"), q = b && b.getBoundingClientRect(); return { cls: l.className, em: l.querySelector("em").textContent, at: x.left + x.width / 2 - (k.left + k.width / 2), inside: q ? x.left + x.width / 2 > q.left && x.left + x.width / 2 < q.right : null }; }) }));
    assert.ok(d.say.includes(`Checked ${t.k} quarters after it passed`), d.say); assert.equal(d.li.length, 3);
    assert.equal(d.v, t.v.l, "the game's own verdict"); assert.ok(d.first, "and it comes before the figures"); assert.ok(d.heads.includes("What happened since") && !d.heads.includes("What it changed"));
    if (["early", "thin", "flat"].includes(t.v.k)) assert.ok(d.li.every(x => !/lc-[gb]\b/.test(x.cls)), "no figure is called good or bad under: " + t.v.l);
    [["du", "u"], ["dp", "p"], ["dh", "h"]].forEach(([f, m], i) => { const v = t.e[f], full = t.e.bd ? t.e.bd[m] : null, x = d.li[i];
      if (full != null && Math.abs(v) < full) { assert.equal(x.em, "No clear change"); assert.equal(x.inside, true); } else if (!/^No clear/.test(x.em)) { seen++; assert.ok(x.em.includes(v < 0 ? "below" : "above"), x.em + " " + v); assert.ok(Math.abs(parseFloat(x.em) - Math.abs(v)) < .051, x.em + " " + v); assert.ok(x.at * v > 0, "the dot is on the right side"); if (full != null) assert.equal(x.inside, false); } });
  }
  assert.ok(seen >= 2, "a clear fall and a clear rise were checked");
  const idle = await p.evaluate(() => { const L = h0().laws.find(l => l.items.length === 1 && l.items[0].p.t === "tax"); if (!L) return null; L.items[0].rt = { taxDelta: 0 }; L.items[0].p.d = -1; return [lawRecordBoundedNote(L.items[0]), lawChangedH(L)]; });
  assert.ok(idle, "a tax law to test"); assert.equal(idle[0], "This changed nothing: the rate was already as low as it can go.");
  await p.context().close();
});

test("a lawsuit shows with its law, drawing changes nothing, and the open law is in view beside or under its row", async () => {
  for (const [w, h] of [[1440, 900], [1280, 720], [960, 600]]) {
    const p = await laws(w, h), id = await p.evaluate(() => { const c = G.ct.cs.find(c => c.st !== "closed" && c.refs.some(x => x[0] === G.home)); return c.refs.find(x => x[0] === G.home)[1]; });
    const g0 = await p.evaluate(() => JSON.stringify(G)); await pick(p, id);
    const r = await p.evaluate(id => { const d = document.querySelector(".ch67-detail"), q = d.getBoundingClientRect(), a = document.querySelector(`.ch67-row[data-law="${id}"]`).getBoundingClientRect(), L = h0().laws.find(l => l.id === id); return { title: d.querySelector("h2").textContent, want: L.title.replace(/^\[Federal\]\s*/, ""), suit: !!d.querySelector(".ch67-suit .ct-eff"), under: Math.abs(q.top - a.bottom) < 3, beside: q.left >= a.right && q.top < innerHeight && q.bottom > a.top, wide: document.documentElement.scrollWidth <= innerWidth && d.scrollWidth <= d.clientWidth + 1, act: [...d.querySelectorAll("button")].map(b => b.textContent) }; }, id);
    assert.equal(r.title, r.want); assert.equal(r.suit, true); assert.ok(r.under, `${w}: ` + JSON.stringify(r)); assert.equal(r.wide, true, "nothing runs out at " + w); assert.ok(r.act.includes("Open the Courts") && r.act.includes("Draft a repeal or amendment"));
    assert.equal(await p.evaluate(() => { render(); return JSON.stringify(G); }), g0, "looking changes nothing");
    if (w > 1100) { await p.locator(".ch67-row").last().click(); await p.waitForTimeout(200); assert.ok(await p.evaluate(() => { const q = document.querySelector(".ch67-detail").getBoundingClientRect(), row = [...document.querySelectorAll(".ch67-row")].pop().getBoundingClientRect(); if (document.querySelector(".ch67-la")) return row.top >= document.querySelector(".main > header.top").getBoundingClientRect().bottom - 1 && q.top >= row.bottom - 1 && q.top <= innerHeight - 255; /* it opens under its row, with both in view */ const bar = document.querySelector(".main > header.top").getBoundingClientRect().bottom, room = document.querySelector(".main").clientHeight - bar; return q.height + 16 <= room ? q.top >= bar : q.bottom > innerHeight - 200 && (q.top < bar || document.querySelector(".main").scrollTop === 0 && q.top < innerHeight / 2) /* a short list needs no scrolling to reach its last row */; }), "still in view after scrolling down"); }
    await p.context().close();
  }
});
