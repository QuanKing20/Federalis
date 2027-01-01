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
    for (const [t, js, sel, after] of [["Energy", "ENSUB='st'", ".ch76-act .en-all", "ENSUB==='law'"], ["Justice", "JSUB='st'", ".cpj-do button", "tab==='Draft'"]]) {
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
test("found by playing a career, 2027-01-01: a filed bill is not offered again, a bill opens in the chamber it is in, buttons do not look dead", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib"), s = await L.boot(1280, 720), p = s.p;
  try {
    await L.career(p, "legislator"); await L.adv(p, 2);
    const go = (t, js) => p.evaluate(async ([t, js]) => { QREP = null; PRO = null; G.mm = []; tab = t; if (js) (0, eval)(js); render(); await new Promise(r => setTimeout(r, 300)); }, [t, js]);
    // The map and its caption follow the chosen figure; the next step leads to the drafting desk.
    await go("Economy", "ESUB='st'"); await p.locator(".cp-tile", { hasText: "Poverty" }).click(); await p.waitForTimeout(200);
    assert.match(await p.locator(".cp-econ .cp-valmap figcaption").innerText(), /poverty/i);
    await p.locator(".cp-econ-go").click(); assert.equal(await p.evaluate(() => tab), "Draft");
    // A ready-made bill that is already before the legislature is opened, not offered a second time.
    const at = await p.evaluate(() => { const T = jTpl(G.S[G.home]), i = T.findIndex(t => t[1] === "Second Chances Act"), b = mkB(T[i][1], parse(T[i][2], G.S[G.home], false).P, { id: 0, p: G.me.p }, h0(), G.bid++); fileBill(b, "SH", false); b.ch = "SS"; return [b.id, G.bills.includes(b)]; });
    assert.equal(at[1], true); await go("Justice", "JSUB='st'");
    const row = p.locator(".jbill", { hasText: /^Rehabilitation/ }); assert.equal(await row.locator("button").innerText(), "Open your bill");
    assert.equal(await p.evaluate(() => tplDone("Second Chances Act").run.id), at[0]);
    await p.evaluate(() => { const t = saveText(); loadText(t); tab = "Justice"; render(); }); // the first visit after a load used to open the player's own chamber instead
    await p.locator(".jbill", { hasText: /^Rehabilitation/ }).locator("button").click(); await p.waitForTimeout(300);
    assert.deepEqual(await p.evaluate(() => [tab, CHV, G.foc]), ["Legislature", "SS", at[0]]);
    await p.evaluate(() => { const b = G.bills.find(b => b.t === "Second Chances Act"); b.st = "dead"; }); assert.equal(await p.evaluate(() => tplDone("Second Chances Act")), null, "a dead bill can be taken up again");
    // "Look at another office" sits low on the page: its list must come into view.
    await go("Elections"); const b = p.locator("button", { hasText: "Look at another office" }).first(); if (await b.count()) { await b.scrollIntoViewIfNeeded(); await b.click(); } else await p.evaluate(() => { appMain().scrollTop = 900; cdOpen(); });
    await p.waitForTimeout(200); assert.equal(await p.evaluate(() => appMain().scrollTop), 0);
    assert.deepEqual(s.errs, []);
  } finally { await s.close(); }
});
test("the parts of the Nation budget add up to the totals the page states, and dirtier air never comes with fewer deaths", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib"), s = await L.boot(1280, 720), p = s.p;
  try {
    await L.career(p, "legislator");
    for (const q of [0, 5]) { if (q) await L.adv(p, q);
      const r = await p.evaluate(() => { QREP = null; PRO = null; G.mm = []; SSEL = null; tab = "State"; render(); const c = document.querySelector(".nation-budget"), said = [...c.innerText.matchAll(/, \$([\d,]+) in all/g)].map(m => +m[1].replace(",", "")), t = c.innerText.replace(/\s+/g, " ").replace(/, \$[\d,]+ in all/g, ""), [a, b] = t.split("Spending"), sum = x => (x.match(/\$([\d,]+)/g) || []).reduce((n, v) => n + +v.replace(/[$,]/g, ""), 0), h = G.S[G.home];
        const pts = Object.values(G.S).map(enPreviewGrid).map(x => [enAir(x.en), x.en.deaths / x.pop]).sort((x, y) => x[0] - y[0]);
        return { said, rv: sum(a), sp: sum(b), RV: h.rv, SP: h.tot, air: pts.every((x, i) => !i || x[1] >= pts[i - 1][1] - 1e-6) }; });
      assert.ok(Math.abs(r.rv - r.RV) <= 4 && Math.abs(r.sp - r.SP) <= 4, "quarter " + q + " " + JSON.stringify(r)); assert.deepEqual(r.said, [Math.round(r.RV), Math.round(r.SP)], "the card states both totals"); assert.ok(r.air, "air and deaths agree in quarter " + q);
    }
  } finally { await s.close(); }
});
test("Nation names what the home state is behind on, and the list under the map says what moved instead of repeating the level", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib"), s = await L.boot(1440, 900), p = s.p;
  try {
    await L.career(p, "legislator"); let red = 0;
    for (const q of [0, 5]) { if (q) await L.adv(p, q);
      const r = await p.evaluate(() => { QREP = null; PRO = null; G.mm = []; SSEL = null; tab = "State"; render(); const t = e => e.textContent.trim(), li = [...document.querySelectorAll(".cp-nation li")], ks = [...document.querySelectorAll(".nation-metric-grid .k")];
        return { all: li.length, red: li.filter(e => e.classList.contains("cpn-b")).map(e => t(e.querySelector(".cpn-l")).toLowerCase()), say: (document.querySelector(".cpn-behind") || { textContent: "" }).textContent, top: li.slice(0, 4).map(e => t(e.querySelector("b"))), list: ks.map(k => t(k.querySelector("b"))), d: (H => H.length ? H.at(-1)[0] - H[0][0] : 0)(G.S[G.home].hist) }; });
      red += r.red.length; assert.equal(r.list.length, 6); assert.equal(r.top.length, 4);
      if (r.red.length && r.red.length < r.all) for (const m of r.red) assert.ok(r.say.includes(m), r.say + " names " + m); else assert.equal(r.say, "");
      assert.equal(r.say ? r.say.split(/,| and /).filter(x => x.trim()).length : 0, r.red.length < r.all ? r.red.length : 0, r.say);
      for (const v of r.list.slice(0, 4)) assert.match(v, q ? /^(Up|Down) |^About the same$/ : /^$/, "a level is printed twice: " + v);
      if (q && Math.abs(r.d) >= .1) assert.match(r.list[0], r.d > 0 ? /^Up / : /^Down /);
      assert.match(r.list[4], /^[\d.]+M/); assert.match(r.list[5], /\$\d+/);
    }
    assert.ok(red > 0, "the career has something to name"); assert.deepEqual(s.errs, []);
  } finally { await s.close(); }
});
test("the average-state line is the average of the fifty records, the bill button fits the figure and asks before it replaces a draft", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib"), s = await L.boot(1280, 720), p = s.p;
  try {
    await L.career(p, "legislator"); await L.adv(p, 3);
    const go = (t, js) => p.evaluate(async ([t, js]) => { QREP = null; PRO = null; G.mm = []; tab = t; if (js) (0, eval)(js); render(); await new Promise(r => setTimeout(r, 400)); }, [t, js]);
    const r = await p.evaluate(() => { const S = Object.values(G.S), a = natAvg(0); return [a.length, G.S[G.home].hist.length, a.at(-1), S.reduce((x, y) => x + y.u, 0) / S.length, natAvg(null)]; });
    assert.ok(r[0] === r[1] && r[0] >= 2 && Math.abs(r[2] - r[3]) < 1e-9 && r[4] === null, JSON.stringify(r));
    await go("State", "kp='u'"); assert.equal(await p.locator(".nation-trend polyline.viz-line").count(), 2); await go("State", "kp='pop'"); assert.equal(await p.locator(".nation-trend polyline.viz-line").count(), 1);
    await go("State", "kp='u'"); const nb = await p.evaluate(() => [document.querySelector(".cpn-behind").textContent, document.querySelector(".cpn-go").textContent]); assert.ok({ "Write a minimum wage bill": /average pay/, "Write a child tax credit bill": /poverty/, "Write a housing bill": /home price/, "Write a bill": /./ }[nb[1]].test(nb[0]), nb.join(" | "));
    const rule = await p.evaluate(() => [document.querySelector(".c103-rule").innerText, ["SS", "SH"].map(c => { const M = members(c), d = M.filter(m => m.p === "D").length, r = M.filter(m => m.p === "R").length; return Math.max(d, r) + " to " + Math.min(d, r); })]); for (const x of rule[1]) assert.ok(rule[0].includes(x), rule[0]);
    for (const [tile, say, text] of [["Home price", "Write a housing bill", /^Build/], ["Poverty", "Write a child tax credit bill", /tax credit/], ["Average pay", "Write a minimum wage bill", /minimum wage/]]) {
      await go("Economy", "ESUB='st';TXT='';DR=null"); await p.locator(".cp-tile", { hasText: tile }).click(); const b = p.locator(".cp-econ-go"); assert.equal(await b.innerText(), say); assert.match(await p.locator("#cp-econ-t").innerText(), { "Home price": /home/i, Poverty: /poverty/i, "Average pay": /^Pay/ }[tile], "the headline follows the chosen figure"); await b.click(); await p.waitForTimeout(200);
      const d = await p.evaluate(() => ({ tab, TXT, bad: parse(TXT, G.S[G.home], false).bad.length })); assert.equal(d.tab, "Draft"); assert.match(d.TXT, text); assert.equal(d.bad, 0); }
    // The page opens on what home is worst at, and a state whose minimum wage is already high for local pay is not told to raise it.
    assert.deepEqual(await p.evaluate(() => { const h = G.S[G.home], o = [h.u, h.pov]; h.u = 30; h.pov = 1; const a = stWorst(["u", "w", "pov", "h"]); h.u = o[0]; h.pov = 60; const b = stWorst(["u", "w", "pov", "h"]); h.pov = o[1]; const w = h.why.u; h.why.u = "The minimum wage is high for local pay, which costs some low-paid jobs."; const c = billForSay("w"); h.why.u = w; return [a, b, c]; }), [0, 2, "Write a bill"]);
    await go("Economy", "ESUB='st';TXT='Spend $5 million on education.'"); let asked = 0; const no = d => { asked++; d.dismiss(); }; p.on("dialog", no); await p.locator(".cp-econ-go").click(); assert.deepEqual([asked, await p.evaluate(() => TXT)], [1, "Spend $5 million on education."], "asks first, and a refused draft stays");
    await go("Justice", "JSUB='st'"); await p.locator('.cpj-do button[onclick^="jDraft"]').first().click(); assert.deepEqual([asked, await p.evaluate(() => TXT)], [2, "Spend $5 million on education."], "Justice asks too");
    p.off("dialog", no); p.once("dialog", d => d.accept()); await p.locator('.cpj-do button[onclick^="jDraft"]').first().click(); assert.match(await p.evaluate(() => tab + TXT), /^Draft(?!Spend \$5 million).+/);
    // A very hot quarter: the page says why the cuts are long.
    await go("Energy", "ENSUB='st';Object.assign(G.S[G.home].en,{hot:.8,rm:.22,H:60,H0:7})"); assert.match(await p.locator(".ch76-lead").innerText(), /Extreme weather.*power cuts longer/); await go("Energy", "G.S[G.home].en.H=7"); assert.doesNotMatch(await p.locator(".ch76-lead").innerText(), /weather/);
    // Spare capacity is one figure: the gauge has it, its history stands under the gauge, and no tile repeats it.
    assert.equal(await p.locator(".cpe-gaugebox .ch76-spare svg").count(), 1);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll(".economic-report small, .economic-report h4")].filter(x => x.textContent === "Spare capacity" && x.offsetParent).length), 0);
    // The gold button answers the headline with the bill that fits it, and it lands on the desk.
    const fit = p.locator(".ch76-act .en-fit"); assert.equal(await fit.count(), 1); await p.evaluate(() => { TXT = ""; TTL = ""; DR = null; }); const k = await p.evaluate(() => enWorst(G.S[G.home].en, G.S[G.home].pop).k); assert.equal(await fit.innerText(), await p.evaluate(k => ENFIT[k][1], k)); await fit.click(); assert.deepEqual(await p.evaluate(k => [tab, TXT === enTpl(G.S[G.home])[ENFIT[k][0]][2], parse(TXT, G.S[G.home], false).bad.length], k), ["Draft", true, 0]);
    assert.deepEqual(s.errs, []);
  } finally { await s.close(); }
});

