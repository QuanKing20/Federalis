// Sound, through the real launcher. Sources and rules: docs/SOUND.md.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "../desktop-preview"), dir = path.join(root, "assets/audio"), src = fs.readFileSync(path.join(root, "src/sound.js"), "utf8");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* skip */ }
const { start } = require("../desktop-preview/tools/runtime-profile/launch.cjs");
// Length of an Ogg Vorbis file: the last page's sample count over the rate in the first header.
function seconds(f) { const b = fs.readFileSync(path.join(dir, f)), h = b.indexOf("\x01vorbis", 0, "latin1"), p = b.lastIndexOf("OggS", undefined, "latin1"); return Number(b.readBigInt64LE(p + 6)) / b.readUInt32LE(h + 12); }
const load = () => { const c = vm.createContext({}); vm.runInContext(src + ";globalThis.SND=SND", c); return c; };
test("every recording the code names is shipped, and every shipped recording is used", () => {
  const S = load().SND, used = new Set(["effects", ...Object.values(S.ROOMS), "election-count", "election-tension", "night-win", "night-loss", "night-result", ...Object.keys(S.PIECES), ...Object.values(S.TURNS).flat(), ...Object.values(S.PAGE)]);
  assert.deepEqual(fs.readdirSync(dir).map(f => f.replace(".ogg", "")).sort(), [...used].sort());
});
test("the action sounds sit inside their file without overlapping", () => {
  const F = Object.values(load().SND.FX), len = seconds("effects.ogg"); assert.equal(F.length, 18);
  F.forEach(([a, d], i) => { assert.ok(d > .1); assert.ok(a + d <= (F[i + 1] ? F[i + 1][0] : len) + .001, "sound " + i); });
  assert.ok(Math.abs(seconds("election-count.ogg") - seconds("election-tension.ogg")) < .001, "the two election layers must stay in step");
  assert.ok(seconds("room-chamber.ogg") > 60);
});
test("every page has music, and the sources are written down", () => {
  const S = load().SND, tabs = [...fs.readFileSync(path.join(root, "src/ui.js"), "utf8").match(/TABS=\[(.*?)\]\]/s)[1].matchAll(/\["(\w+)"/g)].map(m => m[1]); assert.ok(tabs.length > 10);
  for (const t of tabs) assert.ok(S.PAGE[t], t + " has no music");
  const d = fs.readFileSync(path.join(__dirname, "../docs/SOUND.md"), "utf8"), tools = ["orchestra", "effects"].map(f => fs.readFileSync(path.join(__dirname, "../tools/sound", f + ".py"), "utf8")).join("");
  const sums = [...new Set(tools.match(/[0-9a-f]{64}/g))]; assert.equal(sums.length, 3); for (const s of sums) assert.ok(d.includes(s), "docs/SOUND.md must name download " + s);
});
test("tension follows only the reports on screen", () => {
  const S = load().SND, fr = [{ D: 50, R: 50 }, { D: 51, R: 49 }, { D: 50, R: 50 }, { D: 60, R: 40 }], a = { fr, t: 2 }, b = { fr: [fr[0], fr[1], { D: 90, R: 10 }, { D: 1, R: 99 }], t: 2 };
  assert.equal(S.tension(a), S.tension(b)); assert.ok(S.tension({ fr, t: 3 }) > S.tension({ fr, t: 1 })); assert.ok(S.tension({ fr, t: 3 }) > S.tension({ fr: [0, 0, { D: 70, R: 30 }, 0], t: 3 }));
});
test("a card for a moment in the career has its own short music", () => {
  const { MOMENT, FX } = load().SND, js = fs.readdirSync(path.join(root, "src")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(root, "src", f), "utf8")).join("\n");
  const keys = [...new Set([...js.matchAll(/moment\("([a-z]+)"\+/g)].map(m => m[1]))], of = k => (MOMENT.find(m => m[0].test(k)) || [])[1];
  for (const k of ["office", "sworn", "spe", "lt", "nompres", "chair", "lose"]) { assert.ok(keys.includes(k), k + " is no longer a moment in the game"); assert.ok(FX[of(k)], k); }
  assert.equal(of("law"), undefined, "a law has the sound of a signature or a passage already");
});
test("sound uses no game randomness", () => assert.doesNotMatch(src.replace(/\/\/ .*/g, ""), /\brnd\(|Math\.random|\bpick\(|sxRng/));
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function play(port, fn) {
  const g = start(root, { testPort: port, desktop: true }); await g.listen(); const b = await chromium.launch();
  try { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), errs = []; p.on("pageerror", e => errs.push(e.message));
    await p.goto(g.origin); await p.waitForFunction(() => typeof SND !== "undefined" && document.getElementById("snd-b") && !(typeof SB !== "undefined" && SB.busy), null, { timeout: 30000 }); await fn(p); assert.deepEqual(errs, []);
  } finally { await b.close(); g.server.close(); g.server.closeAllConnections?.(); } }
const playing = (p, n) => p.waitForFunction(n => SND.state().cur === n && SND.state().ac === "running", n, { timeout: 15000 });
const career = (p, sd = 5) => p.evaluate(sd => { MN.on = 0; startFresh(); newGame({ st: "OH", pt: "D", sd, nm: "Dana Whitfield", start: "office", age: 40, se: "comp", ix: -40, bg: "teacher", pri: ["edu", "hlt"] }); G.intro = 0; G.mm = []; tab = "Office"; render(); }, sd);
const skip = chromium ? false : "playwright is not installed";
test("music starts on the first click, can be muted, remembers it, and never changes the career", { skip, timeout: 120000 }, async () => play(31871, async p => {
  assert.equal(await p.evaluate(() => SND.state().ac), null, "silent until the player acts");
  await p.mouse.click(900, 300); await playing(p, "title"); const off = () => p.evaluate(() => SND._().out.gain.value);
  await p.click("#snd-b"); await p.waitForFunction(() => SND._().out.gain.value === 0); assert.match(await p.innerText("#snd-b"), /off/);
  await p.reload(); await p.waitForFunction(() => document.getElementById("snd-b")); await p.mouse.click(900, 300); await sleep(600); assert.equal(await off(), 0, "still off after a restart");
  await p.click("#snd-b"); await p.waitForFunction(() => SND._().out.gain.value > .9); await career(p); await playing(p, "play-office");
  const same = await p.evaluate(() => { const a = JSON.stringify(G); SND.sync(); for (const n in SND.FX) SND.fx(n); SND.sync(); return a === JSON.stringify(G); }); assert.ok(same);
  await p.click('.nv[aria-label="Chamber"]'); await playing(p, "play-chamber"); assert.equal(await p.evaluate(() => SND.state().room), "room-chamber");
  await p.click('.nv[aria-label="Elections"]'); await p.waitForFunction(() => SND.state().room === "room-crowd"); await p.click('.nv[aria-label="People"]'); await p.waitForFunction(() => !SND.state().room);
  await p.click('.nv[aria-label="Office"]'); await p.waitForFunction(() => SND.state().room === "room-office");
  await p.evaluate(() => { SND.log.length = 0; stSet("fxv", 0); SND.set(); SND.fx("gavel"); }); assert.equal(await p.evaluate(() => SND.log.length), 0, "effects at zero are silent while music goes on"); assert.ok(await p.evaluate(() => SND.state().cur), "the music goes on");
  await p.evaluate(() => { stSet("fxv", 80); SND.set(); SND.log.length = 0; for (let i = 0; i < 20; i++) SND.fx("gavel"); }); assert.equal(await p.evaluate(() => SND.log.length), 1, "repeated cues do not pile up");
}));
for (const [lay, port] of [[0, 31872], [1, 31873]]) test("election night, layout " + lay + ": one ending, only after the last report, and it matches the result", { skip, timeout: 120000 }, async () => play(port, async p => {
  await p.evaluate(v => stSet("elx", v, 1), lay); const won = await (async () => { for (let sd = 3; sd < 20; sd++) { await career(p, sd); const r = await p.evaluate(() => { G.run = "seat"; for (let i = 0; i < 12 && !(G.en && !G.en.seen && G.en.fr?.length); i++) { G.inbox = []; tick(1); } const e = G.en; return e && e.mine && e.myShare != null ? (e.w === G.me.nm ? 2 : 1) : 0; }); if (r) return r === 2; } assert.fail("no career reached election night"); })();
  await p.evaluate(() => { G.mm = []; window.seen = []; setInterval(() => { const s = SND.state().cur, done = electionReportCursor(G.en) >= G.en.fr.length; if (seen.at(-1)?.[0] !== s) seen.push([s, done]); }, 40); tab = "Elections"; render(); }); await p.mouse.click(3, 3);
  const end = won ? "night-win" : "night-loss"; await p.waitForFunction(e => seen.some(x => x[0] === e), end, { timeout: 40000 }); await sleep(1500);
  const seen = await p.evaluate(() => seen), nights = seen.filter(x => /^night-/.test(x[0])); assert.ok(seen.some(x => x[0] === "election")); assert.deepEqual(nights, [[end, true]]);
  assert.equal(await p.evaluate(() => SND.state().room), "", "no campaign crowd over the count");
  await p.evaluate(() => enClose()); await playing(p, "play-trail");
}));

test("pieces take turns, a meeting and an emergency have their own music, and a piece picked in Settings is heard at once", { skip, timeout: 120000 }, async () => play(31874, async p => {
  await career(p); await p.mouse.click(3, 3); await playing(p, "play-office");
  const before = await p.evaluate(() => JSON.stringify(G));
  await p.evaluate(() => { tab = "Courts"; render(); }); await playing(p, "play-courts");
  await p.evaluate(() => { window.em0 = G.ex.em; G.ex.em = { ...em0, S: { q0: G.n.q, q1: G.n.q + 2, k: "Flood" } }; tab = "Office"; render(); }); await playing(p, "play-crisis");
  await p.evaluate(() => { G.ex.em = { ...em0, S: { q0: G.n.q - 3, q1: G.n.q, k: "Flood" } }; render(); }); await playing(p, "play-office");
  await p.evaluate(() => { G.ex.em = em0; }); assert.equal(await p.evaluate(() => JSON.stringify(G)) , before);
  await p.evaluate(() => { SND.log.length = 0; moment("sworn" + G.n.q, "Sworn in", "You are now in office", [["A", "b"]]); render(); }); assert.deepEqual(await p.evaluate(() => SND.log), ["sworn"]);
  await p.evaluate(() => { G.mm = []; MN.on = 1; MN.v = "set"; stSet("trk", "play-chamber2"); SND.set(); }); await playing(p, "play-chamber2");
  await p.evaluate(() => { stSet("trk", "auto"); MN.on = 0; tab = "Office"; render(); }); await playing(p, "play-office");
}));
test("recordings that cannot be loaded are not asked for without end, and the music returns when they can", { skip, timeout: 120000 }, async () => play(31875, async p => {
  let asked = 0; await p.route("**/assets/audio/*.ogg", r => { asked++; return r.abort(); });
  await p.mouse.click(900, 300); await sleep(9000); assert.ok(asked >= 2 && asked <= 5, asked + " requests in 9 seconds for two recordings");
  await p.unroute("**/assets/audio/*.ogg"); await p.waitForFunction(() => SND._().out && SND.state().length > 0, null, { timeout: 30000 });
}));
