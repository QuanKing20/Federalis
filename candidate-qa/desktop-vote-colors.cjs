"use strict";
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
async function verify() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      pathToFileURL(
        path.resolve(process.argv[2] || "desktop-preview", "index.html"),
      ).href,
    );
    const votes = await page.evaluate(() => {
      window.__CIR_REFINE__ = false;
      startFresh();
      newGame({
        st: "OH",
        pt: "D",
        sd: 42,
        nm: "Tester",
        start: "office",
        age: 40,
      });
      MN.on = 0;
      G.intro = 0;
      const bill = G.bills.find((b) => b.ch === "SH");
      bill.st = "calendar";
      HM = "b" + bill.id;
      tab = "Legislature";
      const el = document.createElement("div");
      document.body.append(el);
      const rows = [];
      for (const mode of [1, 2, "B"]) {
        for (const [choice, key] of [
          [2, "present"],
          [1, "ok"],
          [0, "no"],
        ]) {
          G.act["v" + bill.id] = choice;
          const before = saveText(),
            rng = R;
          if (mode === "B") {
            el.innerHTML = LGX.render(mode);
          } else {
            ST.lg = mode;
            el.innerHTML = legView(1);
          }
          const swatch = el.querySelector(
            (mode === "B" ? ".lgx-sw." : ".lg-sw.") + key,
          );
          const seat = el.querySelector(".seat.me .seat-tile");
          rows.push({
            mode,
            key,
            legend: getComputedStyle(swatch).backgroundColor,
            seat: getComputedStyle(seat).fill,
            unchanged: before === saveText() && rng === R,
          });
        }
      }
      el.remove();
      return rows;
    });
    assert.equal(votes.length, 9);
    for (const item of votes) {
      assert.equal(item.legend, item.seat, JSON.stringify(item));
      assert(item.unchanged, JSON.stringify(item));
    }
    for (const width of [1440, 800]) {
      await page.setViewportSize({ width, height: 900 });
      const colors = await page.evaluate(() => {
        const host = document.createElement("div");
        host.innerHTML = stackBarH([
          [90, "#d6a84a", "Industry"],
          [10, "#33414d", "Other"],
        ]);
        document.body.append(host);
        const [large, small] = host.querySelectorAll(".gv-stack span");
        const result = [
          getComputedStyle(large.querySelector("em")).color,
          getComputedStyle(small, "::after").color,
        ];
        host.remove();
        return result;
      });
      assert.equal(colors[0], "rgb(15, 23, 32)");
      if (width === 800) assert.equal(colors[1], "rgb(242, 237, 224)");
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS nine vote and legend pairs, save and RNG parity, desktop and narrow chart labels",
    );
  } finally {
    await browser.close();
  }
}
verify().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
