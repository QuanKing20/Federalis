"use strict";
// Courts: a judge's picture starts at its own top edge, so no hair is cut off, and "Chief Justice" stays off the face and the name.
const test = require("node:test"), assert = require("node:assert/strict");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
test("launcher: every judge shows a whole head, and the Chief Justice label covers neither face nor name", { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, async () => {
  const L = require("../tools/qa/screens/lib.js");
  for (const [w, h] of [[1706, 919], [1280, 720], [1138, 613], [778, 745]]) {
    const s = await L.boot(w, h, { deviceScaleFactor: 1 }), { p } = s;
    try {
      for (const who of ["statesen", "president"]) {
        await L.career(p, who); await p.evaluate(() => { tab = "Courts"; render(); scrollTo(0, 0); }); await L.settle(p, 300);
        const r = await p.evaluate(() => [...document.querySelectorAll(".bench .jus:not(.vac)")].map(j => {
          const i = j.querySelector("img.pf"), box = i.closest(".pf:not(img)") || i.parentElement, c = j.querySelector(".jus-chief"), a = i.getBoundingClientRect(), b = box.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(j.querySelector("h4 button"));
          return { top: getComputedStyle(i).objectPosition, cut: a.top < b.top - 1, shown: b.height / (b.width * 1.25), chief: c && { at: (c.getBoundingClientRect().top - a.top) / a.height, over: c.getBoundingClientRect().bottom - g.getClientRects()[0].top, wide: c.getBoundingClientRect().width <= j.getBoundingClientRect().width } };
        }));
        const at = w + " " + who; assert.ok(r.length >= 5, at); assert.equal(r.filter(x => x.chief).length, 1, at);
        for (const x of r) { assert.match(x.top, /^50% 0(px|%)$/, at); assert.equal(x.cut, false, at); assert.ok(x.shown > .78, at + ": the chin shows too, " + x.shown); }
        const c = r.find(x => x.chief).chief; assert.ok(c.at > .9 && c.over < 3 && c.wide, at + " " + JSON.stringify(c));
      }
      assert.equal(s.errs.length, 0);
    } finally { await s.close(); }
  }
});
