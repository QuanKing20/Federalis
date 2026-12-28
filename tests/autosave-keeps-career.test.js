"use strict";
// A career that exists only in the autosave must never be lost when a different career starts autosaving (reviewer's click path on cf0bb7ae):
// play a career, close the game, reopen, choose New career, begin, advance one quarter. The old career must still be loadable.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path");
const root = path.join(__dirname, "..", "desktop-preview");
let pw; try { pw = require("playwright"); } catch (e) { pw = null; }
async function begin(p, name) {
  await p.getByText("New career").first().click(); await p.waitForTimeout(600);
  const fresh = p.getByText(/Start fresh|Fresh character|New character/i); if (await fresh.count()) { await fresh.first().click(); await p.waitForTimeout(500); }
  await p.locator("img.pf").first().click(); await p.waitForTimeout(300);
  for (let i = 0; i < 16; i++) {
    const vis = []; for (const e of await p.$$("button")) if (await e.isVisible()) vis.push(e);
    const l = vis[vis.length - 1];
    if (await l.isDisabled()) { const nm = p.locator("#ng-nm"); if (await nm.count()) { await nm.fill(name); await p.waitForTimeout(200); continue; } return false; }
    await l.click(); await p.waitForTimeout(500);
    if (!await p.evaluate(() => MN.on && (MN.v === "new" || MN.v === "ask"))) break;
  }
  return p.evaluate(() => !!G);
}
const settle = p => p.waitForFunction(() => !SB.pending && !SB.busy, null, { timeout: 20000 });
const advance = async p => { await p.getByRole("button", { name: /Advance a quarter/ }).first().click(); await p.waitForTimeout(800); await settle(p); await p.waitForTimeout(400); await settle(p); };
const names = p => p.evaluate(async () => { await saveBrowserRefreshArchive(false); return Object.fromEntries(Object.entries(SB.metas).map(([k, m]) => [k, m && m.nm])); });
test("a different career's first autosave never replaces the only copy of an earlier career", { timeout: 180000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  const { start } = require(path.join(root, "tools", "runtime-profile", "launch.cjs")), game = start(root, { desktop: true, testPort: 47951 });
  await game.listen(); const browser = await pw.chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    let p = await ctx.newPage(); await p.goto("http://127.0.0.1:47951/"); await p.waitForTimeout(2000);
    assert.ok(await begin(p, "Alma Rivera"), "first career begins"); await advance(p);
    assert.equal((await names(p)).A, "Alma Rivera", "the first career is in the autosave");
    await p.close();
    p = await ctx.newPage(); await p.goto("http://127.0.0.1:47951/"); await p.waitForTimeout(2500);
    assert.ok(await begin(p, "Boris Quill"), "second career begins from the main menu, with no career running in this window");
    await advance(p);
    const n = await names(p);
    assert.equal(n.A, "Boris Quill", "the new career owns the autosave");
    assert.ok(Object.entries(n).some(([k, v]) => k !== "A" && v === "Alma Rivera"), "the earlier career was kept in another slot: " + JSON.stringify(n));
  } finally { await browser.close(); game.server.close(); }
});

