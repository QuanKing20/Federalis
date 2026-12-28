// A career that Continue refuses must stay stored, and the next career begun in the same window must autosave. Until 2026-12-28 every
// autosave of that next career was refused ("This slot may have changed in another tab") until the game was restarted.
const test = require("node:test"), assert = require("node:assert"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const root = path.join(__dirname, "../desktop-preview");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");

async function refused(fill) {
  const g = start(root, { desktop: true, testPort: 28151 + (fill ? 1 : 0) }); await g.listen();
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const open = async () => { await p.goto(g.url); await p.waitForFunction(() => typeof SB !== "undefined" && SB.ready && !SB.busy); };
    const settle = () => p.waitForFunction(() => !SB.pending && !SB.busy);
    await open();
    await p.evaluate(async fill => {
      MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 5, nm: "Old Career", age: 40, bg: "teacher", pri: ["edu"], start: "office" });
      G.intro = 0; tick(1); G.obId = 9; G.ob = [{ id: 3, kind: "NOT A KIND 9", st: "open", q: 0, cr: 1, db: 0 }];
      await saveBrowserWrite("A", true);
      if (fill) { const r = await SB.store.peek("A"); for (const k of ["1", "2", "3", "R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8"]) await SB.store.keep(k, { text: r.text, meta: r.meta }); }
    }, fill);
    await settle(); await open();
    const before = await p.evaluate(async () => (await SB.store.peek("A")).text);
    await p.getByRole("button", { name: /^Continue/ }).first().click(); await settle();
    const title = await p.evaluate(() => ({ game: !!G, note: (document.querySelector(".op-unopened") || {}).innerText || "" }));
    await p.getByRole("button", { name: /^Load career/ }).first().click(); await p.locator(".slotc").first().waitFor(); await settle();
    title.list = await p.locator(".slotc").first().innerText(); if (process.env.SHOT && !fill) await p.screenshot({ path: process.env.SHOT });
    await p.evaluate(async () => {
      MN.on = 0; startFresh(); newGame({ st: "VT", pt: "D", sd: 8, nm: "New Career", age: 40, bg: "teacher", pri: ["edu"], start: "office" });
      G.intro = 0; tick(1); await saveBrowserWrite("A", true);
    });
    await settle();
    const after = await p.evaluate(async () => {
      const one = async k => { const r = await SB.store.peek(k); return r && { nm: saveMetaFrom(r.text, r.meta).nm, text: r.text }; };
      return { A: await one("A"), one: await one("1"), error: SB.errors.A || "" };
    });
    return { before, title, after };
  } finally { await b.close(); await new Promise(r => g.server ? g.server.close(r) : r()); }
}

test("after a refused Continue, the next career autosaves and the refused one is kept, byte for byte", { skip: !chromium }, async () => {
  const r = await refused(false);
  assert.equal(r.title.game, false, "the damaged career was opened, so this test checks nothing");
  assert.match(r.title.note, /Old Career.*kept under Load career/s);
  assert.match(r.title.list, /Old Career.*State Representative.*Autosave.*could not open this career.*nothing was deleted/s);
  assert.equal(r.after.error, "");
  assert.equal(r.after.A.nm, "New Career");
  assert.equal(r.after.one.nm, "Old Career");
  assert.equal(r.after.one.text, r.before);
});

test("with every slot full, the refused career is not replaced and the player is told why", { skip: !chromium }, async () => {
  const r = await refused(true);
  assert.equal(r.title.game, false);
  assert.match(r.title.note, /slots are full/);
  assert.equal(r.after.A.nm, "Old Career");
  assert.equal(r.after.A.text, r.before);
  assert.match(r.after.error, /not being autosaved.*slots are full.*Export this career.*delete a kept career.*Retry autosave/s);
});
