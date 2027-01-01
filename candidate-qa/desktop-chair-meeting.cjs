"use strict";
const assert = require("node:assert/strict");
const H = require("./ch151-save-helpers.cjs");

async function chairMeeting() {
  const profile = await H.freshCtx("ohio-meeting");
  try {
    const page = profile.ctx.pages()[0] || (await profile.ctx.newPage());
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(H.ORIGIN);
    await H.ready(page);
    await H.startCareer(page, { ...H.CFG, sd: 45123, age: 37 });
    const press = (name) =>
      page.getByRole("button", { name }).first().click({ timeout: 5000 });
    await page.locator("nav .nv").filter({ hasText: "Draft" }).click();
    await page.fill(
      "#tx",
      "Raise the minimum wage by $1. Spend $40 million on education.",
    );
    await press(/Analyze bill/);
    await press(/Review for introduction/);
    await press(/File this bill/);
    await press(/Run the campaign/);
    await press(/^Talk to Jensen/);
    const room = page.locator("#bill-meeting");
    await room.waitFor({ timeout: 5000 });
    assert.equal(
      await room.evaluate(
        (el) => el.matches(":modal") && el.contains(document.activeElement),
      ),
      true,
    );
    for (const [width, height] of [
      [1280, 720],
      [640, 360],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await H.settle(page);
      const rect = await room
        .getByRole("button", { name: /Counteroffer/ })
        .boundingBox();
      assert.ok(
        rect &&
          rect.x >= 0 &&
          rect.x + rect.width <= width &&
          rect.width >= 140 &&
          rect.y >= 0 &&
          rect.y + rect.height <= height,
      );
      assert.ok(
        await room.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
    }
    await press(/Counteroffer/);
    assert.match(await room.innerText(), /Falls short of a commitment/);
    await press(/^Offer$/);
    assert.match(await room.innerText(), /still falls short/);
    await page.keyboard.press("Escape");
    await H.settle(page);
    await page.waitForFunction(
      () => {
        const el = document.activeElement;
        const rect = el.getBoundingClientRect();
        return (
          !G.cv &&
          el.textContent.trim() === "Talk to Jensen" &&
          rect.top >= 0 &&
          rect.bottom <= innerHeight
        );
      },
      null,
      { timeout: 4000 },
    );
    assert.equal(await room.count(), 0);
    assert.deepEqual(errors, []);
  } finally {
    try {
      await profile.ctx.close();
    } finally {
      await H.removeTestProfile(profile.dir);
    }
  }
}

H.runSuite({
  schema: "federalis.chair-meeting/1",
  scenarios: { chairMeeting },
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
