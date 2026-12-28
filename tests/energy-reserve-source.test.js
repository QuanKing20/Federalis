// The "planners want 15 to 20 percent" reserve band is a real-world number: it must keep its sources and the game must keep matching it.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const R = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
test("reserve band 15 to 20 percent keeps its recorded sources and the code matches it", () => {
  const doc = R("docs/research/electricity.md");
  assert.match(doc, /verified 2026-12-28/); assert.match(doc, /ERCOT_Primer_on_the_NERC_ReferenceMarginLevel/); assert.match(doc, /3rd-ia-fpr-and-irm-results/); assert.match(doc, /Deliberate simplification: one 15 to 20% band/);
  const lead = R("desktop-preview/src/ch76-workspace.js"), el = R("desktop-preview/src/elections.js");
  assert.match(lead, /rm<8\?/); assert.match(lead, /rm<15\?/); assert.match(lead, /rm>20\?/); assert.match(lead, /planners want 15 to 20%/);
  assert.match(el, /rm < 15/); assert.match(el, /15 to 20 percent/); assert.match(el, /rm > 20/);
});