async function twoCareers(ctx, port) {
  let p = await ctx.newPage(); await p.goto("http://127.0.0.1:" + port + "/"); await p.waitForTimeout(2000);
  assert.ok(await begin(p, "Alma Rivera")); await advance(p); await p.close();
  p = await ctx.newPage(); await p.goto("http://127.0.0.1:" + port + "/"); await p.waitForTimeout(2500);
  return p;
}
async function withGame(port, fn) {
  const { start } = require(path.join(root, "tools", "runtime-profile", "launch.cjs")), game = start(root, { desktop: true, testPort: port });
  await game.listen(); const browser = await pw.chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try { await fn(ctx) } finally { await browser.close(); game.server.close(); }
}
test("the earlier career is listed under Load career as kept automatically, and loads", { timeout: 180000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  await withGame(47952, async ctx => {
    const p = await twoCareers(ctx, 47952);
    assert.match(await p.evaluate(() => keptNoteText()), /Alma Rivera.*kept automatically/, "New career says the saved career is kept");
    assert.ok(await begin(p, "Boris Quill")); await advance(p);
    await p.evaluate(() => mnGo("load")); await p.waitForTimeout(800);
    const card = p.locator(".slotc", { hasText: "Alma Rivera" }); assert.ok(await card.count(), "a card for the earlier career");
    assert.match(await card.first().innerText(), /Kept automatically|Slot [123]/);
    await card.first().getByRole("button", { name: "Load" }).click(); await p.waitForTimeout(500);
    const ok = p.getByText(/Load that save without|Replace your current career/); if (await ok.count()) { await p.getByRole("button", { name: /without saving|Load that save without/i }).first().click().catch(() => {}); await p.waitForTimeout(800); }
    await p.waitForFunction(() => G && G.me.nm === "Alma Rivera", null, { timeout: 15000 });
  });
});
test("when the copy cannot be written the autosave is not replaced, and the player is told", { timeout: 180000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  await withGame(47953, async ctx => {
    const p = await twoCareers(ctx, 47953);
    assert.ok(await begin(p, "Boris Quill"));
    await p.evaluate(() => { SB.store.keep = async () => { throw Object.assign(Error("full"), { name: "QuotaExceededError" }) } });
    await p.getByRole("button", { name: /Advance a quarter/ }).first().click(); await p.waitForTimeout(1500); await settle(p);
    const r = await p.evaluate(async () => { await saveBrowserRefreshArchive(false); return { a: SB.metas.A && SB.metas.A.nm, err: SB.errors.A, open: G && G.me.nm } });
    assert.equal(r.a, "Alma Rivera", "the autosave still holds the earlier career"); assert.equal(r.open, "Boris Quill", "the open career is untouched");
    assert.match(r.err, /earlier career could not be kept.*autosave was not replaced/);
  });
});
test("with every manual slot full the earlier career goes to a kept slot and no manual slot is overwritten", { timeout: 180000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  await withGame(47954, async ctx => {
    let p = await ctx.newPage(); await p.goto("http://127.0.0.1:47954/"); await p.waitForTimeout(2000);
    assert.ok(await begin(p, "Alma Rivera")); await advance(p);
    for (const k of ["1", "2", "3"]) { await p.evaluate(k => sv(k, 1), k); await settle(p); }
    await p.close(); p = await ctx.newPage(); await p.goto("http://127.0.0.1:47954/"); await p.waitForTimeout(2500);
    const before = await names(p);
    assert.ok(await begin(p, "Boris Quill")); await advance(p);
    const n = await names(p);
    assert.deepEqual([n["1"], n["2"], n["3"]], [before["1"], before["2"], before["3"]], "manual slots untouched");
    assert.equal(n.A, "Boris Quill"); assert.ok(SB_KEPT_FIND(n), "kept slot holds the earlier career: " + JSON.stringify(n));
  });
});
const SB_KEPT_FIND = n => Object.entries(n).some(([k, v]) => /^R\d$/.test(k) && v === "Alma Rivera");
test("loading or importing a different career while the autosave holds another keeps that one too", { timeout: 240000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  await withGame(47955, async ctx => {
    let p = await ctx.newPage(); await p.goto("http://127.0.0.1:47955/"); await p.waitForTimeout(2000);
    assert.ok(await begin(p, "Alma Rivera")); await advance(p); await p.evaluate(() => sv("1", 1)); await settle(p);
    const text = await p.evaluate(async () => (await SB.store.peek("1")).text);
    await p.close(); p = await ctx.newPage(); await p.goto("http://127.0.0.1:47955/"); await p.waitForTimeout(2500);
    assert.ok(await begin(p, "Boris Quill")); await advance(p); // A = Boris; Alma kept
    // import Alma's file into the running window: a different career than the autosave holds
    await p.evaluate(t => { if (!loadText(t)) throw Error("import failed"); MN.on = 0; render() }, text);
    await advance(p);
    const n = await names(p);
    assert.equal(n.A, "Alma Rivera", "the imported career owns the autosave now");
    assert.ok(Object.entries(n).some(([k, v]) => k !== "A" && v === "Boris Quill"), "Boris was kept before the import took the autosave: " + JSON.stringify(n));
  });
});