test("the national Energy view opens on a finding for each measure, with the average state beside it", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib"), b = await L.boot(1440, 900), p = b.p; try { await L.career(p, "legislator"); await L.adv(p, 3);
  const r = await p.evaluate(() => { const o = {}; tab = "Energy"; render(); ENSUB = "map"; for (const k of Object.keys(ENM)) { ENMET = k; render(); const h = document.querySelector(".en-natl h3"), s = document.querySelector(".en-natl p"); o[k] = [h && h.textContent, s && s.textContent]; }
    const L = Object.values(G.S).filter(s => s.en).sort((a, b) => a.en.p - b.en.p); return { o, lo: sn(L[0].id), hi: sn(L.at(-1).id), x: f1(L.at(-1).en.p / L[0].en.p), avg: f1(L.reduce((a, s) => a + s.en.p, 0) / L.length), most: L.filter(s => enPct(s.en.g, ["coal"]) > 50).length }; });
  assert.equal(r.o.price[0], `Power costs ${r.x} times as much in ${r.hi} as in ${r.lo}.`); assert.ok(r.o.price[1].includes(r.avg + "¢/kWh"), r.o.price[1]);
  assert.ok(r.most < 2 || r.o.coal[0].startsWith(r.most + " states"), r.o.coal[0]);
  for (const k in r.o) assert.ok(/^[A-Z0-9].{20,}\.$/.test(r.o[k][0]) && /average state is at [\d.]+/.test(r.o[k][1]), k + ": " + r.o[k]);
  } finally { await b.close(); }
});

