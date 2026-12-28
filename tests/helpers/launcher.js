"use strict";
// Starts the game the way a player's launcher does (the real launch.cjs: only files in inventory.json are served, so a file missing from the list is a 404 here too)
// and returns its address. Tests that open a page should use this instead of file:// index.html.
//   const { openLauncher } = require("./helpers/launcher"); const g = await openLauncher(); await page.goto(g.url); ... await g.close();
const path = require("path");
const root = path.join(__dirname, "..", "..", "desktop-preview");
let next = 47800 + (process.pid % 150);
async function openLauncher({ query = "" } = {}) {
  const { start } = require(path.join(root, "tools", "runtime-profile", "launch.cjs"));
  for (let tries = 0; tries < 20; tries++) {
    const port = next++, game = start(root, { desktop: true, testPort: port });
    try { await game.listen(); } catch (e) { if (e && e.code === "EADDRINUSE") continue; throw e; }
    return { url: "http://127.0.0.1:" + port + "/index.html" + (query ? (query[0] === "?" ? query : "?" + query) : ""), port, close: () => new Promise(r => game.server.close(() => r())) };
  }
  throw new Error("no free port for the launcher");
}
module.exports = { openLauncher };
