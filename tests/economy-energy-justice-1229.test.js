// Economy, Energy and Justice open on what matters to this player, and their pictures agree with the game's own figures.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path"), fs = require("fs");
const src = f => fs.readFileSync(path.join(__dirname, "../desktop-preview/src", f), "utf8");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { openLauncher } = require("./helpers/launcher.js");
test("Economy, Energy and Justice through the launcher", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async t => {
  const g = await openLauncher(), browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(g.url); await p.waitForFunction(() => typeof newGame === "function" && typeof SB !== "undefined" && SB.ready, null, { timeout: 30000 });
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Dana Whitfield", age: 41, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; });
    for (let i = 0; i < 3; i++) { await p.waitForFunction(() => !SB.pending); await p.evaluate(() => { nq(1); if (ADV) advGo(); QREP = null; }); }
    const show = (tab_, js) => p.evaluate(([a, b]) => { QREP = null; tab = a; render(); if (b) { (0, eval)(b); render(); } }, [tab_, js]).then(() => p.waitForTimeout(350));
    await t.test("a state legislator's Economy page leads with the state's own figures, whole in the first view", async () => {
      await show("Economy"); const r = await p.evaluate(() => ({ t: [...document.querySelectorAll(".cp-tile b")].map(b => b.textContent), u: f1(G.S[G.home].u) + "%", bar: document.querySelector("#bar").getBoundingClientRect().top, chart: document.querySelector(".cp-bigchart").getBoundingClientRect().bottom, map: document.querySelector(".cp-econ-map svg").getBoundingClientRect().bottom }));
      assert.equal(r.t.length, 4); assert.equal(r.t[0], r.u); assert.ok(r.chart <= r.bar && r.map <= r.bar, JSON.stringify(r));
    });
    await t.test("a measure that hardly moved is not drawn as a cliff", async () => {
      const r = await p.evaluate(() => { const S = { q: [1, 2, 3, 4], T: [["X", [2, 2.05, 2, 2.05], ecPct, 1, 1, ""]] }, y = [...cpEconChartH(0, S).match(/polyline points="([^"]+)"/)[1].matchAll(/,([\d.]+)/g)].map(m => +m[1]); return Math.max(...y) - Math.min(...y); });
      assert.ok(r > 0 && r < 20, "a change of 0.05 points moves the line " + r);
    });
    await t.test("the three budget bars share one scale and add up", async () => {
      await show("Economy", "ESUB='fed'"); const r = await p.evaluate(() => ({ w: [...document.querySelectorAll(".fb-row i")].map(i => parseFloat(i.style.width)), F: [G.F.rev.tot, G.F.out.tot] }));
      const mx = Math.max(...r.F); assert.ok(Math.abs(r.w[0] - r.F[0] / mx * 100) < .1 && Math.abs(r.w[1] - r.F[1] / mx * 100) < .1 && Math.abs(r.w[2] - Math.abs(r.F[1] - r.F[0]) / mx * 100) < .1, JSON.stringify(r));
    });
    await t.test("Energy across the nation compares home with another state, and every difference equals the two figures shown", async () => {
      await show("Energy", "ENSUB='map'"); const r = await p.evaluate(() => ({ h: document.querySelector(".c107-record h3").textContent, home: sn(G.home), rows: [...document.querySelectorAll(".c107-table tbody tr")].map(x => [...x.querySelectorAll("td")].map(c => parseFloat(c.textContent.replace("−", "-")))) }));
      assert.notEqual(r.h, r.home); assert.ok(r.rows.length >= 5); for (const [a, b, d] of r.rows) assert.ok(Math.abs(a - b - d) < .051, JSON.stringify([a, b, d]));
    });
    await t.test("Justice says where it strains first; the comparison lists all fifty states without an inner scroll box", async () => {
      await show("Justice"); assert.ok(await p.evaluate(() => { const h = document.querySelector("header.cpj-weak h2"), c = document.querySelector(".cpj-row"); return h.getBoundingClientRect().top < c.getBoundingClientRect().top && document.querySelectorAll(".jbill").length === 9; }));
      await show("Justice", "JSUB='cmp'"); const r = await p.evaluate(() => { const L = document.querySelector(".j109-list"); return { n: L.children.length, cut: L.scrollHeight - L.clientHeight, map: document.querySelectorAll(".j109-pair svg.usmap path[data-id]").length }; });
      assert.equal(r.n, 50); assert.ok(r.cut <= 1, "cut by " + r.cut); assert.ok(r.map >= 50);
    });
    await t.test("a President opens Energy and Justice on the whole country and is told what Washington can do; drawing changes nothing", async () => {
      await p.evaluate(() => { setExec("pres", G.me, "defeated"); G.me.tm = 1; G.off = 2; syncSeat(); ENSUA = null; JSUA = null; });
      const r = await p.evaluate(() => { const before = JSON.stringify(G), o = []; for (const x of ["Energy", "Justice"]) { tab = x; render(); o.push(document.querySelector(".economic-report h2").textContent, !!document.querySelector(".jfed button")); } return { o, same: JSON.stringify(G) === before }; });
      assert.deepEqual(r.o, ["Power across the nation", true, "Justice across the states", true]); assert.ok(r.same);
    });
    await t.test("Settings still offers the menu and status bar layouts", async () => { assert.match(await p.evaluate(() => setH()), /id="shell-sel"/); });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await g.close(); }
});
test("American spelling in the justice bills", () => { assert.doesNotMatch(src("justui.js"), /Decriminalise/); });
