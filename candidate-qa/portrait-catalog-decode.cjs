"use strict";
const { chromium } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const ROOT = path.resolve("desktop-preview");
async function check() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const url = pathToFileURL(path.join(ROOT, "index.html"));
    url.search = "?pid75=1&ch102=1&ch57cat=1";
    await page.goto(url.href);
    const catalog = await page.evaluate(() => {
      p102Ensure(true);
      return PFL.map((e) => [
        e.i,
        [21, 30, 40, 50, 60, 70, 80].map((a) => pfBand(a, e)),
      ]);
    });
    const dir = path.join(ROOT, "assets/portraits");
    const files = fs.readdirSync(dir).filter((x) => x.endsWith(".webp"));
    const frames = new Set(files);
    assert.equal(new Set(catalog.map(([id]) => id)).size, catalog.length);
    assert(catalog.length >= 271);
    assert.equal(files.length, catalog.length * 7);
    for (const [id, ages] of catalog) {
      assert.equal([...ages].sort().join(""), "abcdefg", id);
      for (const age of ages) assert(frames.has(id + age + ".webp"), id + age);
    }
    for (let i = 0; i < files.length; i += 8) {
      const batch = files.slice(i, i + 8);
      const dims = await page
        .evaluate(
          async (images) =>
            Promise.all(
              images.map(async (file) => {
                const img = new Image();
                img.src = "assets/portraits/" + file;
                await img.decode();
                return [img.naturalWidth, img.naturalHeight];
              }),
            ),
          batch,
        )
        .catch((e) => {
          throw new Error("Decode failed for " + batch.join(", "), {
            cause: e,
          });
        });
      dims.forEach(([w, h], j) => {
        assert(w > 0 && h > 0, batch[j]);
        if (batch[j].startsWith("civic4501"))
          assert.deepEqual([w, h], [384, 480]);
      });
    }
    console.log(
      "Decoded",
      files.length,
      "WebP images and verified",
      catalog.length,
      "seven-age identities.",
    );
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
