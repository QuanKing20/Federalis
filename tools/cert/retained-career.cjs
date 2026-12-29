"use strict";
// Isolate each process so OS peak RSS and runtime caches do not carry across runs.
const fs = require("node:fs"),
  vm = require("node:vm"),
  path = require("node:path");
const assert = require("node:assert/strict"),
  crypto = require("node:crypto");
function career(root, st, resume) {
  global.location = { search: "" };
  const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
  for (const [, file] of read("index.html").matchAll(
    /src="(src\/[^"]+\.js)/g,
  )) {
    if (file === "src/media.js") break;
    if (file !== "src/opening.js")
      vm.runInThisContext(read(file), { filename: file });
  }
  vm.runInThisContext("render=()=>{}");
  const [sd, pt, ix, se] = {
    OH: [861271, "D", -40, "comp"],
    TX: [861277, "R", 55, "safe"],
  }[st];
  newGame({ st, pt, ix, se, sd, nm: "Alex Lee", age: 40 });
  if (typeof global.gc !== "function")
    throw Error("--expose-gc required for retained-memory diagnostic");
  const restored = [],
    retained = [];
  for (let q = 1; q <= 120; q++) {
    tick(true);

    assert.equal(G.n.q, q);
    if (resume && q % 30 === 0) {
      const backup = saveText();
      assert.ok(loadText(backup));
      restored.push(q);
      assert.ok(saveText() === backup, "continuation changed save");
    }
    if (q % 30 === 0) {
      const { bytes, hash } = (() => {
        const text = saveText();
        return {
          bytes: Buffer.byteLength(text),
          hash: crypto.createHash("sha256").update(text).digest("hex"),
        };
      })();
      global.gc();
      global.gc();
      const m = process.memoryUsage();
      retained.push({
        q,
        bytes,
        hash,
        heapUsed: m.heapUsed,
        rss: m.rss,
        external: m.external,
        arrayBuffers: m.arrayBuffers,
      });
    }
  }
  const text = saveText();
  return {
    st,
    resume,
    restored,
    retained,
    hash: crypto.createHash("sha256").update(text).digest("hex"),
  };
}
assert.equal(process.argv[2], "--retained-child");
assert.ok(["true", "false"].includes(process.argv[5]));
process.stdout.write(
  JSON.stringify(
    career(process.argv[3], process.argv[4], process.argv[5] === "true"),
  ),
);