test("file storage (no IndexedDB) keeps the earlier career too, or leaves the autosave alone when it cannot", { timeout: 120000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await p.goto("file://" + path.join(root, "index.html")); await p.waitForTimeout(2000);
    assert.ok(await begin(p, "Alma Rivera"));
    await p.evaluate(() => sv("A", 1));
    await p.evaluate(() => { G = null; MN.on = 1; MN.v = "main"; render() });
    assert.ok(await begin(p, "Boris Quill"));
    assert.equal(await p.evaluate(() => sv("A", 1)), true);
    const slots = await p.evaluate(() => Object.fromEntries(["A", "1", "2", "3", "R1"].map(k => [k, (slotMeta(k) || {}).nm || null])));
    assert.equal(slots.A, "Boris Quill"); assert.ok(Object.entries(slots).some(([k, v]) => k !== "A" && v === "Alma Rivera"), JSON.stringify(slots));
    // a full storage: the copy fails, so the autosave must not change
    await p.evaluate(() => { G = null; MN.on = 1; MN.v = "main"; render() });
    assert.ok(await begin(p, "Cora Dunn"));
    const r = await p.evaluate(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k) { if (/^rps[1-3R]/.test(k)) throw Object.assign(Error("full"), { name: "QuotaExceededError" }); return set.apply(this, arguments) }; const ok = sv("A", 1); Storage.prototype.setItem = set; return { ok, a: (slotMeta("A") || {}).nm } });
    assert.equal(r.ok, false); assert.equal(r.a, "Boris Quill", "the autosave was not replaced");
  } finally { await b.close(); }
});

test("two windows: one plays career A, the other starts career B; neither career is lost", { timeout: 240000 }, async t => {
  if (!pw) return t.skip("Playwright not installed");
  await withGame(47956, async ctx => {
    const w1 = await ctx.newPage(); await w1.goto("http://127.0.0.1:47956/"); await w1.waitForTimeout(2000);
    assert.ok(await begin(w1, "Alma Rivera")); await advance(w1);                     // window 1: Alma owns the autosave
    const w2 = await ctx.newPage(); await w2.goto("http://127.0.0.1:47956/"); await w2.waitForTimeout(2500);
    assert.ok(await begin(w2, "Boris Quill")); await advance(w2);                     // window 2: Boris starts; Alma is kept, Boris owns the autosave
    assert.equal((await names(w2)).A, "Boris Quill");
    // window 1 is still showing Alma, whose autosave it believes it owns: its next autosave must not replace Boris
    await w1.evaluate(() => { try { qrClose() } catch (e) {} nq(1) }); await w1.waitForTimeout(1500); await settle(w1);
    const r1 = await w1.evaluate(() => ({ open: G && G.me.nm, err: SB.errors.A || "" }));
    assert.equal(r1.open, "Alma Rivera", "window 1 keeps its career open");
    const n = await names(w2);
    assert.equal(n.A, "Boris Quill", "window 1 did not overwrite the other window's autosave: " + JSON.stringify(n));
    assert.ok(Object.entries(n).some(([k, v]) => k !== "A" && v === "Alma Rivera"), "Alma is still stored: " + JSON.stringify(n));
    assert.match(r1.err, /another tab|Export it or save to another slot/, "window 1 is told its autosave could not be written");
    // and window 1 can still keep its own progress by saving to a slot of its choice
    const saved = await w1.evaluate(async () => { const ok = await sv("2", 1); await saveBrowserRefreshArchive(false); return { ok, nm: SB.metas["2"] && SB.metas["2"].nm } });
    assert.ok(saved.ok || saved.nm === "Alma Rivera", "window 1 can save its career to a slot: " + JSON.stringify(saved));
  });
});
