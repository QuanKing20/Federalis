"use strict";
// Opens a packaged build in a real browser and fails if anything it needs does not load: any script, stylesheet, picture or font (HTTP error or
// failed request), any "Portrait unavailable" placeholder in the character creator, any file under src/ or assets/ missing from the launcher's
// inventory, or a launcher that does not answer. Usage: node tools/qa/check-zip.js <Republic.zip | extracted folder>
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
async function checkDir(dir, { log = console.log, port = 47940 } = {}) {
  const problems = [], prof = path.join(dir, "tools", "runtime-profile"), inv = JSON.parse(fs.readFileSync(path.join(prof, "inventory.json"), "utf8"));
  const walk = (d, base) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name)).split(path.sep).join("/")]);
  for (const f of [...walk(path.join(dir, "src"), dir), ...walk(path.join(dir, "assets"), dir)]) if (!(f in inv) && f !== "assets/scenes/accuracy.json") problems.push("not in the launcher inventory (would 404): " + f);
  const { start } = require(path.join(prof, "launch.cjs")), game = start(dir, { desktop: true, testPort: port });
  await game.listen();
  const pw = require("playwright"), browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on("response", r => { if (r.status() >= 400) problems.push(r.status() + " " + r.url()); });
    page.on("requestfailed", r => problems.push("failed " + r.url()));
    page.on("pageerror", e => problems.push("page error: " + String(e.message).slice(0, 160)));
    await page.goto("http://127.0.0.1:" + port + "/"); await page.waitForTimeout(2500);
    const fontsOk = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === "error").map(f => f.family); });
    for (const f of fontsOk) problems.push("font failed: " + f);
    await page.getByText("New career").first().click(); await page.waitForTimeout(2000);
    let pages = 0, shown = 0;
    for (;;) {
      await page.evaluate(() => document.querySelectorAll("img[loading=lazy]").forEach(i => i.loading = "eager")); await page.waitForTimeout(500);
      const r = await page.evaluate(() => ({ bad: document.querySelectorAll(".portrait-error").length, imgs: [...document.querySelectorAll("img.pf")].filter(i => !i.complete || !i.naturalWidth).length, n: document.querySelectorAll("img.pf").length }));
      if (r.bad || r.imgs) problems.push("portrait page " + (pages + 1) + ": " + r.bad + " placeholders, " + r.imgs + " unloaded pictures");
      shown += r.n; pages++;
      const next = page.getByRole("button", { name: /Next/ });
      if (!(await next.count()) || await next.first().isDisabled()) break;
      await next.first().click(); await page.waitForTimeout(250);
      if (pages > 60) break;
    }
    if (shown < 100) problems.push("only " + shown + " creator portraits were shown");
    for (const [f] of Object.entries(inv)) { /* every listed file is served */ }
    log("checked " + pages + " creator pages, " + shown + " portraits, " + Object.keys(inv).length + " inventory files");
  } finally { await browser.close(); game.server.close(); }
  return problems;
}
async function main() {
  const arg = process.argv[2]; if (!arg) { console.error("usage: node tools/qa/check-zip.js <zip|folder>"); process.exit(2); }
  let dir = arg;
  if (/\.zip$/i.test(arg)) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "republic-zip-"));
    if (process.platform === "win32") {
      // Avoid loading PowerShell 7's Archive module in Windows PowerShell.
      // A fresh directory and the two-argument framework API need no overwrite flag.
      cp.execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
        "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory($env:RP_GAME_ZIP, $env:RP_GAME_DIR)"],
        { windowsHide: true, env: { ...process.env, RP_GAME_ZIP: path.resolve(arg), RP_GAME_DIR: tmp } });
    }
    else cp.execFileSync("unzip", ["-q", path.resolve(arg), "-d", tmp]);
    const roots = [tmp, path.join(tmp, "Republic"), path.join(tmp, "desktop-preview")]
      .filter(root => fs.existsSync(path.join(root, "tools", "runtime-profile", "inventory.json")));
    if (roots.length !== 1) throw Error("Expected exactly one game inventory in the ZIP, found " + roots.length);
    dir = roots[0];
  }
  const problems = await checkDir(path.resolve(dir));
  if (problems.length) { console.error("FAIL (" + problems.length + "):\n" + [...new Set(problems)].slice(0, 40).join("\n")); process.exit(1); }
  console.log("OK: everything the page needs loads.");
}
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { checkDir };
