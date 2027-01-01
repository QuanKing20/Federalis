"use strict";
const H = require("../../candidate-qa/ch151-save-helpers.cjs");
const fs = require("node:fs"),
  path = require("node:path"),
  cp = require("node:child_process"),
  assert = require("node:assert/strict");
const root = path.resolve(process.argv[2]),
  out = process.argv[3],
  win = process.platform === "win32";
const state = H.packageState(root);
assert.ok(state.inventoryPinValid);
assert.deepEqual(state.staleInventoryEntries, []);
// Reserve the fixed port ourselves or stop without touching a live game.
// A second launch must refuse the occupied origin and leave our listener intact.
async function verifyOccupiedOrigin() {
  const server = require("node:http").createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("occupied by package QA");
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(47725, "127.0.0.1", resolve);
  });
  try {
    const probe = async () => {
      const r = await fetch("http://127.0.0.1:47725/", {
        signal: AbortSignal.timeout(5000),
      });
      assert.equal(r.status, 200);
      assert.equal(await r.text(), "occupied by package QA");
    };
    await probe();
    const result = cp.spawnSync(
      process.execPath,
      ["tools/runtime-profile/desktop.cjs", "--no-open"],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 30000,
        windowsHide: true,
      },
    );
    if (result.error) throw result.error;
    assert.equal(result.status, 1);
    assert.match(result.stderr, /fixed save origin is already occupied/);
    assert.match(
      result.stderr,
      /No browser opened, no alternate save origin selected/,
    );
    assert.doesNotMatch(result.stdout, /Snapshot /);
    await probe();
  } finally {
    await new Promise((done) => {
      server.close(done);
      server.closeAllConnections();
    });
  }
}
async function main() {
  await verifyOccupiedOrigin();
  const server = cp.spawn(
    win
      ? path.join(process.env.SystemRoot, "System32", "cmd.exe")
      : process.execPath,
    win
      ? ["/d", "/c", "START-FEDERALIS.cmd", "--no-open"]
      : ["tools/runtime-profile/desktop.cjs", "--no-open"],
    { cwd: root, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] },
  );
  let profile,
    log = "";
  try {
    server.stdout.on("data", (x) => (log += x));
    server.stderr.on("data", (x) => (log += x));
    server.on("error", (e) => (log += e.message));
    for (
      let i = 0;
      i < 300 &&
      !log.includes("Snapshot " + state.inventoryPin) &&
      server.exitCode === null;
      i++
    )
      await H.sleep(100);
    assert.ok(log.includes("Snapshot " + state.inventoryPin), log);
    const origin = "http://127.0.0.1:47725";
    assert.ok(log.includes(origin + "/"), "Wrong fixed launch origin");
    profile = await H.freshCtx("cert");
    const ctx = profile.ctx,
      errors = [];
    await ctx.route("**/*", (r) => {
      const url = r.request().url();
      if (new URL(url).origin === origin) return r.continue();
      errors.push(url);
      return r.abort();
    });
    const p = ctx.pages()[0] || (await ctx.newPage());
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.goto(origin + "/");
    await H.ready(p);
    // Preserve the browser's monotonic clock before the fixed-date save fixture.
    // Some Playwright versions otherwise advance performance.now only on frames.
    await p.evaluate(() => {
      window.__certNow = performance.now.bind(performance);
    });
    await H.startCareer(p);
    const rows = await p.evaluate(async () => {
      const now = window.__certNow,
        frame = () => new Promise(requestAnimationFrame),
        samples = [];
      const labels = [...document.querySelectorAll("nav .nv[aria-label]")].map(
        (e) => e.ariaLabel,
      );
      if (labels.length < 15 || labels.length !== TABS.length || !TF_UI_ON)
        throw Error("missing tabs or retained renderer disabled");
      let scrolled = 0;
      for (let pass = 0; pass < 6; pass++)
        for (const label of labels.slice(1).concat(labels[0])) {
          const old = tab,
            main = document.querySelector(".shell > .main");
          if (pass === 0) {
            main.scrollTop = 250;
            await frame();
            const y = main.scrollTop;
            if (y > 1) {
              scrolled++;
              render();
              await frame();
              await frame();
              if (Math.abs(main.scrollTop - y) > 1)
                throw Error("same-tab position lost: " + old);
            }
          }
          const patches = TF_UI_STATS.patch,
            expected = TABS.find((t) => t[2] === label)?.[0];
          const button = [...document.querySelectorAll("nav .nv")].find(
            (e) => e.ariaLabel === label,
          );
          await frame();
          const start = now();
          button.click();
          const handler = now() - start;
          await frame();
          await frame();
          const twoFrames = now() - start;
          if (
            tab !== expected ||
            TF_UI_STATS.patch <= patches ||
            main !== document.querySelector(".shell > .main") ||
            tab === old ||
            document.querySelector("main.view")?.dataset.screen !== tab ||
            document.querySelector(".shell > .main").scrollTop > 1
          )
            throw Error("navigation or scroll: " + label);
          if (pass) samples.push({ label, handler, twoFrames });
          await new Promise((r) => setTimeout(r, 65));
        }
      if (!scrolled) throw Error("scroll reset was never exercised");
      return samples;
    });
    assert.ok(
      rows.some((x) => x.handler > 0) &&
        rows.every((x) => x.twoFrames >= x.handler),
      "invalid browser timing clock",
    );
    await H.advance1(p);
    const before = await p.evaluate(() => saveText());
    await H.reloadReady(p);
    await H.clickContinue(p);
    assert.ok(
      before === (await p.evaluate(() => saveText())),
      "save changed after reload",
    );
    // Keyboard activation retains the rail focus. An idle pointer must
    // navigate without a transient focus/blur or a stuck overlay.
    const stories = p.locator('nav .nv[aria-label="Stories"]');
    await stories.focus();
    await p.keyboard.press("Enter");
    await H.settle(p);
    assert.ok(
      await stories.evaluate(
        (b) =>
          b === document.activeElement &&
          b.getAttribute("aria-current") === "page",
      ),
    );
    await p.evaluate(() => {
      document.activeElement.blur();
      window.__railFocusCount = 0;
      document.addEventListener("focusin", (e) => {
        if (e.target.closest(".rail .nv")) window.__railFocusCount++;
      });
    });
    await p.locator('nav .nv[aria-label="Chamber"]').click();
    await H.settle(p);
    assert.equal(await p.evaluate(() => window.__railFocusCount), 0);
    assert.equal(await p.evaluate(() => tab), "Legislature");
    await p.evaluate(() => {
      const m = members("SH").find((x) => !x.P);
      const b = mkB(
        "Test Act",
        parse("Raise the minimum wage by $2.", h0()).P,
        G.me,
        h0(),
        G.bid++,
      );
      fileBill(b, "SH", false);
      document.activeElement.blur();
      appMain().scrollTop = 250;
      if (!appMain().scrollTop) throw Error("expected a scrolled Chamber");
      talk(m.id, b.id);
      if (!G.cv) throw Error("conversation missing");
    });
    await H.settle(p);
    assert.equal(
      await p.evaluate(() => appMain().scrollTop),
      0,
      "conversation should open at the top",
    );
    await H.startCareer(p);
    await p.locator('nav .nv[aria-label="People"]').click();
    await H.settle(p);
    await p.mouse.move(750, 650);
    await p.mouse.wheel(0, 250);
    await p.waitForFunction(() => appMain().scrollTop > 1);
    await H.settle(p);
    // Platforms differ on focus after a pointer click. Exercise both paths explicitly.
    await p.locator('nav .nv[aria-label="People"]').focus();
    assert.ok(
      await p.evaluate(() =>
        document.activeElement?.matches('nav .nv[aria-label="People"]'),
      ),
      "expected focused People tab",
    );
    const y = await p.evaluate(() => {
      const top = appMain().scrollTop;
      render();
      return top;
    });
    await H.settle(p);
    assert.equal(
      await p.evaluate(() => appMain().scrollTop),
      y,
      "focused roster refresh",
    );
    for (const type of ["wheel", "keydown"]) {
      await p.evaluate((t) => {
        appMain().scrollTop = 250;
        render();
        document.dispatchEvent(new Event(t));
        appMain().scrollTop = 0;
      }, type);
      await H.settle(p);
      assert.equal(
        await p.evaluate(() => appMain().scrollTop),
        0,
        type + " cancels restoration",
      );
    }
    // Magnified floor: real hit-testing on every politician at both supported
    // desktop sizes, no horizontal page overflow, same state on returning to fit.
    const zoomRows = [];
    await H.startCareer(p);
    await p.locator('nav .nv[aria-label="Chamber"]').click();
    await H.settle(p);
    for (const [width, height] of [
      [1280, 720],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(() => {
        CHV = "USH";
        HM = "party";
        render();
      });
      await H.settle(p);
      // The responsive board is assembled by several observers after resize.
      // Wait for the final board and a stable box before sampling the baseline.
      const board = p.locator(".ch70-board .lgx-plan .chamber-plan");
      await board.waitFor({ state: "visible" });
      await p.evaluate(() => document.fonts.ready);
      await board.scrollIntoViewIfNeeded();
      await H.settle(p);
      const beforeZoom = await p.evaluate(() => saveText());
      const measure = () =>
        p.evaluate(() => {
          const ss = [...document.querySelectorAll(".lgx-plan .seat")],
            svg = document.querySelector(".lgx-plan svg"),
            main = appMain();
          return {
            n: ss.length,
            one: ss.filter((x) => x.getAttribute("tabindex") === "0").length,
            width: svg.getBoundingClientRect().width,
            min: Math.min(
              ...ss.map((x) => {
                const r = x.querySelector(".seat-hit").getBoundingClientRect();
                return Math.min(r.width, r.height);
              }),
            ),
            overflow: main.scrollWidth - main.clientWidth,
          };
        });
      const fit = await measure();
      const member = p.locator(".lgx-plan .seat"),
        heading = p.locator(".lgx-plan .chamber-plan-title > span");
      const original = await heading.textContent();
      const name = async (i) =>
        (await member.nth(i).getAttribute("aria-label")).split(" · ")[0];
      const target = member.nth(50);
      await target.scrollIntoViewIfNeeded();
      // Hover adds a non-scaling stroke, so measure the physical seat
      // center with the SVG transform independently of the painted outline.
      const center = () =>
        target.evaluate((el) => {
          const matrix = el.getScreenCTM();
          const plan = el.closest(".chamber-plan").getBoundingClientRect();
          return [matrix.e - plan.left, matrix.f - plan.top].map((x) =>
            Math.round(x * 100),
          );
        });
      const position = await center();
      await target.hover();
      assert.equal(await heading.textContent(), await name(50));
      assert.deepEqual(await center(), position);
      await target.focus();
      await p.keyboard.press("ArrowRight");
      assert.equal(await heading.textContent(), await name(51));
      const cue = await member.nth(51).evaluate((el) => ({
        focused: el === document.activeElement,
        outline: getComputedStyle(el).outlineStyle,
        edge: getComputedStyle(el.querySelector(".seat-hit")).stroke,
      }));
      assert.ok(
        cue.focused && cue.outline === "none" && cue.edge !== "none",
        "use local seat focus strokes",
      );
      assert.deepEqual(await center(), position);
      await p.mouse.move(5, 5);
      await p.locator(".ch73-magnify").focus();
      assert.equal(await heading.textContent(), original);
      assert.equal((await measure()).width, fit.width);
      await p.locator(".ch73-magnify").click();
      await H.settle(p);
      const zoom = await measure();
      assert.equal(zoom.n, 435);
      assert.equal(zoom.one, 1);
      assert.ok(zoom.min >= 24 && zoom.min > fit.min * 2);
      assert.ok(zoom.overflow <= 1);
      // A keyboard focus scroll may move other seats under a stationary mouse.
      // The title must follow the focused seat until there is actual pointer motion.
      await target.scrollIntoViewIfNeeded();
      await target.hover();
      await member.nth(217).focus();
      await H.settle(p);
      assert.equal(await heading.textContent(), await name(217));
      const visible = await p.evaluate(() =>
        [...document.querySelectorAll(".lgx-plan .seat")]
          .map((s, i) => {
            const r = s.querySelector(".seat-hit").getBoundingClientRect(),
              x = r.left + r.width / 2,
              y = r.top + r.height / 2;
            return {
              i,
              x,
              y,
              hit: document.elementFromPoint(x, y)?.closest(".seat") === s,
            };
          })
          .find((v) => v.i !== 217 && v.hit),
      );
      assert.ok(visible);
      await p.mouse.move(visible.x, visible.y);
      assert.equal(await heading.textContent(), await name(visible.i));
      await p.mouse.move(5, 5);
      assert.equal(await heading.textContent(), await name(217));
      await p.locator(".ch73-magnify").focus();
      assert.equal(await heading.textContent(), original);
      await p.locator(".ch73-seat-viewport").scrollIntoViewIfNeeded();
      const hits = await p.evaluate(() => {
        const vp = document.querySelector(".ch73-seat-viewport"),
          seats = [...vp.querySelectorAll(".seat")];
        let correct = 0;
        for (const s of seats) {
          let r = s.querySelector(".seat-hit").getBoundingClientRect(),
            v = vp.getBoundingClientRect();
          vp.scrollLeft += r.left + r.width / 2 - v.left - vp.clientWidth / 2;
          vp.scrollTop += r.top + r.height / 2 - v.top - vp.clientHeight / 2;
          r = s.querySelector(".seat-hit").getBoundingClientRect();
          if (
            document
              .elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
              ?.closest(".seat") === s
          )
            correct++;
        }
        return correct;
      });
      assert.equal(hits, 435);
      await p.locator(".ch73-magnify").click();
      await H.settle(p);
      assert.ok(Math.abs((await measure()).width - fit.width) < 2);
      assert.equal(await p.evaluate(() => saveText()), beforeZoom);
      zoomRows.push({ width, height, fit, zoom, hits });
    }
    // A closed details body should stay unmeasured until it opens. Its
    // summary and newly revealed text must both remain readable.
    await p.evaluate(() => {
      const panel = document.createElement("details");
      panel.id = "cert-details";
      panel.innerHTML =
        '<summary><span style="font-size:9px">Preview only</span></summary><div style="font-size:9px">Opened report</div>';
      document.querySelector("main.view").prepend(panel);
    });
    await H.settle(p);
    const disclosure = p.locator("#cert-details");
    assert.equal(
      await disclosure.locator("summary span.ch79-readable").count(),
      1,
    );
    assert.equal(await disclosure.locator("div.ch79-readable").count(), 0);
    await disclosure.evaluate((el) => (el.open = true));
    await disclosure.locator("div.ch79-readable").waitFor({ timeout: 3000 });
    await disclosure.evaluate((el) => el.remove());
    // Scrolling a content-visibility panel uses a different browser event.
    // Keep this below the viewport until the offscreen checks are complete.
    await p.evaluate(() => {
      const panel = document.createElement("div");
      panel.className = "lgx-panel";
      panel.id = "cert-lazy";
      panel.style.marginTop = "6500px";
      panel.innerHTML =
        '<div style="content-visibility:auto;contain-intrinsic-size:auto 120px"><span style="font-size:9px">Unseen text</span></div>';
      document.querySelector("main.view").append(panel);
    });
    await H.settle(p);
    await H.settle(p);
    const lazy = p.locator("#cert-lazy");
    const stateOfText = () =>
      lazy
        .locator("span")
        .evaluate((el) => [
          el.checkVisibility({ contentVisibilityAuto: true }),
          el.classList.contains("ch79-readable"),
        ]);
    assert.deepEqual(await stateOfText(), [false, false]);
    await lazy.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await lazy.locator("span.ch79-readable").waitFor({ timeout: 3000 });
    assert.deepEqual(await stateOfText(), [true, true]);
    await lazy.evaluate((el) => el.remove());
    // A discarded non-authorizing read must not retain four large career
    // records in the adapter's queue or pending identity bookkeeping.
    await p.evaluate(async () => {
      const store = (window.__certMemoryStore = FederalisSaveStore.create({
        name: "federalis-cert-memory",
        requireObserved: true,
      }));
      for (const k of ["A", "1", "2", "3"]) {
        await store.read(k);
        await store.write(k, "a".repeat(4000000) + k, { k });
      }
      const batch = await store.readBatch(["A", "1", "2", "3"], {
        observe: false,
      });
      window.__certMemoryRefs = Object.values(batch.results).map(
        (x) => new WeakRef(x),
      );
    });
    const cdp = await p.context().newCDPSession(p);
    for (let i = 0; i < 3; i++) {
      await cdp.send("HeapProfiler.collectGarbage");
      await H.sleep(100);
    }
    const memory = await p.evaluate(async () => {
      const retained = window.__certMemoryRefs.filter((x) => x.deref()).length,
        store = window.__certMemoryStore;
      const first = await store.read("1", { observe: false }),
        second = await store.read("1", { observe: false });
      const rejects = (k, x) => {
        try {
          store.acknowledge(k, x);
          return false;
        } catch (e) {
          return e.name === "SaveConflictError";
        }
      };
      const stale = rejects("1", first),
        clone = rejects("1", { ...second }),
        wrongSlot = rejects("2", second);
      let blocked = false;
      try {
        await store.write("1", "blocked");
      } catch (e) {
        blocked = e.name === "SaveConflictError";
      }
      store.acknowledge("1", second);
      await store.write("1", "approved");
      return {
        retained,
        stale,
        clone,
        wrongSlot,
        blocked,
        approved: (await store.read("1")).text === "approved",
      };
    });
    assert.equal(memory.retained, 0);
    for (const k of ["stale", "clone", "wrongSlot", "blocked", "approved"])
      assert.equal(memory[k], true);
    await cdp.detach();
    assert.deepEqual(errors, []);
    const p95 = (k) =>
      rows.map((x) => x[k]).sort((a, b) => a - b)[
        Math.ceil(rows.length * 0.95) - 1
      ];
    const summary = {
      occupiedOriginVerified: true,
      platform: process.platform,
      node: process.version,
      ua: await p.evaluate(() => navigator.userAgent),
      inventory: state.inventoryPin,
      handler95: p95("handler"),
      twoFrames95: p95("twoFrames"),
      samples: rows.length,
      save: H.sha(before),
    };
    console.log(summary);
    fs.writeFileSync(
      out,
      JSON.stringify({ summary, rows, zoomRows, memory }, null, 2),
    );
  } finally {
    try {
      await require("./stop-launcher.cjs").stopLauncher(server);
    } finally {
      if (profile) {
        try {
          await profile.ctx.close();
        } finally {
          await H.removeTestProfile(profile.dir);
        }
      }
    }
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
