"use strict";
// On an enlarged screen (150% on a 1440x900 window leaves 960x600) the lead story's headline filled the page and its first choice sat below the bottom bar. The bill desk's samples also have to sit in rows.
const nodeTest = require("node:test"), assert = require("node:assert/strict"), path = require("node:path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { }
const test = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 180000 }, f);
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
test("in a small window or on an enlarged screen the first choice of a waiting story shows whole above the bottom bar, and bill samples line up", async () => {
  const game = start(path.resolve(__dirname, "../desktop-preview"), { testPort: 30874, desktop: true }); await game.listen();
  const b = await chromium.launch({ args: ["--disable-gpu"] });
  try {
    let from = 5; // the career found at the first window size serves the others
    for (const [w, h] of [[960, 600], [1024, 640], [1152, 720], [1280, 720], [1440, 900]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto(game.origin + "/"); await p.waitForFunction(() => typeof newGame === "function" && typeof MN !== "undefined"); await p.waitForTimeout(500);
      const r = await p.evaluate(async from => {
        const wait = () => new Promise(r => setTimeout(r, 400)), first = () => document.querySelector(".ch67-card.decide .sty-go, .ch67-card.decide .dec .opts button");
        // The first seed whose career has a story waiting for an answer after six quarters.
        let found = 0; for (let sd = from; sd < 45; sd++) { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, ix: -40, se: "comp", nm: "Dana Whitfield", age: 36, bg: "teacher", pri: ["edu", "hlt"], start: "office" }); G.intro = 0;
        for (let i = 0; i < 6; i++) { if (G.en) enClose(); G.inbox = []; tick(1); } G.mm = [];
        tab = "Stories"; render(); scrollTo(0, 0); await new Promise(r => setTimeout(r, 120)); /* the answers are added just after the page draws */ if (first()) { found = sd; break; } } await wait();
        const c = first().getBoundingClientRect(), bar = [...document.querySelectorAll("button")].find(b => /Advance a quarter/.test(b.innerText)).getBoundingClientRect();
        tab = "Draft"; render(); await wait();
        return { found, bottom: c.bottom, bar: bar.top, wide: document.documentElement.scrollWidth <= innerWidth, tops: [...document.querySelectorAll(".dfx-tray button")].map(x => Math.round(x.getBoundingClientRect().top)) };
      }, from);
      from = r.found; assert.ok(r.found, "a career with a waiting story"); assert.ok(r.bottom <= r.bar, `${w}x${h}: first choice ends at ${r.bottom}, the bar starts at ${r.bar}`); assert.ok(r.wide, w + ": no sideways scrolling");
      assert.equal(r.tops.length, 10); for (let i = 0; i < 10; i += 2) assert.equal(r.tops[i], r.tops[i + 1], `${w}: samples ${i} and ${i + 1} share a row`);
      await p.close();
    }
  } finally { await b.close(); game.server.close(); }
});

test("answer on your desk opens the selected story before the first office visit of the quarter", async () => {
  const g = await require("./helpers/launcher.js").openLauncher(), b = await chromium.launch();
  try {
    for (const [width, height] of [[960, 600], [640, 360], [1280, 720]]) {
      const p = await b.newPage({ viewport: { width, height } });
      const errors = [];
      p.on("pageerror", e => errors.push(e.message));
      await p.goto(g.url);
      await p.waitForFunction(() => typeof newGame === "function" && SB.ready);
      await p.evaluate(async () => {
        // The first seed whose lead story offers two answers or more: any change to the simulation shifts what one seed plays out.
        for(let sd=5;sd<45;sd++){MN.on=0; startFresh();
        newGame({st:"OH",pt:"D",sd,ix:-40,se:"comp",nm:"Dana Whitfield",age:36,bg:"teacher",pri:["edu","hlt"],start:"office"});
        G.intro=0;
        for(let i=0;i<6;i++){if(G.en)enClose();G.inbox=[];tick(1)}
        G.mm=[];tab="Stories";render();await new Promise(r=>setTimeout(r,150));
        if(document.querySelectorAll(".ch67-card.decide .opts button[onclick^=sxDo]").length>=2)break}
      });
      await p.evaluate(() => document.fonts.ready);
      const go=p.locator(".ch67-card.decide .sty-go");
      const choices=await p.locator(".ch67-card.decide .opts button[onclick^=sxDo]").evaluateAll(B=>B.map(x=>x.getAttribute("onclick")));
      assert.ok(choices.length>=2, "the story has real alternatives");
      if(width>=960)assert.ok((await go.boundingBox()).y+(await go.boundingBox()).height<=(await p.locator(".cmd").first().boundingBox()).y);
      await go.focus();await p.keyboard.press("Enter");
      await p.waitForFunction(()=>document.activeElement?.matches(".dk-read .opts button"));
      const result=await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();
        return {tab,answer:e.getAttribute("onclick"),all:[...document.querySelectorAll(".dk-read .opts button[onclick^=sxDo]")].map(x=>x.getAttribute("onclick")),
          unobscured: e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) && r.top>=0 && r.bottom<=innerHeight};
      });
      assert.equal(result.tab,"Office");assert.deepEqual(result.all,choices);
      assert.ok(choices.includes(result.answer) && result.unobscured,JSON.stringify(result));assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await b.close();await g.close()}
});
