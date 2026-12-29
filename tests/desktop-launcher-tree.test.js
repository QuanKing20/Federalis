"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  { EventEmitter } = require("node:events");
const { stopLauncher } = require("../tools/cert/stop-launcher.cjs");
test("Windows package cleanup targets just the spawned tree and waits for inherited pipes", async () => {
  const child = Object.assign(new EventEmitter(), { pid: 3981 });
  let closed = false,
    calls = 0;
  const run = (tool, args, options) => {
    calls++;
    assert.match(tool, /System32\\taskkill\.exe$/i);
    assert.deepEqual(args, ["/pid", "3981", "/t", "/f"]);
    assert.ok(options.timeout > 0);
    child.exitCode = 1;
    child.emit("exit", 1);
    setImmediate(() => {
      closed = true;
      child.emit("close", 1);
    });
  };
  await stopLauncher(child, { platform: "win32", run });
  assert.ok(closed);
  await stopLauncher(child, { platform: "win32", run });
  assert.equal(calls, 1);
  assert.equal(child.listenerCount("close"), 0);
});
test("inherited pipes cannot silently outlive the package gate", async () => {
  const child = Object.assign(new EventEmitter(), { pid: 145 });
  await assert.rejects(
    stopLauncher(child, {
      platform: "win32",
      ms: 25,
      run() {
        child.exitCode = 1;
      },
    }),
    /pipes did not close/,
  );
  assert.equal(child.listenerCount("close"), 0);
});
test("no tree termination for an unknown PID", async () => {
  await assert.rejects(
    stopLauncher(new EventEmitter(), {
      platform: "win32",
      run() {
        assert.fail();
      },
    }),
    /Missing launcher PID/,
  );
});
test("an exited wrapper with open pipes cannot target a reused PID or hang", async () => {
  let destroyed = false;
  const child = Object.assign(new EventEmitter(), {
    pid: 234,
    exitCode: 0,
    stdout: {
      destroy() {
        destroyed = true;
      },
    },
  });
  await assert.rejects(
    stopLauncher(child, {
      platform: "win32",
      ms: 20,
      run() {
        assert.fail();
      },
    }),
    /pipes did not close/,
  );
  assert.ok(destroyed);
  assert.equal(child.listenerCount("close"), 0);
});
test("a refused tree shutdown clears its timeout before waiting for fallback", async () => {
  const child = Object.assign(new EventEmitter(), {
    pid: 678,
    kill() {
      setTimeout(() => {
        child.exitCode = 1;
        child.emit("exit", 1);
      }, 45);
    },
  });
  await assert.rejects(
    stopLauncher(child, {
      platform: "win32",
      ms: 10,
      run() {
        throw Error("refused");
      },
    }),
    /refused/,
  );
  assert.equal(child.listenerCount("close"), 0);
  assert.equal(child.listenerCount("exit"), 0);
});
