// A meeting opened from anywhere on the Chamber page comes into view, the reply stays on screen, and ticking a witness does not move the page. Sizes: 2560x1440 at 150% scaling (1706x919), and a small window at 150%.
const { test: nodeTest } = require("node:test"); const assert = require("node:assert/strict"), path = require("path");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { chromium = null; }
nodeTest("launcher: a meeting opens in view, its reply stays in view, and ticking a box keeps the page still", { skip: chromium ? false : "playwright is not installed", timeout: 120000 }, async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30878, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1706, height: 919 } })).newPage(), faults = []; p.on("pageerror", e => faults.push(e.message));
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined", null, { timeout: 30000 }); await p.waitForTimeout(600);
    const see = () => p.evaluate(() => { const q = s => { const e = document.querySelector("#main-content " + s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; }, y = document.querySelector("header.top").getBoundingClientRect().bottom, z = document.querySelector("#bar").getBoundingClientRect().top, B = [...document.querySelectorAll("#main-content .meeting-transcript > *")].pop(); return { top: Math.round(y), foot: Math.round(z), head: q(".meeting-heading"), said: B && Math.round(B.getBoundingClientRect().top), reply: q(".meeting-response button"), end: q(".meeting-response"), y: document.querySelector(".main").scrollTop, now: document.activeElement.getAttribute("onclick") || document.activeElement.id }; });
    for (const [w, h] of [[1706, 919], [960, 600], [778, 745]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(() => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd: 7, ix: 0, se: "comp", nm: "Walter Haas", age: 45, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0; PRO = null; tab = "Draft"; $("tx") || render(); render(); });
      await p.locator("#tx").fill("Grant $10 million to schools over 3 years."); await p.locator("#main-content button", { hasText: /^\s*Analyze bill/ }).first().click(); await p.waitForTimeout(300);
      await p.locator("#dbtn").click(); await p.waitForTimeout(300); await p.locator(".dfconf button.big").click(); await p.waitForTimeout(600);
      if (await p.locator("#main-content button", { hasText: "Work on this bill" }).count()) { await p.locator("#main-content button", { hasText: "Work on this bill" }).first().click(); await p.waitForTimeout(800); }
      // the bill being worked on has the width of the page and comes before the seating plan; every person to talk to has a face; nothing sticks out of its card
      const work = await p.evaluate(() => { const v = document.querySelector("#main-content"), c = v.querySelector(".lgx-bill-card.focused"), r = c.getBoundingClientRect(), P = [...c.querySelectorAll(".cmp-p")]; return { share: r.width / v.getBoundingClientRect().width, first: r.top < v.querySelector(".lgx-seating").getBoundingClientRect().top, cols: new Set([...c.querySelectorAll(".cmp-col")].map(e => Math.round(e.getBoundingClientRect().left))).size, people: P.length, faces: P.filter(e => e.firstElementChild && !/^(SPAN|BUTTON)$/.test(e.firstElementChild.tagName) || e.querySelector("svg,img")).length, out: [...c.querySelectorAll(".cmp button,.cmp small,.cmp b")].filter(e => { const x = e.getBoundingClientRect(); return x.width && (x.right > r.right || x.left < r.left); }).length, bare: [...c.querySelectorAll(".pk")].filter(e => !e.nextElementSibling || e.nextElementSibling.classList.contains("pk")).length }; });
      assert.ok(work.share > .8 && work.first && work.cols === (w > 1500 ? 3 : w > 900 ? 2 : 1), `${w}: ${JSON.stringify(work)}`); assert.ok(work.people > 5 && work.faces === work.people, `${w}: faces ${JSON.stringify(work)}`); assert.equal(work.out, 0); assert.equal(work.bare, 0, "no heading stands over nothing");
      // through the member's file: the longer way in, which used to jump back to the name that was pressed
      await p.locator("#main-content .bc button[onclick^='openPro(']").first().click(); await p.waitForTimeout(900);
      await p.locator(".drawer button", { hasText: "Talk about" }).first().click(); await p.waitForTimeout(1100);
      let s = await see(); assert.ok(s.head && s.head[0] >= s.top - 2 && s.head[0] < s.top + 60, `${w}: the meeting is at the top of the view ${JSON.stringify(s)}`); assert.match(s.now, /cvAct/, "keyboard focus is in the meeting");
      // In a small window the portrait filled the whole view and the answers were below it.
      const face = await p.evaluate(() => { const r = document.querySelector("#main-content .meeting-portrait").getBoundingClientRect(); return { w: r.width, h: r.height, share: r.height / innerHeight }; });
      assert.ok(face.share < .5 && face.w > 120, `${w}: the portrait leaves room for the talk ${JSON.stringify(face)}`); assert.ok(s.reply && s.reply[1] <= s.foot + 1, `${w}: the first answer is on screen without scrolling ${JSON.stringify(s)}`);
      await p.locator(".meeting-response button").first().click(); await p.waitForTimeout(1100);
      s = await see(); assert.ok(s.said >= s.top && s.said < s.foot, `${w}: the last thing said is on screen ${JSON.stringify(s)}`); assert.ok(s.end[1] <= s.foot + 1, `${w}: so are the choices ${JSON.stringify(s)}`);
      await p.locator(".meeting-heading button").click(); await p.waitForTimeout(1100);
      const card = await p.evaluate(() => { const r = document.querySelector("#main-content .bc").getBoundingClientRect(); return [Math.round(r.top), innerHeight]; }); assert.ok(card[0] > -40 && card[0] < card[1] * .7, `${w}: ending the meeting goes back to the bill ${card}`);
      // the shorter way in: the Talk button beside a name
      await p.locator("#main-content .bc button", { hasText: /^Talk$/ }).last().click(); await p.waitForTimeout(1100); s = await see(); assert.ok(s.head && s.head[0] >= s.top - 2 && s.head[0] < s.top + 60, `${w}: from the Talk button ${JSON.stringify(s)}`);
      await p.locator(".meeting-heading button").click(); await p.waitForTimeout(900);
      // witnesses: the hearing date is set here so that the boxes show
      await p.evaluate(() => { const b = G.bills.find(b => b.sp.id === 0); b.hd = G.n.q + 1; b.hn = 0; render(); }); await p.waitForTimeout(700);
      const n = await p.locator(".wt input").count(); assert.ok(n >= 3, "there are witnesses to choose");
      for (let i = 0; i < 3; i++) { const box = p.locator(".wt input").nth(i); await box.evaluate(e => e.scrollIntoView({ block: "center", behavior: "instant" })); await p.waitForTimeout(400); const at = () => box.evaluate(e => Math.round(e.getBoundingClientRect().top)), a = await at(); await box.click(); await p.waitForTimeout(900); const b = await at(); assert.ok(Math.abs(b - a) < 12, `${w}: box ${i + 1} jumped from ${a} to ${b}`); assert.ok(await box.isChecked()); }
    }
    assert.deepEqual(faults, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
