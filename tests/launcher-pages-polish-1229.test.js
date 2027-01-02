// Nation, Press and Economy through the real launcher: order on the page, readable text, and no figure drawn twice.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let GAME = null, B = null;
async function page(w, h) {
  if (!GAME) { GAME = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30867, desktop: true }); await GAME.listen(); B = await chromium.launch({ args: ["--disable-gpu"] }); }
  const p = await (await B.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(GAME.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
  await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 12, ix: -40, se: "comp", nm: "Dana Whitfield", age: 44, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; for (let i = 0; i < 9; i++) tick(); EN = null; ELN = 0; });
  return p;
}
const go = async (p, t) => { await p.evaluate(t => { tab = t; render(); }, t); await p.waitForTimeout(700); };
nodeTest.after(async () => { if (B) await B.close(); if (GAME) { GAME.server.close(); if (GAME.server.closeAllConnections) GAME.server.closeAllConnections(); } });

test("Nation: title above the map, trend under the map beside its measures, state record below, no empty column", async () => {
  for (const [w, h] of [[1440, 900], [1280, 720]]) {
    const p = await page(w, h); await go(p, "State");
    const r = await p.evaluate(() => { const b = s => { const e = document.querySelector("#main-content " + s); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right }; };
      return { head: b("header.scene"), map: b(".nation-atlas"), rank: b(".cp-nation"), rec: b(".nation-state-record"), trend: b(".nation-trend"), pick: b(".nation-metric-panel"), notice: b("header.scene h1") || b("header.scene h2") }; });
    // The same page with letters 3% of their size wider, as on computers that draw them so: no figure may take another line and push the trend away from the map.
    const wide = await p.evaluate(() => { const s = document.createElement("style"); s.textContent = ".cp-nation *{letter-spacing:.03em!important}"; document.head.append(s); const g = document.querySelector(".nation-trend").getBoundingClientRect().top - document.querySelector(".nation-atlas").getBoundingClientRect().bottom; s.remove(); return g; });
    assert.ok(wide < 60, "wider letters leave " + wide + " px between map and trend at " + w);
    for (const k of Object.keys(r)) assert.ok(r[k], k + " is on the page at " + w);
    assert.ok(r.notice.t >= r.head.t - 1 && r.notice.b <= r.head.b + 1 && r.head.b <= r.map.t + 1, "title above the map, nothing squeezed in between " + JSON.stringify(r));
    assert.ok(r.trend.t >= r.map.b - 1 && r.trend.t - r.map.b < 60 && Math.abs(r.trend.l - r.map.l) < 2, "trend right under the map " + JSON.stringify(r));
    assert.ok(r.rec.t >= r.trend.b - 1 && r.rec.t - r.trend.b < 60, "state record under the trend " + JSON.stringify(r)); assert.ok(r.rank.b <= r.map.b + 60, "the six comparisons end beside the map");
    assert.ok(Math.abs(r.trend.t - r.pick.t) < 2 && r.trend.r <= r.pick.l, "trend chart beside the measures " + JSON.stringify(r));
    await p.context().close();
  }
});

test("Press: every line of the front page is readable, the race figures and the comparison included", async () => {
  const p = await page(1440, 900);
  const q = await p.evaluate(() => { const x = G.news.find(n => n.rk && G.rwl && G.rwl[n.rk]); return !!x; });
  assert.ok(q, "the played quarters hold a race report with its figures");
  await go(p, "News");
  const i = await p.evaluate(() => { const c = k => { const e = document.querySelector('.mp [data-mp="' + k + '"]'); if (e) e.click(); }; document.querySelector('.mp [data-mp="filter"][data-value="all"]').click(); for (let k = 0; k < 8; k++) c("more"); const b = [...document.querySelectorAll('.mp-index [data-mp="story"]')]; for (let k = 0; k < b.length; k++) { document.querySelectorAll('.mp-index [data-mp="story"]')[k].click(); if (document.querySelector(".press-why")) return k; } return -1; });
  assert.ok(i >= 0, "a front page story shows what moved the race"); await p.evaluate(() => { document.querySelector(".c105-compare").open = true; }); await p.waitForTimeout(500);
  const bad = await p.evaluate(() => {
    const px = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
    const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
    const over = (a, b) => ({ r: a.r * a.a + b.r * (1 - a.a), g: a.g * a.a + b.g * (1 - a.a), b: a.b * a.a + b.b * (1 - a.a), a: 1 });
    const back = e => { const s = []; for (let n = e; n && !n.matches(".mp"); n = n.parentElement) { const st = getComputedStyle(n), g = n.matches(".pf-plate") && (st.backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(px).sort((x, y) => L(y) - L(x))[0], c = g || px(st.backgroundColor); s.push(c); if (c.a === 1) break; } let c = { r: 238, g: 229, b: 208, a: 1 }; for (const x of s.reverse()) c = over(x, c); return c; };
    const out = []; document.querySelectorAll(".mp *").forEach(e => { if (e.closest("svg") || !e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
      const bg = back(e), a = L(over(px(getComputedStyle(e).color), bg)), b = L(bg), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) out.push(e.textContent.trim().slice(0, 40) + " " + k.toFixed(2)); });
    return out; });
  assert.deepEqual(bad, []);
  const over = await p.evaluate(() => opinion("led", { h: "Gov. Riley Banks cleared in Washington", b: "The probe ended without charges.", k: "scandal", q: "Q3 2035" }));
  assert.match(over, /probe is over/); assert.doesNotMatch(over, /investigation proceeds/);
  const say = await p.evaluate(() => { const h = h0(), u = h.u, H = h.hist; h.u = 3.9; const s = JSON.stringify(H); H[H.length - 5][0] = 2.6; const up = opinion("led", null); H[H.length - 5][0] = 3.9; const flat = opinion("led", null); h.u = u; h.hist = JSON.parse(s); return { up, flat }; });
  assert.match(say.up, /harder to find/i, "no 'jobs are plentiful' while joblessness climbs"); assert.match(say.flat, /plentiful/i);
  await p.context().close();
});

test("Economy: each national measure is charted once, and the value label never sits on the line", async () => {
  const p = await page(1440, 900); await p.evaluate(() => { ESUA = G; ESUB = "ov"; }); await go(p, "Economy");
  await p.waitForSelector(".cp-bigchart circle", { state: "attached", timeout: 15000 });
  const r = await p.evaluate(() => { const vis = e => e.getClientRects().length > 0, svg = document.querySelector(".cp-bigchart"), c = svg.querySelector("circle").getBoundingClientRect(), t = [...svg.querySelectorAll("text")].pop().getBoundingClientRect();
    return { old: document.querySelectorAll('.ch76-workspace[aria-label="Economic trajectory"] svg').length, big: [...document.querySelectorAll(".cp-bigchart")].filter(vis).length, gap: t.left - c.right, year: document.querySelector("#main-content").innerText, over: t.right - svg.getBoundingClientRect().right }; });
  assert.equal(r.big, 1); assert.equal(r.old, 0, "the second copy of the charts is gone"); assert.ok(r.gap >= 0, "label clear of the line " + r.gap); assert.ok(r.over <= 0, "label inside the chart " + r.over);
  assert.match(r.year, /not proof that any one policy/);
  await p.context().close();
});
