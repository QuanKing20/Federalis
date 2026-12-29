const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("../tools/qa/play/preview-load").previewLoader();

test("fiscal review spells out duration, expiry and delay in years", () => {
  const g = load();
  g.run(
    'render=()=>{};startFresh();newGame({st:"OH",pt:"D",sd:3,se:"comp",nm:"Fiscal Review",start:"office"});G.intro=0;MN.on=0;TXT="Raise the minimum wage by $2.";an()',
  );
  assert.equal(g.run("DR.P.length"), 1);
  for (const [key, label] of [
    ["len", "lasts"],
    ["until", "expires in"],
    ["dl", "effective in"],
  ]) {
    for (const [quarters, duration] of [
      [4, "1 year"],
      [6, "1.5 years"],
      [8, "2 years"],
    ]) {
      const html = g.run(
        `delete DR.P[0].len;delete DR.P[0].until;delete DR.P[0].dl;DR.P[0].${key}=${quarters};rDfiscal()`,
      );
      const expected = `${label} ${duration}</small>`;
      assert.ok(html.includes(expected), expected);
    }
  }
});
