"use strict";
// History shows only figures that fit the office held and fills both columns; the signing sheet says what doing nothing really does; the election-night frame holds its result.
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const start = require("../desktop-preview/tools/runtime-profile/launch.cjs").start;
test("launcher: an executive's record, the undecided bill and the election-night frame", { skip: chromium ? false : "playwright is not installed", timeout: 240000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30898, desktop: true }); await game.listen();
  const browser = await chromium.launch();
  try {
    const p = await (await browser.newContext({ viewport: { width: 1706, height: 919 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(600);
    const begin = off => p.evaluate(off => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 11, ix: -40, se: "up", nm: "Nora Whitlock", age: 50, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; G.mm = []; if (off) { setExec(off === 1 ? "gov" : "pres", G.me, "defeated"); G.me.tm = 1; G.off = off; syncSeat(); exStale(); } }, off);
    const history = async () => { await p.evaluate(() => { G.en = null; QREP = null; G.mm = []; tab = "History"; render(); }); await p.waitForTimeout(500); return p.evaluate(() => { const q = s => document.querySelector("#main-content " + s), l = q(".ch70-left"), r = q(".ch70-side"); return { t: q("").innerText, l: l && l.getBoundingClientRect().height, r: r && r.getBoundingClientRect().height }; }).catch(() => p.evaluate(() => { const m = document.querySelector("#main-content"), l = m.querySelector(".ch70-left"), r = m.querySelector(".ch70-side"); return { t: m.innerText, l: l && l.getBoundingClientRect().height, r: r && r.getBoundingClientRect().height }; })); };
    // the first page of a governor's record speaks of a governor's work
    await begin(1); let h = await history(); assert.match(h.t, /Bills decided/); assert.match(h.t, /Open Executive/); assert.doesNotMatch(h.t, /Key votes/);
    for (const [off, name] of [[1, "governor"], [2, "President"]]) {
      await begin(off); await p.evaluate(() => { execRec({ t: "Clean Water Act" }, "s"); execRec({ t: "Toll Road Act" }, "v"); });
      h = await history();
      assert.match(h.t, /1\s*bills signed into law/, name); assert.match(h.t, /1\s*vetoes/, name); assert.match(h.t, /requests now law/, name);
      assert.doesNotMatch(h.t, /roll calls\n|attendance|with your party|laws enacted/i, name + " sees no legislator's figures");
      assert.ok(h.r > 200, name + ": the second column is used " + JSON.stringify([h.l, h.r]));
    }
    // a former legislator keeps those figures as governor
    await p.evaluate(() => { G.off = 1; G.me.vs = [2, 3, 0, 0]; }); h = await history(); assert.match(h.t, /5\s*roll calls/); assert.match(h.t, /attendance/);
    // a legislator sees them as before
    await begin(0); await p.evaluate(() => { for (let i = 0; i < 4; i++) { tick(1); if (G.en) G.en.seen = 1; } G.me.vs = [1, 0, 0, 0]; }); h = await history(); assert.match(h.t, /laws enacted/i); assert.match(h.t, /attendance/i); assert.doesNotMatch(h.t, /bills signed into law/);
    // the sheet repeats the rule the game applies to an undecided bill, whichever is in force
    await begin(1);
    const u = await p.evaluate(() => { const b = G.bills.find(x => x.lvl !== "F") || G.bills[0]; const had = typeof unsgLine === "function"; const d = document.createElement("div"); b.fin = b.fin || b.p; d.innerHTML = signH(b); return { got: d.querySelector(".sgn-u").textContent, want: had ? unsgLine(b) : "With no choice, it is decided on your record when the quarter ends." }; });
    assert.equal(u.got, u.want);
    // election night, in a low window too
    await begin(0); assert.ok(await p.evaluate(() => { for (let i = 0; i < 9 && !G.en; i++) { tick(1); G.mm = []; } QREP = null; render(); return !!G.en; }), "an election night was reached");
    for (let i = 0; i < 20 && !(await p.locator("#broadcast-winner").count()); i++) { await p.evaluate(() => { const b = [...document.querySelectorAll(".night button")].find(b => b.offsetParent && !b.disabled && /next report/i.test(b.textContent)); if (b) b.click(); }); await p.waitForTimeout(300); }
    assert.equal(await p.locator("#broadcast-winner").count(), 1, "the final result is shown");
    for (const [width, height] of [[1706, 919], [1038, 993], [778, 745]]) { await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const o = document.querySelector(".nva-desk").getBoundingClientRect(), i = document.querySelector(".nva-result").getBoundingClientRect(), n = document.querySelector(".night"); n.scrollTop = 0; const top = document.querySelector(".nva-desk").getBoundingClientRect().top; return { gap: o.bottom - i.bottom, top }; });
      assert.ok(r.gap >= 8, `${width}×${height}: the result ends inside its frame ${JSON.stringify(r)}`); assert.ok(r.top >= 0, "the top can be reached " + r.top); }
    assert.deepEqual(faults, []);
  } finally { await browser.close(); await new Promise(r => game.server.close(r)); }
});
