"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
const root = path.resolve(__dirname, "../desktop-preview");
test("a stale desktop bookmark follows rollback without changing its origin or storage", async () => {
  const port = 47858;
  const desktop = start(root, {desktop:true, testPort:port});
  const rollback = start(root, {desktop:true, ui:false, worker:false, testPort:port});
  assert.deepEqual(desktop.receipt, rollback.receipt);
  // The two servers deliberately reuse one port. Close the HTTP connection before switching.
  const request = url => fetch(url, { headers: { connection: "close" } });
  let bookmark;
  for (const app of [desktop, rollback]) {
    await app.listen();
    try {
      const previous = bookmark || app.url;
      const page = await request(previous);
      assert.equal(page.redirected, app === rollback);
      assert.equal(page.url, app.url);
      assert.equal(new URL(page.url).origin, new URL(previous).origin);
      assert.equal(new URL(page.url).searchParams.get("storage"), "idb");
      assert.equal(new URL(page.url).searchParams.get("saveworker"), app === rollback ? "0" : "1");
      assert.ok(page.ok);
      await page.text();
      bookmark = page.url;
      const store = await request(app.origin + "/src/save-store.js");
      assert.ok(store.ok);
      assert.deepEqual(Buffer.from(await store.arrayBuffer()), fs.readFileSync(path.join(root, "src/save-store.js")));
    } finally {
      await new Promise(done => app.server.close(done));
    }
  }
});
