// CH153: the presidential Experience term ignored which offices the player held and the national race never told the player
// about it. Governor and Senate years now count 1.6 times, and the Elections tab states the effect before filing.
const test = require("node:test"),
  assert = require("node:assert/strict"),
  path = require("path");
const { pathToFileURL } = require("node:url");
let pw = null;
try {
  pw = require("playwright");
} catch (e) {}
const ROOT = path.join(__dirname, "..");
async function platform(b, viewport = { width: 1280, height: 720 }) {
  const p = await b.newPage({ viewport });
  p.setDefaultTimeout(10000);
  await p.goto(
    pathToFileURL(path.join(ROOT, "desktop-preview/index.html")).href,
  );
  await p.locator('button[onclick="mnNew()"]').click();
  const fresh = p.locator('button[onclick="startFresh()"]');
  await p
    .locator('button[onclick="startFresh()"], #pfg, #ng-nm')
    .first()
    .waitFor({ state: "visible" });
  if (await fresh.isVisible()) {
    await fresh.click();
    await p.locator("#pfg, #ng-nm").first().waitFor({ state: "visible" });
  }
  if (await p.locator("#pfg").isVisible()) {
    await p.locator('#pfg button[data-g="pid"]').first().click();
    await p.locator("#wnext").click();
  }
  await p.locator("#ng-nm").fill("Dana Whitfield");
  await p.locator("#wnext").click();
  await p.click('[data-g="pa"][data-v="D"]');
  await p.click("#wnext");
  return p;
}
async function open(b) {
  const p = await platform(b);
  await p.click('[data-g="bg"][data-v="owner"]');
  await p.click("#wnext");
  await p.locator('[data-g="start"][data-v="office"]').click();
  await p.locator("#ng-st").selectOption("OH");
  await p.locator("#wnext").click();
  await p.locator("#ng-sd").fill("80");
  await p.locator("#wnext").click();
  await p.locator("#main-content").waitFor({ state: "visible" });
  return p;
}
test(
  "governor and Senate years count extra toward the Presidency, and the player is told",
  { skip: pw ? false : "playwright is not installed", timeout: 120000 },
  async () => {
    const b = await pw.chromium.launch();
    try {
      const p = await open(b);
      const r = await p.evaluate(() => {
        G.yrs = 8;
        G.off = 0;
        G.me.hy = { 0: 8 };
        const plain = expYrs();
        G.off = 1;
        G.me.hy = { 1: 8 };
        const gov = expYrs();
        G.me.hy = { 1: 4, 5: 4 };
        const mixed = expYrs();
        G.me.hy = null;
        G.off = 1;
        G.me.yrs = 3;
        const old = expYrs();
        G.yrs = 16;
        G.me.hy = { 1: 16 };
        const cap = expYrs();
        G.yrs = 1;
        G.me.hy = { 1: 1 };
        const one = expYrs();
        const line1 = expLine();
        G.yrs = 14;
        G.me.hy = { 1: 14 };
        const line14 = expLine();
        return { plain, gov, mixed, old, cap, one, line1, line14 };
      });
      assert.equal(r.plain, 8);
      assert.equal(+r.gov.toFixed(2), 12.8);
      assert.equal(+r.mixed.toFixed(2), 12.8);
      assert.equal(
        +r.old.toFixed(2),
        9.8,
        "a save without the record uses the current stint",
      );
      assert.ok(r.cap > 16 && r.one < 2, JSON.stringify(r));
      assert.match(
        r.line1,
        /Experience: after 1 year of public service, with years as governor or U\.S\. Senator counting extra \(1\.6 in all\), voters mark you down 3\.5 points/,
      );
      assert.match(
        r.line14,
        /with 14 years of public service.* voters no longer mark you down and it adds/,
      );
      // the Elections tab says it before the player files
      await p.evaluate(() => {
        G.me.age0 = 50;
        for (let i = 0; i < 12; i++) fund();
        G.cap = 9;
        cdAsk("pres");
        cdFile("pres");
        G.yrs = 0.5;
        G.me.hy = null;
        G.off = 0;
        tab = "Elections";
        render();
      });
      await p
        .waitForFunction(
          () => /Experience: after/.test(document.body.innerText),
          null,
          { timeout: 5000 },
        )
        .catch(() => {});
      const txt2 = await p.evaluate(() => document.body.innerText);
      const txt = txt2;
      assert.match(
        txt,
        /Experience: after 0 years of public service, voters mark you down 3\.9 points/,
        txt.slice(
          txt.indexOf("National race"),
          txt.indexOf("National race") + 600,
        ),
      );
    } finally {
      await b.close();
    }
  },
);
for (const [width, height] of [
  [1280, 720],
  [1440, 900],
]) {
  test(
    "platform and closest state choices survive setup at " + width,
    { skip: pw ? false : "playwright is not installed", timeout: 60000 },
    async () => {
      const b = await pw.chromium.launch();
      try {
        const page = await platform(b, { width, height });
        const free = page.locator('[data-g="pri"][aria-pressed="false"]');
        for (
          let n = await page
            .locator('[data-g="pri"][aria-pressed="true"]')
            .count();
          n < 3;
          n++
        )
          await free.first().click();
        const promises = await page.evaluate(() => NG.pri.slice());
        assert.equal(new Set(promises).size, 3);
        const bg = await page.evaluate(
          () => BGS.find((x) => !NG.pri.includes(x.x) && x.id !== NG.bg).id,
        );
        await page.locator('[data-g="bg"][data-v="' + bg + '"]').click();
        assert.deepEqual(await page.evaluate(() => NG.pri), promises);
        await page.locator("#wnext").click();
        const expected = await page.evaluate(() =>
          RAW.split(",")
            .map((line) => line.split(":"))
            .filter(
              ([id, , lean]) => SIZES[id] && Number.isFinite(Number(lean)),
            )
            .map(([id, , v]) => [id, Number(v)])
            .sort(
              ([a, x], [b, y]) =>
                Math.abs(x) - Math.abs(y) || a.localeCompare(b),
            )
            .slice(0, 3),
        );
        assert.equal(await page.locator("[data-race]").count(), 3);
        for (const [i, [id, v]] of expected.entries()) {
          const button = page.locator("[data-race]").nth(i);
          assert.equal(await button.getAttribute("data-race"), id);
          assert.equal(
            await button.locator("span").textContent(),
            v === 0 ? "Even" : (v > 0 ? "D +" : "R +") + Math.abs(v).toFixed(1),
          );
          await button.click();
          assert.equal(await page.locator("#ng-st").inputValue(), id);
          assert.equal(await button.getAttribute("aria-pressed"), "true");
          assert(await button.evaluate((e) => document.activeElement === e));
        }
        await page.locator("#wnext").click();
        await page.locator("#ng-sd").waitFor();
        assert.deepEqual(await page.evaluate(() => NG.pri), promises);
        assert.equal(await page.evaluate(() => NG.st), expected.at(-1)[0]);
      } finally {
        await b.close();
      }
    },
  );
}
