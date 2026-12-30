// The quarter report leads with the player's own bills and elections, says nothing twice, and keeps its buttons on screen (2560x1440 at 150% scaling is 1706x919; a small window at 150% is 960x600).
const { test: nodeTest } = require("node:test"); const assert = require("node:assert/strict"), path = require("path");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { chromium = null; }
nodeTest("launcher: the quarter report leads with your own bill and your own election", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30880, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1706, height: 919 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    // the career is prepared by script; its news is written with the game's own log, milestone and campaign entries
    await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Walter Haas", age: 45, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; tab = "Draft"; render(); });
    await p.locator("#tx").fill("Grant $10 million to schools over 3 years."); await p.locator("#main-content button", { hasText: /^\s*Analyze bill/ }).first().click(); await p.waitForTimeout(300); await p.locator("#dbtn").click(); await p.waitForTimeout(300); await p.locator(".dfconf button.big").click(); await p.waitForTimeout(500);
    const seen = await p.evaluate(() => {
      const b = G.bills.find(b => b.sp.id === 0); /* three quarters: after four this bill can already be law */ for (let i = 0; i < 3; i++) { tick(); if (G.en) G.en.seen = 1; } G.mm = []; if (!G.bills.includes(b)) throw Error("the bill did not last");
      G.camp.log.unshift({ q: G.n.q, t: "Canvassed urban voters. Coverage reached 60%." }); G.camp.log.unshift({ q: G.n.q, t: "Canvassed urban voters. Coverage reached 80%." }); G.camp.log.unshift({ q: G.n.q, t: "you file for legislative seat" });
      const s0 = qrSnap(); tick(); if (G.en) G.en.seen = 1; G.mm = [];
      log(b, b.ch, "calendar", "Taken off the floor schedule: No momentum."); G.dig.unshift({ q: dt(), t: "Federal law enacted: Property Tax Relief Act" }); milestone("wonseat2099", "Won the state legislative race"); digest("Won the state legislative race");
      const hl = []; for (const e of G.dig) { if (e === s0.dg) break; hl.push(e.t); }
      QREP = qrBuild(s0, 1, 7, hl, "x"); const first = QREP; render(); const again = qrBuild(qrSnap(), 1, 7, [], "x");
      return { bid: b.id, own: first.own, camp: first.camp, also: first.also, again: again.camp, ev: first.ev.length };
    });
    assert.equal(seen.own[0].k, "win"); assert.match(seen.own[0].t, /^You won the state legislative race$/); const bill = seen.own.find(o => o.bid === seen.bid); assert.ok(bill, "the player's bill leads the report"); assert.match(bill.x, /Taken off the floor schedule/);
    assert.ok(!seen.also.some(t => /Taken off the floor|Won the state legislative/.test(t)), "and is not told again below: " + seen.also.join(" | ")); assert.ok(seen.also.some(t => /Property Tax Relief/.test(t)), "other news is still there");
    assert.equal((seen.camp.match(/Canvassed/g) || []).length, 1, seen.camp); assert.match(seen.camp, /80%/); assert.ok(!/\.\./.test(seen.camp) && !/for legislative seat/.test(seen.camp), seen.camp); assert.ok(!/Canvassed|file for/.test(seen.again), "the next report does not repeat it: " + seen.again);
    for (const [w, h] of [[1706, 919], [960, 600]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
      const v = await p.evaluate(() => { const k = document.querySelector("#qr-ok").getBoundingClientRect(), f = document.querySelector(".qr-ev li"), o = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2); return { bottom: k.bottom, h: innerHeight, on: !!o && !!o.closest("#qr-ok"), own: f.classList.contains("qr-own"), wide: [...document.querySelectorAll(".qr-ev li *")].filter(e => e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && getComputedStyle(e).display !== "inline" && !e.closest(".qr-face,svg")).length }; });
      assert.ok(v.on && v.bottom <= v.h, `${w}: Continue is on screen ${JSON.stringify(v)}`); assert.ok(v.own, "your own news is first"); assert.equal(v.wide, 0);
    }
    // together with what came of the player's choices: own news still leads, a bill of one's own is told once, and Continue stays on screen
    const both = await p.evaluate(() => { const keep = chxCame, b = G.bills.find(b => b.sp.id === 0), s0 = qrSnap(); s0.dg = {}; s0.q--; G.dig.unshift({ q: dt(), t: b.t + ": Read a second time." }); chxCame = () => [{ w: 5, ask: "You voted Yea", on: b.t, now: "It passed.", id: null }, { w: 4, ask: "Q1 2028, you chose: Wait", on: "Harbor Farms shops a plant", now: "It went to Nevada.", id: null }]; const r = qrBuild(s0, 1, 7, [], "x"); chxCame = keep; const old = QREP; QREP = r; render(); const k = document.querySelector("#qr-ok").getBoundingClientRect(), o = { came: r.came.map(c => c.on), heads: [...document.querySelectorAll(".qr h3")].map(e => e.textContent).filter(t => /What/.test(t)), first: document.querySelector(".qr-ev li").classList.contains("qr-own"), n: document.querySelectorAll(".qr-own").length === r.own.length, on: k.bottom <= innerHeight, title: b.t }; QREP = old; render(); return o; });
    assert.deepEqual(both.came, ["Harbor Farms shops a plant"], "the player's own bill is told once"); assert.deepEqual(both.heads.slice(0, 2), ["What mattered", "What came of your choices"]); assert.ok(both.first && both.n && both.on, JSON.stringify(both));
    await p.locator(".qr-bill").first().click(); await p.waitForTimeout(900);
    const at = await p.evaluate(() => ({ tab, foc: G.foc, open: !!document.querySelector(".lgx-bill-card.focused .cmp") || (b => b.ch !== pch() && CHV === b.ch && document.querySelector("#main-content").innerText.includes("Your bills before the") && document.querySelector("#main-content").innerText.includes(b.t))(G.bills.find(b => b.id === G.foc)) /* passed and now in the other chamber: its card there */, qr: !!document.querySelector(".qr") })); assert.deepEqual(at, { tab: "Legislature", foc: seen.bid, open: true, qr: false });
    assert.deepEqual(faults, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
