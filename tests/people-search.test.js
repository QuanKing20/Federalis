const test = require("node:test"),
  path = require("node:path");
let pw;
try {
  pw = require("playwright");
} catch (e) {
  if (e.code !== "MODULE_NOT_FOUND") throw e;
}
const assert = require("node:assert/strict"),
  { pathToFileURL } = require("node:url");
test(
  "People searches beyond the shortlist and preserves focus and saved state",
  { skip: !pw },
  async () => {
    const browser = await pw.chromium.launch();
    try {
      for (const width of [1440, 420]) {
        const page = await browser.newPage({
          viewport: { width, height: 900 },
        });
        const err = [];
        page.on("pageerror", (e) => err.push(e.message));
        await page.goto(
          pathToFileURL(path.join(__dirname, "../desktop-preview/index.html"))
            .href,
        );
        const target = await page.evaluate(() => {
          newGame({
            st: "OH",
            pt: "D",
            sd: 3,
            se: "comp",
            nm: "Search Tester",
            ix: -40,
            start: "office",
          });
          G.intro = 0;
          MN.on = 0;
          tab = "People";
          PCH = "SH";
          PQ = "";
          render();
          const r = peopleResults(),
            extra = r.chamber.find(
              (x) =>
                !r.M.includes(x) &&
                r.chamber.filter((m) => m.nm === x.nm).length === 1,
            );
          window.peopleTestSave = saveText();
          window.peopleTestInput = document.querySelector("#people-search");
          return { name: extra.nm, n: r.M.length };
        });
        assert.equal(target.n, 36);
        const q = page.locator("#people-search"),
          grid = page.locator("#people-cards");
        assert.ok(!(await grid.innerText()).includes(target.name));
        await q.fill(target.name);
        assert.equal(await grid.locator(".person-card:visible").count(), 1);
        assert.ok((await grid.innerText()).includes(target.name));
        assert.ok(
          await q.evaluate(
            (e) => e === window.peopleTestInput && document.activeElement === e,
          ),
        );
        await q.fill("ZZZ-no-such-name");
        assert.match(await grid.innerText(), /No one matches/);
        assert.equal(await grid.locator(".person-card:visible").count(), 0);
        await q.fill("");
        assert.equal(await grid.locator(".person-card").count(), 36);
        assert.ok(
          await q.evaluate(
            (e) =>
              e === window.peopleTestInput &&
              document.activeElement === e &&
              window.peopleTestSave === saveText(),
          ),
        );
        for (const [selector, value] of [
          ["#people-party", "R"],
          ["#people-trust", "neutral"],
        ]) {
          const filter = page.locator(selector);
          await filter.selectOption(value);
          const cards = await grid
            .locator(".person-card:visible")
            .allInnerTexts();
          const names = await page.evaluate(
            ({ selector, value }) => {
              if ((selector === "#people-party" ? PPF : PRF) !== value)
                return [];
              return peopleResults()
                .M.filter(
                  (m) =>
                    m.p === "R" &&
                    m.aff !== "I" &&
                    (PRF === "all" || personTrust(m) === "neutral"),
                )
                .map((m) => m.nm);
            },
            { selector, value },
          );
          assert.ok(names.length > 0);
          assert.equal(cards.length, names.length);
          for (const name of names)
            assert.ok(
              cards.some((card) => card.includes(name)),
              name,
            );
        }
        assert.ok(
          await q.evaluate(
            (e) =>
              e === window.peopleTestInput &&
              window.peopleTestSave === saveText(),
          ),
        );
        assert.deepEqual(err, []);
        await page.close();
      }
    } finally {
      await browser.close();
    }
  },
);