test("a governor and a President who file a ready-made bill are shown that bill, not offered it again", { skip: !pw }, async () => {
  const L = require("../tools/qa/screens/lib");
  for (const [role, page, sub, title] of [["governor", "Justice", "JSUB='st'", "Second Chances Act"], ["president", "Energy", "ENSUB='st'", "Clean Energy Standard Act"]]) {
    const s = await L.boot(1280, 720), p = s.p;
    try {
      await L.career(p, role); await L.adv(p, 1);
      const f = await p.evaluate(([page, title]) => { const T = page === "Justice" ? jTpl(G.S[G.home]) : enTpl(G.S[G.home]), i = T.findIndex(t => t[1] === title); G.mm = []; window.confirm = () => true; page === "Justice" ? jDraft(i) : eDraft(i); return { off: G.off, n: G.bills.filter(b => b.req).length, ch: introOpts()[0] }; }, [page, title]);
      const filed = await p.evaluate(([title, ch]) => { an(); intro(); const b = G.bills.find(b => b.req && String(b.t).replace(/^\[Federal\] /, "").startsWith(title)); return b && { id: b.id, sp: b.sp.id, ch: b.ch }; }, [title, f.ch]);
      assert.ok(filed && filed.sp !== 0, role + " filed through a sponsor: " + JSON.stringify([f, filed]));
      assert.equal(await p.evaluate(t => (tplDone(t) || {}).run && tplDone(t).run.id, title), filed.id, role);
      await p.evaluate(async ([page, sub]) => { loadText(saveText()); G.mm = []; tab = page; render(); (0, eval)(page === "Justice" ? sub : "ENSUB='law'"); render(); await new Promise(r => setTimeout(r, 400)); }, [page, sub]);
      const open = p.locator(page === "Justice" ? ".jbill button" : ".energy-policy-card button", { hasText: "Open your bill" }).first(); await open.click();
      assert.deepEqual(await p.evaluate(() => [tab, CHV, G.foc]), ["Legislature", filed.ch, filed.id], role);
      assert.equal(await p.evaluate(() => G.bills.filter(b => b.req).length), f.n + 1, "one bill");
      if (role === "president") assert.match(await p.evaluate(() => { const S = Object.values(G.S), o = S.map(s => s.u); S.forEach(s => s.u = 40); const t = cpNationUSay(); S.forEach((s, i) => s.u = o[i]); return t || "in all 50 states"; }), /in all 50 states/);
      assert.deepEqual(s.errs, []);
    } finally { await s.close(); }
  }
});
