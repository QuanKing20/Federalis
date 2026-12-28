// Campaign-poster portraits, earned nicknames and the "history with you" line (desktop preview).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.join(__dirname, "..", "desktop-preview"), src = f => fs.readFileSync(path.join(R, "src", f), "utf8");
test("every painted portrait has a poster, and every poster ships in the package", () => {
  const ls = d => fs.readdirSync(path.join(R, "assets", d)).filter(f => f.endsWith(".webp")).sort();
  const posters = ls("posters"); assert.deepEqual(posters, ls("portraits"));
  const inv = JSON.parse(fs.readFileSync(path.join(R, "tools/runtime-profile/inventory.json"), "utf8"));
  assert.deepEqual(posters.filter(f => !inv["assets/posters/" + f]), []);
});
test("party decides the ink, and a party switch changes it", () => {
  const c = vm.createContext({}); vm.runInContext(src("pface.js") + ";this.tone=pfTone;this.svg=pfInkSvg()", c);
  const m = { nm: "Pat Lee", p: "D" }; assert.equal(c.tone(m), "D"); m.p = "R"; assert.equal(c.tone(m), "R");
  m.aff = "I"; assert.equal(c.tone(m), "I"); assert.equal(c.tone({ nm: "Ann Roe", p: "R", jlv: "S" }), "N"); assert.equal(c.tone(null), "N");
  for (const k of "DRIN") { assert.match(c.svg, new RegExp(`id="pfp${k}"`)); assert.match(src("ui3.css"), new RegExp(`pfp-${k}\\{filter:url\\(#pfp${k}\\)`)); }
});
test("nicknames are earned from the record and never written to the person", () => {
  const s = src("mind.js"), c = vm.createContext({ G: { n: { q: 40 } }, wt: e => e.w, qlab: q => "Q" + q, cl: (x, a, b) => Math.min(b, Math.max(a, x)) });
  vm.runInContext(s.match(/const MDGR=.*/)[0] + "\n" + s.match(/function mdLedger\(.*/)[0] + "\n" + s.slice(s.indexOf("function mdBetween")) + ";this.nick=mdNick;this.t=mdBetweenT", c);
  assert.equal(c.nick({ nm: "New", yrs: 2 }), null);
  const m = { nm: "A", mem: [1, 2, 3].map(q => ({ q, k: "slight", w: -4, t: "you voted against their bill" })) }, before = JSON.stringify(m);
  assert.equal(c.nick(m).n, "The Ledger"); assert.equal(c.t(m), "You voted against their bill · Q1"); assert.equal(JSON.stringify(m), before);
  assert.equal(c.nick({ wb: 2, kept: 5 }).n, "The Weathervane"); assert.equal(c.nick({ kept: 3 }).n, "The Rock"); assert.equal(c.nick({ yrs: 30 }).n, "The Institution");
  assert.equal(c.nick({ P: 1, yrs: 30 }), null); assert.equal(c.t({ mem: [] }), "");
});
