// The AI-look check: it must catch planted AI habits, leave plain work alone, and stop the game from getting worse. docs/AI-LOOK-REVIEW.md
const nodeTest = require("node:test"), assert = require("node:assert"), fs = require("fs");
const T = require("../tools/ailook/text"), { scanCode } = require("../tools/ailook/code"), S = require("../tools/ailook/rules"), run = require("../tools/ailook/run"), probe = require("../tools/ailook/probe");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { /* page checks skip */ }
const page = (n, f) => nodeTest(n, { skip: chromium ? false : "playwright is not installed", timeout: 300000 }, f);
const base = JSON.parse(fs.readFileSync(run.BASE, "utf8"));

nodeTest("worn phrases are caught, and ordinary words that look like them are not", () => {
  const bad = T.scan("This pivotal bill is not just a law, but a promise, underscoring the state's commitment. Experts say it plays a key role.");
  assert.ok(bad.kinds >= 4, "only " + bad.kinds + " kinds found");
  const good = T.scan("Omar Foster voted Nay. The foster care bill failed 48 to 51. Ruiz wanted the money for the Dayton bridge.");
  assert.equal(good.n, 0, JSON.stringify(good.hits));
});
nodeTest("a line repeated with only the names changed is caught", () => {
  const same = ["Ohio", "Iowa", "Utah", "Maine"].map(s => `New law in ${s} raises the minimum wage by $2.`), own = ["Farmers blocked the road to the capitol on Tuesday.", "Nobody at the mill expected a second shift.", "The judge read the order aloud, twice."];
  assert.equal(T.repeats(same).sameMold, 100); assert.equal(T.repeats(own).sameMold, 0); assert.equal(T.repeats(own).sameOpening, 0);
});
nodeTest("comments that repeat the code are reported", () => {
  assert.equal(scanCode("// Initialize the counter\nlet n=0;\n// Loop through the items\nfor(const i of x)n++;").hits.narrates.length, 2);
  assert.equal(scanCode("// Two thirds of members elected, not present\nconst need=Math.ceil(n*2/3);").n, 0);
});
nodeTest("shared surnames are counted", () => assert.equal(run.shared(["Ann Hale", "Bo Hale", "Cy Ruiz", "Di Vance"], 1).share, .5));
nodeTest("every excused habit gives a real-world reason", () => { for (const f of S.FITS) { assert.ok(S.SCREEN[f.habit], f.habit); assert.ok(f.why.length > 15, f.habit); } });
nodeTest("a worse result fails and an equal one does not", () => {
  const p = (score, hits) => ({ screens: [{ page: "citizen/Laws", score, hits }] }), b = { screens: { "citizen/Laws": 1 }, writing: {}, names: {} };
  assert.equal(run.compare(p(1, ["glow"]), b).length, 0); assert.equal(run.compare(p(4, ["glow", "pills", "emoji", "glass"]), b).length, 1);
  assert.match(run.compare(p(3, ["glow", "pills", "emoji"]), b)[0], /from 1 to 3/);
  const w = n => run.compare({ writing: [{ part: "letters", habitCount: n, sameOpening: 0, sameMold: 0, habits: {} }] }, { screens: {}, names: {}, writing: { letters: { habitCount: 0, sameOpening: 0, sameMold: 0 } } }).length;
  assert.equal(w(1), 0, "one phrase is reported, not blocked"); assert.equal(w(3), 1);
});
nodeTest("the game's writing and names are no more machine-made than the recorded limit", { timeout: 300000 }, () => {
  const r = { writing: run.writing(), names: run.names() };
  assert.equal(r.writing.length, 3); for (const w of r.writing) assert.ok(w.sentences > 300, w.part + " read only " + w.sentences);
  assert.deepEqual(run.compare(r, base), []);
});
const shell = b => `<!doctype html><body style="margin:0;font:16px Georgia;background:#fff">${b}</body>`;
page("a typical AI page is flagged and a plain page is not", async () => {
  const b = await chromium.launch(); try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), look = async h => { await p.setContent(shell(h)); return S.judge((await p.evaluate("(" + probe + ")()")).m); };
    const box = n => `<div style="width:300px;height:160px;border:1px solid #ccc;border-left:5px solid #7c3aed;border-radius:16px;box-shadow:0 8px 30px rgba(124,58,237,.5)"><p style="font-size:32px">${n}%</p><p>Faster growth</p></div>`;
    const sec = t => `<section><p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;margin:0">Our approach</p><h2 style="font-size:40px;margin:0">${t} <em>better</em></h2></section>`;
    const ai = await look(sec("Govern") + sec("Campaign") + `<div style="display:flex;gap:20px">${box(40)}${box(62)}${box(98)}</div><button>Get started →</button>`);
    assert.equal(ai.verdict, "looks AI-made", JSON.stringify(ai));
    const plain = await look(`<h1>County budget, 2027</h1><p>The board meets on Tuesday at the courthouse in Dayton.</p><table><tr><th>Roads</th><td>$4.2 million</td></tr><tr><th>Schools</th><td>$9.1 million</td></tr></table><button>Read the minutes</button>`);
    assert.equal(plain.score, 0, JSON.stringify(plain));
    // choices drawn as cards are cards, whether they are boxes, buttons or links; ordinary buttons in a row are not
    const choice = (tag, t) => `<${tag} style="display:block;width:300px;height:160px;border:1px solid #ccc;box-shadow:inset 5px 0 0 #7c3aed,0 8px 30px rgba(124,58,237,.5)"><div style="font-size:32px">${t}%</div><div>Faster growth</div></${tag}>`;
    for (const tag of ["div", "button", "a"]) { const r = await look(`<h1>Plans</h1><div style="display:flex;gap:20px">${choice(tag, 40)}${choice(tag, 62)}${choice(tag, 98)}</div>`); for (const h of ["equalCards", "statTiles", "edgeStripe", "glow"]) assert.ok(r.hits.includes(h), tag + " misses " + h); }
    const row = await look(`<h1>Roll call</h1><div style="display:flex;gap:20px">${["Yea", "Nay", "Present"].map(t => `<button style="width:200px;height:48px;border:1px solid #888">${t}</button>`).join("")}</div>`);
    assert.equal(row.score, 0, JSON.stringify(row));
  } finally { await b.close(); }
});
page("no page of the game looks more AI-made than the recorded limit", async () => {
  const r = await run.screens(); assert.ok(r.length >= 55, "only " + r.length + " pages opened"); assert.deepEqual(run.compare({ screens: r }, base), []);
});
