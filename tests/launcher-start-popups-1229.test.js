// Start menu, save and load, handbook, files, reports and an opened newspaper story, in the real launcher at 1280x720.
const { test: nodeTest } = require("node:test"); const assert = require("node:assert/strict");
const { openLauncher } = require("./helpers/launcher.js");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { chromium = null; }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 110000 }, f);
async function game(fn) {
  const g = await openLauncher(), b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && SB.ready, null, { timeout: 30000 }); await p.waitForTimeout(500);
    await fn(p); assert.deepEqual(faults, []);
  } finally { await b.close(); await g.close(); }
}
const career = p => p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Walter Haas", age: 45, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; PRO = null; render(); });
test("start menu: an empty Load page says so and starts a career; Settings names the layouts really in use before any page was opened", () => game(async p => {
  await p.evaluate(() => mnGo("load"));
  assert.match(await p.locator(".load-none").innerText(), /No saved careers yet/); assert.equal(await p.locator(".slotc").count(), 0, "no rows of empty slots");
  await p.evaluate(() => { SETADV = 1; mnGo("set"); });
  const r = await p.evaluate(() => ({ elx: $("elx-view").selectedOptions[0].text, ofx: $("ofx-view").selectedOptions[0].text }));
  assert.match(r.elx, /standard/, "Settings said the first design was on while the game used the race board"); assert.match(r.ofx, /standard/);
  await p.evaluate(() => { SETADV = 0; mnGo("load"); }); await p.locator(".load-none button").click(); assert.equal(await p.evaluate(() => MN.v), "new");
}));
test("save and load: the autosave is not a slot to save into, and replacing a career shows both careers", () => game(async p => {
  await career(p); await p.evaluate(() => { sv("1"); }); await p.waitForTimeout(900); await p.evaluate(() => { G.me.nm = "Later Name"; sv("A", 1); }); await p.waitForTimeout(900);
  await p.evaluate(() => mnGo("load")); const rows = await p.evaluate(() => [...document.querySelectorAll(".slotc")].map(e => [/Autosave/.test(e.textContent), [...e.querySelectorAll("button")].map(b => b.textContent)]));
  assert.ok(rows.some(r => r[0]) && rows.filter(r => r[0]).every(r => !r[1].includes("Save here")), JSON.stringify(rows)); assert.ok(rows.some(r => r[1].includes("Save here")));
  await p.evaluate(() => mnLoad("1")); await p.waitForTimeout(400);
  const t = await p.locator(".ask-pane").innerText(); assert.match(t, /Later Name\s+is open now/); assert.match(t, /about to open\s+Walter Haas/); assert.ok(await p.locator(".ask-face img, .ask-face svg").count());
  const b = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".ask-pane button")].map(e => e.getBoundingClientRect().bottom))); assert.ok(b <= 720, "every choice is on screen: " + b);
}));
test("your bill: the groups add up to the same count as the committee strip, and a colleague's button shows the whole title", () => game(async p => {
  await career(p);
  const r = await p.evaluate(() => { tab = "Draft"; render(); TXT = "Build 500 homes over 3 years at $200,000 each."; an(); DRC = 1; intro(); const b = G.bills.find(b => b.sp && b.sp.id === 0); G.foc = b.id; CHV = b.ch; tab = "Legislature"; render();
    const C = cmte(b.ch, b.cm).mem.map(who).filter(m => m && !m.P), bb = bv(b, b.ver[b.ch] || b.p), n = {}; C.forEach(m => n[m.fac || "none"] = (n[m.fac || "none"] || 0) + 1);
    const expected = group => [group.filter(m => vote(m, bb) >= .12).length, group.filter(m => Math.abs(vote(m, bb)) < .12).length, group.filter(m => vote(m, bb) <= -.12).length];
    const totals = blocs => ["y", "u", "n"].map(k => blocs.reduce((a, x) => a + x[k], 0));
    const full = coalOf(b, true), big = C.filter(m => n[m.fac || "none"] >= 3), out = {
      got: totals(full), want: expected(C), groups: Object.values(n).filter(x => x >= 3).length,
      named: totals(coalOf(b)), namedExpected: expected(big), others: totals(full.filter(x => !x.f)), othersExpected: expected(C.filter(m => !big.includes(m)))
    };
    openPro(G.ld.SH.lead); return out; });
  assert.ok(r.groups <= 5); assert.deepEqual(r.got, r.want); assert.deepEqual(r.named, r.namedExpected); assert.deepEqual(r.others, r.othersExpected); await p.waitForTimeout(400);
  const t = await p.locator(".pro-act").innerText(); assert.match(t, /\$200,000 each/); assert.ok((await p.locator(".pro-act").boundingBox()).y < 600, "what you can do is in the first view");
}));
test("reports and papers: what waits on the desk stands beside the buttons; an opened story shows its state and not the search form", () => game(async p => {
  await career(p); await p.evaluate(() => { for (let i = 0; i < 3; i++) { tick(1); G.mm = []; } QREP = null; tab = "Office"; render(); }); await p.evaluate(() => { nq(1); if (ADV) advGo(); G.mm = []; render(); }); await p.waitForSelector(".qr");
  const q = await p.evaluate(() => { const d = document.querySelector(".qr footer .qr-desk"), r = d && d.getBoundingClientRect(); return { t: d && d.textContent, b: r && r.bottom, snub: (document.querySelector(".qr").textContent.match(/read it as a snub/g) || []).length }; });
  assert.match(q.t || "", /waiting on your desk|desk is clear/); assert.ok(q.b <= 720); assert.ok(q.snub <= 1);
  await p.evaluate(() => { QREP = null; tab = "News"; render(); }); await p.waitForTimeout(400);
  const n = await p.locator(".mp [data-mp=story]").count(); let seen = 0;
  for (let i = 1; i < n; i++) { await p.locator(".mp [data-mp=story]").nth(i).click(); await p.waitForTimeout(250); assert.equal(await p.locator(".mp .c105-search").count(), 0, "the search form belongs to the front page"); if (await p.locator(".mp-more dl").count()) seen++; await p.locator(".mp-back button").click(); await p.waitForTimeout(250); }
  assert.ok(n > 1 && seen >= 1, `${seen} of ${n} stories showed the state they are about`); assert.equal(await p.locator(".mp .c105-search").count(), 1);
}));
