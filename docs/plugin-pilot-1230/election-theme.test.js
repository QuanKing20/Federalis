"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
const { chromium } = require("playwright");
const { start } = require("../../desktop-preview/tools/runtime-profile/launch.cjs");

test("Election Desk theme plays only by request, survives batches, retries failures and yields to Chamber on exit", {timeout: 90000}, async t => {
  const game = start(path.resolve(__dirname, "../../desktop-preview"), { testPort: 30661, desktop: true });
  await game.listen();
  t.after(() => game.server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const p = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  p.setDefaultTimeout(12000);
  const errors = [], requests = [], types = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("request", r => { if (r.url().endsWith(".wav")) requests.push(r.url()); });
  p.on("response", r => { if (r.ok() && r.url().endsWith(".wav")) types.push(r.headers()["content-type"]); });
  await p.goto(game.origin);
  await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined");
  await p.evaluate(() => {
    window.themes = [];
    const play = Audio.prototype.play;
    Audio.prototype.play = function() {
      if (this.src.endsWith(".wav")) themes.push(this);
      else if (this.src.endsWith(".ogg")) window.room = this;
      return play.call(this);
    };
    MN.on = 0; startFresh();
    newGame({st:"OH",pt:"D",sd:5,nm:"Dana Whitfield",start:"office",age:40,se:"comp",ix:-40,bg:"teacher",pri:["edu","hlt"]});
    G.intro = 0; G.run = "seat"; ST.amb = 1; tab = "Legislature"; render();
  });
  await p.waitForFunction(() => window.room && !room.paused);
  await p.evaluate(() => {
    for (let i=0; i<12 && !(G.en && !G.en.seen && G.en.fr?.length); i++) { G.inbox=[]; tick(1); }
    G.mm=[]; tab="Legislature"; render();
  });
  const play = p.getByRole("button",{name:"Play theme",exact:true});
  const stop = p.getByRole("button",{name:"Stop theme",exact:true});
  const playing = () => p.waitForFunction(() => !themes.at(-1).paused && themes.at(-1).currentTime>0);
  await play.waitFor();
  assert.ok(await p.evaluate(() => room.paused));
  assert.deepEqual(requests,[]);
  await play.press("Enter"); await playing();
  assert.ok(types.length && types.every(type => type==="audio/wav"));
  await p.locator("#election-step").click();
  await stop.waitFor();
  assert.equal(await p.evaluate(() => themes.length),1);
  await stop.press("Space");
  assert.ok(await p.evaluate(() => themes[0].paused));
  if (process.env.PILOT_SHOTS) await p.screenshot({path:path.join(process.env.PILOT_SHOTS,"election-desk.png")});
  await p.locator("#election-skip").click();
  await p.setViewportSize({width:390,height:844});
  assert.ok(await play.evaluate(el => el.getBoundingClientRect().right<=innerWidth));
  assert.ok(await p.locator("#broadcast-winner").evaluate(el => {
    const node = el.firstChild, start = node.textContent.indexOf("Whitfield");
    if (start < 0) return false;
    const range = document.createRange();
    range.setStart(node,start);
    range.setEnd(node,start+"Whitfield".length);
    return range.getClientRects().length === 1;
  }), "the winner's surname fits on one line at 390px");
  if (process.env.PILOT_SHOTS) await p.screenshot({path:path.join(process.env.PILOT_SHOTS,"election-desk-narrow.png")});
  await p.route("**/election-desk.wav", route => route.fulfill({status:404,body:""}));
  await play.click();
  const retry=p.getByRole("button",{name:"Retry theme",exact:true});
  await retry.waitFor();
  await p.unrouteAll();
  await retry.click(); await playing();
  await p.waitForFunction(() => themes.at(-1).ended);
  await play.click(); await playing();
  await p.evaluate(() => {
    Object.defineProperty(document,"hidden",{value:true,configurable:true});
    document.dispatchEvent(new Event("visibilitychange"));
  });
  assert.ok(await p.evaluate(() => themes.at(-1).paused && room.paused));
  await p.evaluate(() => {delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});
  await play.click(); await playing();
  await p.locator('.night button[onclick="enClose()"]').click();
  await p.waitForFunction(() => themes.at(-1).paused && room.paused);
  await p.setViewportSize({width:1440,height:900});
  await p.getByRole("button",{name:"Chamber",exact:true}).click();
  await p.waitForFunction(() => !room.paused);
  assert.deepEqual(errors,[]);
  t.diagnostic(JSON.stringify(game.receipt));
});
