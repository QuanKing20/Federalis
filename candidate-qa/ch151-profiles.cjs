"use strict";
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { setTimeout: delay } = require("node:timers/promises");
const transient = new Set(["EBUSY", "EPERM", "ENOTEMPTY", "EMFILE", "ENFILE"]);

// A matching name alone never authorizes removal. Only this process's own
// freshly created Chromium profiles can be retired, once per directory.
function profileStore({ remove = fs.promises.rm, sleep = delay } = {}) {
  const active = new Map();
  function create(tag) {
    if (!/^[a-z0-9_-]+$/i.test(tag)) throw Error("Invalid profile tag");
    const dir = fs.mkdtempSync(
      path.join(path.resolve(os.tmpdir()), "ch151-" + tag + "-"),
    );
    active.set(dir, null);
    return dir;
  }
  async function cleanup(dir) {
    // Windows may release chrome_debug.log a few seconds after context.close().
    // Eight retries add at most 3.6 seconds of sleep.
    for (let i = 0; ; i++) {
      try {
        await remove(dir, { recursive: true, force: true });
        active.delete(dir);
        return;
      } catch (e) {
        if (i === 8 || !transient.has(e.code)) throw e;
        await sleep(100 * (i + 1));
      }
    }
  }
  async function dispose(dir) {
    if (!active.has(dir)) throw Error("Unexpected test profile directory");
    if (!active.get(dir)) active.set(dir, cleanup(dir));
    return active.get(dir);
  }
  return { create, dispose };
}
module.exports = { profileStore };
