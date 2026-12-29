"use strict";
// Desktop roster lifecycle and typography parity: actual Chromium via the packaged launcher.
// Run against both revisions; the old revision is expected to fail the teardown assertion.
const H = require("./ch151-save-helpers.cjs"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { chromium } = require("playwright");
const root = path.resolve(process.argv[2] || "desktop-preview"),
  out = process.argv[3];
const app = require(path.join(root, "tools/runtime-profile/launch.cjs")).start(
  root,
  { desktop: true, testPort: 49544 },
);
async function run() {
  let b;
  try {
    await app.listen();
    b = await chromium.launch({
      executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
      args: ["--js-flags=--expose-gc"],
    });
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => {
      const Original = window.IntersectionObserver;
      window.rosterIO = [];
      window.IntersectionObserver = class extends Original {
        constructor(cb, opts) {
          super(cb, opts);
          this.record =
            opts?.rootMargin === "224px 0px"
              ? { observe: 0, unobserve: 0, disconnect: 0 }
              : null;
          if (this.record) rosterIO.push(this.record);
        }
        observe(target) {
          if (this.record) this.record.observe++;
          return super.observe(target);
        }
        unobserve(target) {
          if (this.record) this.record.unobserve++;
          return super.unobserve(target);
        }
        disconnect() {
          if (this.record) this.record.disconnect++;
          return super.disconnect();
        }
      };
    });
    const p = await ctx.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto(app.origin + "/");
    await H.ready(p);
    await p.evaluate((c) => {
      newGame(c);
      G.intro = 0;
      MN.on = 0;
      tab = "People";
      PCH = "USH";
      PRO = null;
      render();
    }, H.CFG);
    await p.waitForFunction(
      () => document.querySelectorAll(".r80-row").length === 435,
    );
    await H.settle(p);
    await p.waitForTimeout(200);
    const start = await p.evaluate(() => ({
      save: saveText(),
      rng: R,
      rows: [...document.querySelectorAll(".r80-row")].map(
        (r) => r.dataset.r80Row,
      ),
      io: rosterIO.map((x) => ({ ...x })),
      pending: document.querySelectorAll("[data-r80-lazy]").length,
    }));
    assert.equal(start.rows.length, 435);
    assert.equal(new Set(start.rows).size, 435);
    assert.ok(start.pending > 0);
    assert.ok(start.io.at(-1).observe > 0);
    const test = await p.evaluate(async () => {
      const frame = () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
      const c = document.createElement("section");
      c.id = "editorial-regression";
      const span = document.createElement("span");
      span.style.cssText = "font:11px Georgia";
      span.append(
        document.createTextNode("has not dealt with you"),
        document.createTextNode("No case pending."),
      );
      c.append(span);
      c.insertAdjacentHTML(
        "beforeend",
        "<span style='font:11px Arial'>Ordinary text</span><div aria-hidden='true'><span style='font:11px Arial'>Untouched hidden text</span></div><svg><text>Untouched SVG text</text></svg><details><summary>Reveal</summary><span style='font:11px Arial'>Closed text</span></details>",
      );
      document.querySelector("main.view").append(c);
      await frame();
      await frame();
      const closed = c.querySelector("details span");
      const before = closed.className;
      c.querySelector("details").open = true;
      await frame();
      await frame();
      const readings = {
        rewrites: [...span.childNodes].map((x) => x.nodeValue),
        style: span.className,
        plain: c.children[1].className,
        hidden: c.querySelector("[aria-hidden] span").className,
        svg: c.querySelector("svg text").getAttribute("class"),
        closed: before,
        revealed: closed.className,
      };
      c.remove();
      await frame();
      return readings;
    });
    assert.deepEqual(test.rewrites, [
      "No prior interaction",
      "No cases pending.",
    ]);
    assert.ok(
      test.style.includes("ch79-readable") && test.style.includes("ch79-serif"),
    );
    assert.ok(test.plain.includes("ch79-sans"));
    assert.equal(test.hidden, "");
    assert.equal(test.svg, null);
    assert.equal(test.closed, "");
    assert.ok(test.revealed.includes("ch79-readable"));
    // Force a genuine roster replacement via the existing nav, then verify that
    // the detached lazy observer is disconnected, and does not own future views.
    const depart = await p.evaluate(() => {
      window.deskWeak = new WeakRef(document.querySelector(".r80-ws"));
      window.rowWeak = new WeakRef(document.querySelector("[data-r80-lazy]"));
      return rosterIO.length - 1;
    });
    await p.locator('nav .nv[aria-label="Office"]').click();
    await H.settle(p);
    await p.waitForTimeout(200);
    const cdp = await ctx.newCDPSession(p);
    for (let i = 0; i < 3; i++) {
      await cdp.send("HeapProfiler.collectGarbage");
      await p.waitForTimeout(30);
    }
    const exit = await p.evaluate(
      (i) => ({
        record: { ...rosterIO[i] },
        deskCollected: !deskWeak.deref(),
        rowCollected: !rowWeak.deref(),
        screen: document.querySelector("main.view").dataset.screen,
      }),
      depart,
    );
    await p.locator('nav .nv[aria-label="People"]').click();
    await p.waitForFunction(
      () => document.querySelectorAll(".r80-row").length === 435,
    );
    await H.settle(p);
    const again = await p.evaluate(() => ({
      rows: [...document.querySelectorAll(".r80-row")].map(
        (x) => x.dataset.r80Row,
      ),
      save: saveText(),
      rng: R,
      io: rosterIO.map((x) => ({ ...x })),
    }));
    assert.deepEqual(again.rows, start.rows);
    assert.equal(again.save, start.save);
    assert.equal(again.rng, start.rng);
    assert.deepEqual(errors, []);
    const result = {
      start: { ...start, save: undefined, rows: start.rows.length },
      test,
      exit,
      again: { rows: again.rows.length, io: again.io },
      saveRngParity: true,
      errors,
    };
    if (out) fs.writeFileSync(out, JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
    assert.ok(
      exit.record.disconnect > 0,
      "detached roster observer was never disconnected",
    );
  } finally {
    app.server.close();
    app.server.closeAllConnections();
    if (b) await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
