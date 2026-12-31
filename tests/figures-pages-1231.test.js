"use strict";
// Economy, Energy, Nation and Justice after the second Unslop pass: the action is on the first screen, every figure can be read, and a small change is drawn small.
const test = require("node:test"), assert = require("node:assert/strict");
let pw = null; try { pw = require("playwright"); } catch (e) { /* the browser checks run where playwright is installed */ }
test("figure pages: actions in reach, readable text, honest chart scales", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib"), s = await L.boot(1138, 613), p = s.p;
  try {
    await L.career(p, "legislator"); await L.adv(p, 3);
    const show = (t, js) => p.evaluate(async ([t, js]) => { QREP = null; PRO = null; G.mm = []; tab = t; render(); if (js) (0, eval)(js); render(); await new Promise(r => setTimeout(r, 500)); document.querySelector("main.view").scrollTop = 0; }, [t, js]);
    const free = sel => p.evaluate(sel => { const b = document.querySelector(sel).getBoundingClientRect(), bar = document.querySelector("#bar").getBoundingClientRect().top, e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { room: bar - b.bottom, hit: !!e && !!e.closest(sel), x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, sel);
    for (const [t, js, sel, after] of [["Energy", "ENSUB='st'", ".ch76-act button", "ENSUB==='law'"], ["Justice", "JSUB='st'", ".cpj-do button", "tab==='Draft'"]]) {
      await show(t, js); const f = await free(sel); assert.ok(f.room >= 10 && f.hit, t + ": " + JSON.stringify(f));
      await p.mouse.click(f.x, f.y); await p.waitForTimeout(300); assert.equal(await p.evaluate(after), true, t + ": the button works");
    }
    // The ink that is painted (text-fill, where set) against the nearest painted background: 4.5 to 1.
    for (const [w, h] of [[1440, 900], [778, 745]]) { await p.setViewportSize({ width: w, height: h });
      for (const [t, js] of [["Economy", "ESUB='st'"], ["Economy", "ESUB='ov'"], ["Economy", "ESUB='fed'"], ["Energy", "ENSUB='st'"], ["State", ""]]) {
        await show(t, js); const bad = await p.evaluate(() => { const rgb = s => (s.match(/[\d.]+/g) || []).map(Number), lum = c => { const v = c.slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
          return [...document.querySelectorAll(".cp-tile *,.kp *,.cp-nation li *,.nation-metric-grid *,.fiscal-balance *,.ec-tb *,.ch76-legend *,.cp-econ-say,.nation-state-record *")].filter(e => e.offsetHeight && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).flatMap(e => { let b = e, g; do { g = rgb(getComputedStyle(b).backgroundColor); b = b.parentElement; } while (b && !(g.length < 4 || g[3] > .9)); const a = lum(rgb(getComputedStyle(e).webkitTextFillColor)), z = lum(g), r = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); return r < 4.5 ? [e.textContent.trim().slice(0, 30) + " " + r.toFixed(1)] : []; }); });
        assert.deepEqual(bad, [], t + " " + js + " at " + w); } }
    // In a small window the trend chart was hidden behind the map's own box (seen 2026-12-31).
    await show("State", ""); assert.ok(await p.evaluate(() => document.querySelector(".nation-trend").getBoundingClientRect().top >= document.querySelector(".nation-atlas").getBoundingClientRect().bottom), "the trend chart stands below the map");
    // A tenth of a point on a 3.6 percent rate must not look like a cliff.
    const span = await p.evaluate(() => { const r = ecSpan([3.7, 3.7, 3.6]); return (r.max - r.min) / 3.67; }); assert.ok(span > .19 && span < .25, "span " + span);
    assert.deepEqual(s.errs, []);
  } finally { await s.close(); }
});
