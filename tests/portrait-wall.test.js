"use strict";
// The casting wall (docs/research/portrait-wall.md): every painting reachable exactly once, look-alikes folded, neighbours different, and nothing about the game touched.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const { runtime, ROOT } = require("./lib/desktop-runtime.js");
const wiz = () => { const run = runtime(ROOT, "?pid75=1&ch102=1&ch57cat=1"); run("render=()=>{};startFresh();MN.on=1"); return run; };
const ids = run => JSON.parse(run('JSON.stringify(CW_LOOKS.map(r=>r.split(" ").map(x=>x.split(":")[0])))'));
nodeTest("the wall holds every painting in the library exactly once", () => {
  const run = wiz(), L = ids(run), all = JSON.parse(run("JSON.stringify(PFL.map(e=>e.i))"));
  assert.ok(all.length >= 269);
  assert.deepEqual(L.flat().sort(), all.slice().sort());
  assert.ok(L.length >= 100 && L.length <= 125, "about 111 looks: " + L.length);
  assert.ok(Math.max(...L.map(m => m.length)) <= 9, "a look never holds more faces than one row of thumbnails");
});
nodeTest("a look never mixes presentations, and every tag is a known one", () => {
  const run = wiz();
  assert.equal(run('CW_LOOKS.every(r=>new Set(r.split(" ").map(x=>pfIdx().get(x.split(":")[0]).g)).size===1)'), true);
  assert.equal(run("[...CW_TAG.values()].every(t=>/^[SMLCURB][lmd][krb]$/.test(t))"), true);
});
nodeTest("neighbours on the wall differ in presentation, hair or skin (one row of six, side by side)", () => {
  const run = wiz();
  const same = run('(()=>{const R=CW_LOOKS.map(r=>r.split(" ")[0].split(":")),k=x=>pfIdx().get(x[0]).g+x[1]+pfIdx().get(x[0]).gl;let n=0;for(let i=1;i<R.length;i++)if(k(R[i])===k(R[i-1]))n++;return n})()');
  assert.ok(same <= 3, same + " neighbouring pairs share every tag");
  const first = run('new Set(CW_LOOKS.slice(0,12).map(r=>r.split(" ")[0].split(":")).map(x=>pfIdx().get(x[0]).g+x[1])).size');
  assert.ok(first >= 10, "the first two rows show twelve clearly different people: " + first);
});
nodeTest("the common faces are spread over the whole wall, not piled up in the last rows", () => {
  const run = wiz();
  const kinds = JSON.parse(run('JSON.stringify(CW_LOOKS.map(r=>{const [i,t]=r.split(" ")[0].split(":");return t[1]==="l"&&t[2]==="k"&&t[0]!=="B"?(pfIdx().get(i).g===0?"W":"M"):"."}))'));
  for (const k of ["W", "M"]) {
    const share = kinds.filter(x => x === k).length / kinds.length * 18;
    for (let i = 0; i + 18 <= kinds.length; i++) {
      const n = kinds.slice(i, i + 18).filter(x => x === k).length;
      assert.ok(Math.abs(n - share) <= 3, `rows from tile ${i}: ${n} of 18 are ${k}, an even share is ${share.toFixed(1)}`);
    }
  }
});
nodeTest("filters: hair and skin combine with the others, a face that no longer matches is hidden, and clearing restores all", () => {
  const run = wiz(), all = run("cwLooks().length");
  run("pfHair('C');pfFilter('sk','d')");
  assert.equal(run('pfList().length>0&&pfList().every(e=>CW_TAG.get(e.i).startsWith("Cd"))'), true);
  assert.match(run("pfGridH()"), /\d+ of \d+ portraits, \d+ different looks?/);
  run("pfFilter('g',2);pfHair('U')"); assert.match(run("pfGridH()"), /No portrait matches all of those/);
  run("pfHair('nonsense')"); assert.equal(run("pffOf().h"), "", "only known hair filters are accepted");
  run("pfClear()"); assert.equal(run("cwLooks().length"), all); assert.equal(run("pfAny()"), false);
});
nodeTest("looking at another age changes only the picture, never the character", () => {
  const run = wiz(); run("ngPid(PFL[5].i);NG.nm='Dana'");
  const cfg = run("JSON.stringify(cfgOf())"), a = run("cwStage()"); run("cwAge(6)");
  assert.notEqual(run("cwStage()"), a); assert.match(run("cwStage()"), /Age 75\+/); assert.equal(run("JSON.stringify(cfgOf())"), cfg);
  assert.ok(run("cwStage()").includes(run("PFL[5].i+pfBand(75,PFL[5])")), "the big portrait is the age 75 painting of the same person");
});
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
nodeTest("launcher: choose from the wall by mouse and keyboard, swap to a similar face, look at old age, and the review leads back to each step", { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, async () => {
  const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30911, desktop: true }); await game.listen();
  const browser = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), errs = [];
    p.on("pageerror", e => errs.push(String(e))); p.on("response", r => { if (r.status() >= 400) errs.push(r.status() + " " + r.url()); });
    await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(800);
    await p.evaluate(() => startFresh());
    assert.equal(await p.isDisabled("#wnext"), true, "nothing is chosen for the player");
    await p.click(".cw-t >> nth=7"); assert.equal(await p.isDisabled("#wnext"), false);
    assert.equal(await p.isDisabled('[data-k="op-step1"]'), false, "the next step tab opens too");
    const top0 = await p.evaluate(() => { const s = document.querySelector("#stp"); s.scrollTop = 900; return s.scrollTop; });
    await p.evaluate(() => { const r = document.querySelector("#stp").getBoundingClientRect(); [...document.querySelectorAll(".cw-t")].find(b => { const q = b.getBoundingClientRect(); return q.top > r.top + 80 && q.bottom < r.bottom && b.querySelector(".cw-k"); }).click(); });
    assert.equal(await p.evaluate(() => document.querySelector("#stp").scrollTop), top0, "choosing does not move the wall");
    assert.equal(await p.locator(".cw-t.on").count(), 1);
    const one = await p.evaluate(() => NG.app.pid); await p.click('[data-k="cw-tab1"]'); await p.click(".cw-like button:not(.on)");
    const two = await p.evaluate(() => NG.app.pid); assert.notEqual(two, one); assert.equal(await p.getAttribute(".cw-t.on", "data-v"), two, "the wall shows the similar face that was taken");
    await p.click('[data-k="cw-tab0"]'); await p.click('[data-k="cw-age6"]'); assert.match(await p.innerText(".cw-stage"), /Age 75\+/);
    await p.focus(".cw-t.on"); const n0 = await p.evaluate(() => +document.activeElement.dataset.n); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowDown");
    const n1 = await p.evaluate(() => +document.activeElement.dataset.n); assert.ok(n1 > n0 + 3, "arrow keys move across and down"); await p.keyboard.press("Enter");
    assert.equal(await p.evaluate(() => +document.querySelector(".cw-t.on").dataset.n), n1);
    await p.click(".cw-pick"); assert.equal(await p.locator(".cw-t.on").count(), 1); const face = await p.evaluate(() => NG.app.pid);
    await p.click("#wnext"); await p.fill("#ng-nm", "Dana Whitfield"); await p.click("#wnext"); await p.click('[data-g="pa"][data-v="D"]'); for (let i = 0; i < 3; i++) await p.click("#wnext");
    assert.match(await p.innerText("#stp h2"), /Review your candidacy/);
    for (const [k, step] of [["start", 4], ["life", 3], ["bel", 2], ["plat", 3]]) { await p.click(`[data-k="rv-${k}"]`); assert.equal(await p.evaluate(() => MN.step), step); await p.click('[data-k="op-step5"]'); }
    await p.click("#wnext"); await p.waitForFunction(() => G && G.me); assert.equal(await p.evaluate(() => G.me.app.pid), face, "the career begins with the chosen face");
    assert.deepEqual(errs, []);
  } finally { await browser.close(); game.server.close(); if (game.server.closeAllConnections) game.server.closeAllConnections(); }
});
